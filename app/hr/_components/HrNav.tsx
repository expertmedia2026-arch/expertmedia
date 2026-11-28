'use client';

import { usePathname } from 'next/navigation';
import type { ComponentType } from 'react';
import {
  HiCalendarDays,
  HiChartBar,
  HiClock,
  HiCog6Tooth,
  HiSquares2X2,
  HiUserGroup,
  HiUserPlus,
} from 'react-icons/hi2';
import { LoadingLink, LinkSpinner } from '@/app/_components/LoadingLink';

const hrLinks: {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}[] = [
  { href: '/hr', label: 'Overview', icon: HiSquares2X2 },
  { href: '/hr/attendance', label: 'Attendance', icon: HiClock },
  { href: '/hr/workforce', label: 'Workforce', icon: HiChartBar },
  { href: '/hr/leave', label: 'Leave requests', icon: HiCalendarDays },
  { href: '/hr/recruitment', label: 'Recruitment', icon: HiUserPlus },
  { href: '/hr/people', label: 'New joiners', icon: HiUserGroup },
  { href: '/hr/settings', label: 'Settings', icon: HiCog6Tooth },
];

export function HrNav() {
  const pathname = usePathname();

  return (
    <nav className="mt-4 flex min-h-0 flex-1 flex-col gap-1 px-2 text-sm lg:mt-6 lg:px-3">
      <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
        People & HR
      </p>
      {hrLinks.map(({ href, label, icon: Icon }) => {
        const isActive =
          href === '/hr' ? pathname === '/hr' : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <LoadingLink
            key={href}
            href={href}
            prefetch
            className={
              'flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ' +
              (isActive
                ? 'bg-white/10 font-medium text-white'
                : 'text-neutral-300 hover:bg-white/5 hover:text-white')
            }
            loadingLabel={
              <>
                <LinkSpinner className="h-4 w-4 shrink-0 text-red-300" />
                {label}
              </>
            }
          >
            <Icon className={`h-4 w-4 ${isActive ? 'text-red-300' : 'text-red-400'}`} aria-hidden />
            {label}
          </LoadingLink>
        );
      })}
    </nav>
  );
}
