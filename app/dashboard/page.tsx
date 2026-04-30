import Image from 'next/image';
import Link from 'next/link';
import { getSessionUser } from '../../lib/auth/session';
import { getDashboardData } from '../../lib/dashboard-data';

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded border p-6 text-center">
      <Image src="/brand/logo-main.png" alt="RGS" width={64} height={64} className="mx-auto mb-3" />
      <p className="text-sm text-neutral-600">{message}</p>
    </div>
  );
}

export default async function DashboardPage() {
  const user = await getSessionUser();
  const data = await getDashboardData(user.workspaceId);

  return (
    <main className="space-y-6 p-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>{data.dbError ? <p className='rounded border border-amber-300 bg-amber-50 p-3 text-sm'>{data.dbError}</p> : null}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <article className="rounded border p-4"><h2 className="font-medium">WhatsApp Connection Status</h2>{data.waConn ? <ul><li>{data.waConn.status}</li><li>{data.waConn.wabaId}</li><li>{data.waConn.phoneNumberId}</li><li>{data.waConn.webhookActive}</li><li>{data.waConn.quality_rating}</li></ul> : <EmptyState message="No WhatsApp connection found." />}<Link href="/dashboard/settings/whatsapp">Connect WhatsApp</Link></article>
        <article className="rounded border p-4"><h2 className="font-medium">Message Stats</h2><ul><li>Total {data.messageStats.total}</li><li>Sent {data.messageStats.sent}</li><li>Delivered {data.messageStats.delivered}</li><li>Read {data.messageStats.read}</li><li>Failed {data.messageStats.failed}</li><li>Incoming today {data.messageStats.incomingToday}</li><li>Outgoing today {data.messageStats.outgoingToday}</li></ul></article>
        <article className="rounded border p-4"><h2 className="font-medium">Campaign Summary</h2><ul><li>Active {data.campaignSummary.active}</li><li>Scheduled {data.campaignSummary.scheduled}</li><li>Completed {data.campaignSummary.completed}</li><li>Failed sends {data.campaignSummary.failedSends}</li></ul></article>
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded border p-4"><h2 className="font-medium">Recent Conversations</h2>{data.conversations.length ? <ul>{data.conversations.map((c:any) => <li key={c.id}>{c.contact?.name || c.id}: {c.lastMessagePreview}</li>)}</ul> : <EmptyState message="No conversations yet. Connect WhatsApp to start receiving messages." />}</article>
        <article className="rounded border p-4"><h2 className="font-medium">Webhook Health</h2><ul><li>{data.webhookHealth.lastReceived ?? 'Never'}</li><li>Failed {data.webhookHealth.failedEvents}</li><li>Status {data.webhookHealth.processingStatus ?? 'idle'}</li><li>Retry Queue {data.webhookHealth.retryQueue}</li></ul></article>
      </section>
      <section className="rounded border p-4"><h2 className="font-medium">Quick Actions</h2><div className="flex flex-wrap gap-2"><Link href="/dashboard/settings/whatsapp">Connect WhatsApp</Link><Link href="/dashboard/settings/whatsapp">Send Test Message</Link><Link href="/dashboard/contacts">Import Contacts</Link><Link href="/dashboard/campaigns">Create Campaign</Link><Link href="/dashboard/templates">Sync Templates</Link></div></section>
      <footer className="text-sm text-neutral-500">Powered by RGS Network • A Richdim Global Services Company</footer>
    </main>
  );
}
