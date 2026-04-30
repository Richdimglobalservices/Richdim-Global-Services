import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getSessionUser } from '../../../../lib/auth/session';
import { prisma } from '../../../../lib/prisma';

function decrypt(payload: string) { const key=(process.env.ENCRYPTION_KEY||'').padEnd(32,'0').slice(0,32); const [ivHex,enc]=payload.split(':'); const d=crypto.createDecipheriv('aes-256-cbc',Buffer.from(key),Buffer.from(ivHex,'hex')); return Buffer.concat([d.update(Buffer.from(enc,'hex')),d.final()]).toString('utf8'); }

export async function POST(request: Request) {
  const user = await getSessionUser();
  const body = await request.json();
  const conn: any = await prisma.metaConnection.findFirst({ where: { workspaceId: user.workspaceId } });
  if (!conn) return NextResponse.json({ error: 'MetaConnection missing' }, { status: 400 });

  const token = decrypt(conn.accessTokenEncrypted);
  const appSecretProof = crypto.createHmac('sha256', process.env.META_APP_SECRET || '').update(token).digest('hex');
  const res = await fetch(`https://graph.facebook.com/v20.0/${conn.phoneNumberId}/messages?access_token=${token}&appsecret_proof=${appSecretProof}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to: body.to, type: 'text', text: { body: body.body } })
  });
  const metaResponse = await res.json();
  const msg = await prisma.message.create({ data: { workspaceId: user.workspaceId, direction: 'outgoing', status: res.ok ? 'sent' : 'failed', to: body.to, body: body.body, providerMessageId: metaResponse?.messages?.[0]?.id || null } as any });
  return NextResponse.json({ message: msg, metaResponse }, { status: res.ok ? 201 : 502 });
}
