'use client';

import { useState } from 'react';
import Link from 'next/link';
import { LinkSpinner, LoadingLink } from '@/app/_components/LoadingLink';

type NavLink = { href: string; label: string };

export function MobileMenu({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="sm:hidden">
      <button
        aria-label="Open menu"
        className="inline-flex items-center justify-center rounded-md border px-3 py-2 text-sm"
        onClick={() => setOpen((v) => !v)}
      >
        ☰
      </button>
      {open && (
        <div className="absolute left-0 right-0 mt-2 z-20 bg-red-400 h-screen dark:bg-neutral-950">
          <nav className="flex flex-col pt-8 text-center">
            {links.map((l) =>
              l.href.startsWith('#') ? (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="border-b border-b-amber-50 px-4 py-4 text-white"
                >
                  {l.label}
                </Link>
              ) : (
                <LoadingLink
                  key={l.href}
                  href={l.href}
                  prefetch
                  onNavigate={() => setOpen(false)}
                  className="border-b border-b-amber-50 px-4 py-4 text-white"
                  loadingLabel={
                    <span className="inline-flex items-center justify-center gap-2">
                      <LinkSpinner className="h-4 w-4" />
                      {l.label}
                    </span>
                  }
                >
                  {l.label}
                </LoadingLink>
              ),
            )}
          </nav>
        </div>
      )}
    </div>
  );
}


