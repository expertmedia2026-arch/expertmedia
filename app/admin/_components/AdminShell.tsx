'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { HiBars3, HiXMark } from 'react-icons/hi2';

type Props = {
  brand: ReactNode;
  nav: ReactNode;
  footer?: ReactNode;
  title?: string;
  toolbar: ReactNode;
  children: ReactNode;
};

export function AdminShell({ brand, nav, footer, title = 'Dashboard', toolbar, children }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="flex h-screen h-dvh overflow-hidden bg-neutral-200 dark:bg-neutral-950">
      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside
        id="admin-sidebar"
        className={
          'fixed inset-y-0 left-0 z-40 flex w-[min(16.5rem,88vw)] flex-col overflow-y-auto border-r border-neutral-700/80 bg-gradient-to-b from-neutral-900 to-neutral-950 text-neutral-100 shadow-xl transition-transform duration-200 lg:w-[240px] lg:shadow-none ' +
          (open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0')
        }
      >
        <div className="flex shrink-0 items-center justify-between px-4 pt-4 lg:block lg:px-0 lg:pt-0">
          <div className="w-full text-center lg:mb-4">{brand}</div>
          <button
            type="button"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <HiXMark className="h-6 w-6" aria-hidden />
          </button>
        </div>
        <div className="min-h-0 flex-1 pb-4">{nav}</div>
        {footer ? <div className="shrink-0">{footer}</div> : null}
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:ml-[240px]">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-neutral-700/80 bg-gradient-to-r from-neutral-900 to-neutral-900 px-3 py-2.5 text-white shadow-sm sm:gap-3 sm:px-6 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white hover:bg-white/20 lg:hidden"
              aria-expanded={open}
              aria-controls="admin-sidebar"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
            >
              <HiBars3 className="h-6 w-6" aria-hidden />
            </button>
            <div className="truncate text-sm font-semibold tracking-tight sm:text-base">{title}</div>
          </div>
          <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">{toolbar}</div>
        </div>
        <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
