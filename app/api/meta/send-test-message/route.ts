import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getSessionUser } from '../../../../lib/auth/session';
import { prisma } from '../../../../lib/prisma';

function decrypt(payload: string) {
  const key = (process.env.ENCRYPTION_KEY || '').padEnd(32, '0').slice(0, 32);
  const [ivHex, enc] = payload.split(':');
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key), Buffer.from(ivHex, 'hex'));
  return Buffer.concat([decipher.update(Buffer.from(enc, 'hex')), decipher.final()]).toString('utf8');
}

export async function POST() {
  const user = await getSessionUser();
  const conn: any = await prisma.metaConnection.findFirst({ where: { workspaceId: user.workspaceId } });
  if (!conn?.phoneNumberId || !conn?.accessTokenEncrypted) return NextResponse.json({ error: 'MetaConnection missing' }, { status: 400 });

  const token = decrypt(conn.accessTokenEncrypted);
  const to = process.env.WHATSAPP_TEST_TO;
  if (!to) return NextResponse.json({ error: 'WHATSAPP_TEST_TO missing' }, { status: 400 });
  const appSecretProof = crypto.createHmac('sha256', process.env.META_APP_SECRET || '').update(token).digest('hex');

  const res = await fetch(`https://graph.facebook.com/v20.0/${conn.phoneNumberId}/messages?access_token=${token}&appsecret_proof=${appSecretProof}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: 'RGS Chat test message' } })
  });
  const metaResponse = await res.json();

  await prisma.message.create({ data: { workspaceId: user.workspaceId, direction: 'outgoing', status: res.ok ? 'sent' : 'failed', to, body: 'RGS Chat test message', providerMessageId: metaResponse?.messages?.[0]?.id || null } as any });

  return NextResponse.json({ ok: res.ok, metaResponse }, { status: res.ok ? 200 : 502 });
}
