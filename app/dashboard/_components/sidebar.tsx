import Link from 'next/link';

const routes = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dashboard/inbox', label: 'Inbox' },
  { href: '/dashboard/contacts', label: 'Contacts' },
  { href: '/dashboard/templates', label: 'Templates' },
  { href: '/dashboard/campaigns', label: 'Campaigns' },
  { href: '/dashboard/automation', label: 'Automation' },
  { href: '/dashboard/analytics', label: 'Analytics' },
  { href: '/dashboard/settings', label: 'Settings' },
];

export function Sidebar({ showAdmin }: { showAdmin: boolean }) {
  return (
    <nav className="mt-6 space-y-2">
      {routes.map((route) => (
        <Link className="block rounded px-3 py-2 hover:bg-neutral-100" key={route.href} href={route.href}>
          {route.label}
        </Link>
      ))}
      {showAdmin ? <Link className="block rounded px-3 py-2 hover:bg-neutral-100" href="/admin">Admin</Link> : null}
    </nav>
  );
}
