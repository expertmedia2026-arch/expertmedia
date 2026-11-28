'use client';

import { usePathname } from 'next/navigation';
import { LoadingLink, LinkSpinner } from '@/app/_components/LoadingLink';

const adminLinks = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/users', label: 'Users' },
  { href: '/admin/team', label: 'Our Team' },
  { href: '/admin/alumni', label: 'Our Alumni' },
  { href: '/admin/clients', label: 'Clients' },
  { href: '/admin/products', label: 'Manage Products' },
  { href: '/admin/store', label: 'Manage Store' },
  { href: '/admin/tickets', label: 'Tickets' },
  { href: '/admin/analysis', label: 'Data collection' },
  { href: '/admin/hero', label: 'Manage Hero' },
  { href: '/admin/settings', label: 'Settings' },
];

const staffLinks = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/users', label: 'Users' },
  { href: '/admin/team', label: 'Our Team' },
  { href: '/admin/alumni', label: 'Our Alumni' },
  { href: '/admin/clients', label: 'Clients' },
  { href: '/admin/products', label: 'Manage Products' },
  { href: '/admin/store', label: 'Manage Store' },
  { href: '/admin/tickets', label: 'Tickets' },
  { href: '/admin/analysis', label: 'Data collection' },
  { href: '/admin/hero', label: 'Manage Hero' },
  { href: '/admin/settings', label: 'Settings' },
];

const clientLinks = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/tickets', label: 'Tickets' },
  { href: '/admin/analysis', label: 'Data collection' },
  { href: '/admin/settings', label: 'Settings' },
];

export function AdminNav({ role: roleProp, userCount }: { role?: string; userCount?: number }) {
  const pathname = usePathname();

  const effectiveRole = roleProp || 'ADMIN';
  const roleLinks =
    effectiveRole === 'CLIENT'
      ? clientLinks
      : effectiveRole === 'ADMIN'
        ? adminLinks
        : staffLinks;

  return (
    <nav className="mt-4 flex flex-col gap-0.5 px-2 text-sm lg:mt-6 lg:px-3">
      {roleLinks.map((link) => {
        const isActive =
          link.href === '/admin' ? pathname === '/admin' : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <LoadingLink
            key={link.href}
            href={link.href}
            prefetch
            className={
              'flex items-center gap-2 rounded-lg px-3 py-3 transition-colors ' +
              (isActive
                ? 'bg-white/10 font-medium text-white'
                : 'text-neutral-300 hover:bg-white/5 hover:text-white')
            }
            loadingLabel={
              <>
                <LinkSpinner className="h-3.5 w-3.5 shrink-0 text-red-400" />
                <span>{link.label}</span>
              </>
            }
          >
            {link.label}
            {link.href === '/admin/users' && userCount !== undefined && userCount > 0 && (
              <span className="ml-auto inline-block align-middle rounded-full bg-red-500 px-2 py-[1px] text-xs text-white">
                {userCount}
              </span>
            )}
          </LoadingLink>
        );
      })}
    </nav>
  );
}
