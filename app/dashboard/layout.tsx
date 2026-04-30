import Image from 'next/image';
import Link from 'next/link';
import { Sidebar } from './_components/sidebar';
import { getSessionUser } from '../../lib/auth/session';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  return (
    <div className="min-h-screen md:grid md:grid-cols-[260px_1fr]">
      <aside className="border-r p-4">
        <Image src="/brand/logo-main.png" alt="RGS" width={120} height={40} />
        <Sidebar showAdmin={user.role === 'super_admin'} />
      </aside>
      <div>
        <header className="flex items-center justify-between border-b p-4">
          <div>Workspace Switcher</div>
          <div className="flex gap-2">
            <Link className="rounded border px-3 py-1" href="/dashboard/settings/whatsapp">Connect WhatsApp</Link>
            <button className="rounded border px-3 py-1">Notifications</button>
            <button className="rounded border px-3 py-1">Profile</button>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
