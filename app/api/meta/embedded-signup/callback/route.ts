import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getSessionUser } from '../../../../../lib/auth/session';
import { prisma } from '../../../../../lib/prisma';

function encrypt(text: string) {
  const key = (process.env.ENCRYPTION_KEY || '').padEnd(32, '0').slice(0, 32);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(key), iv);
  return iv.toString('hex') + ':' + Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]).toString('hex');
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  const body = await request.json();
  const encryptedToken = encrypt(body.accessToken || '');

  const saved = await prisma.metaConnection.upsert({
    where: { workspaceId: user.workspaceId },
    update: {
      wabaId: body.wabaId,
      phoneNumberId: body.phoneNumberId,
      businessId: body.businessId,
      accessTokenEncrypted: encryptedToken,
      webhookActive: true,
      updatedAt: new Date()
    },
    create: {
      workspaceId: user.workspaceId,
      wabaId: body.wabaId,
      phoneNumberId: body.phoneNumberId,
      businessId: body.businessId,
      accessTokenEncrypted: encryptedToken,
      webhookActive: true
    }
  });

  return NextResponse.json({ id: saved.id, connected: true });
}
