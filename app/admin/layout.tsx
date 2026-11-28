import Image from 'next/image';
import { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AdminNav } from './_components/AdminNav';
import { AdminShell } from './_components/AdminShell';
import { prisma } from '@/lib/prisma';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const store = await cookies();
  const role = store.get('role')?.value;
  const userEmail = store.get('userEmail')?.value?.toLowerCase() || '';
  if (role === 'HR') {
    redirect('/hr');
  }
  if (role !== 'ADMIN' && role !== 'CLIENT' && role !== 'STAFF' && role !== 'MANAGER') {
    redirect('/login');
  }

  let avatarUrl: string | null = null;
  let displayName = 'Profile';
  let userCount = 0;
  try {
    userCount = await prisma.user.count();
  } catch {}
  if (userEmail) {
    try {
      const user = await prisma.user.findUnique({
        where: { email: userEmail },
        select: { name: true, imageUrl: true },
      });
      if (user) {
        displayName = user.name || displayName;
        avatarUrl = user.imageUrl || null;
      } else {
        const client = await prisma.client.findFirst({ where: { email: userEmail }, select: { name: true } });
        if (client) displayName = client.name || displayName;
      }
    } catch {}
  }

  return (
    <AdminShell
      title="Dashboard"
      brand={
        <Image
          src="/images/logo2.png"
          alt="Expert Media Solutions"
          width={160}
          height={48}
          className="inline-block w-[55%] max-w-[140px] pt-1 lg:pt-6"
        />
      }
      nav={<AdminNav role={role || undefined} userCount={userCount} />}
      footer={<div className="border-t border-neutral-700/60 px-5 py-4 text-xs text-neutral-500">EMS Admin</div>}
      toolbar={
        <>
          <div className="flex min-w-0 items-center gap-2 rounded-full bg-white/5 py-1 pl-1 pr-2 sm:gap-2.5 sm:pr-3">
            {avatarUrl ? (
              // R2 public URLs: skip Next image optimizer (times out proxying the bucket)
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={displayName}
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-cover ring-2 ring-red-500/30"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-neutral-600 ring-2 ring-red-500/20" />
            )}
            <span className="hidden max-w-[9rem] truncate text-sm text-neutral-200 sm:inline-block">{displayName}</span>
          </div>
          <form action="/api/logout" method="post">
            <button
              type="submit"
              className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20 sm:px-3 sm:text-sm"
            >
              Logout
            </button>
          </form>
        </>
      }
    >
      {children}
    </AdminShell>
  );
}
