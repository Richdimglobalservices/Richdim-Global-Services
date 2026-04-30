import { NextResponse } from 'next/server';
import { getSessionUser } from '../../../lib/auth/session';
import { prisma } from '../../../lib/prisma';

export async function GET() {
  const u = await getSessionUser();
  const data = await prisma.conversation.findMany({ where: { workspaceId: u.workspaceId }, orderBy: { updatedAt: 'desc' }, take: 50 });
  return NextResponse.json(data);
}
