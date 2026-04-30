import Link from 'next/link';
import { getSessionUser } from '../../../../lib/auth/session';
import { prisma } from '../../../../lib/prisma';

export default async function WhatsAppSettingsPage() {
  const user = await getSessionUser();
  const conn = await prisma.metaConnection.findFirst({ where: { workspaceId: user.workspaceId }, orderBy: { updatedAt: 'desc' } });

  return <main className="p-6 space-y-4"><h1 className="text-xl font-semibold">WhatsApp Setup</h1><p>Callback URL: <code>https://api.rgs-chat.com/webhook</code></p><p>Verify token: <strong>Configured securely on server</strong></p><p>Status: {conn?.status ?? 'Not connected'}</p><div className="flex gap-3"><Link className="rounded border px-3 py-1" href="/api/meta/connect-url">Connect WhatsApp</Link><form method="post" action="/api/meta/send-test-message"><button className="rounded border px-3 py-1" type="submit">Send Test Message</button></form></div></main>;
}
