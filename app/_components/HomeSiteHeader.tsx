'use client';

import Image from 'next/image';
import Link, { useLinkStatus } from 'next/link';
import { MobileMenu } from '@/app/_components/MobileMenu';
import { LinkSpinner, LoadingLink } from '@/app/_components/LoadingLink';

const DESKTOP_LINKS = [
  { href: '#about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/products', label: 'Products' },
  { href: '/store', label: 'Store' },
  { href: '/team', label: 'Team' },
  { href: '#gallery', label: 'Gallery' },
  { href: '/alumni', label: 'Alumni' },
  { href: '/contacts', label: 'Contact' },
  { href: '/login', label: 'Login' },
] as const;

const MOBILE_LINKS = DESKTOP_LINKS.map(({ href, label }) => ({ href, label }));

const navItemClass =
  'flex-1 cursor-pointer px-1.5 py-3 text-center text-xs text-white border-r border-white/40 transition-colors duration-200 hover:bg-red-500 sm:px-2 sm:text-sm md:text-[15px]';

function LogoPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span className="absolute inset-0 flex items-center justify-center rounded bg-white/70">
      <LinkSpinner className="h-5 w-5 text-red-500" />
    </span>
  );
}

export function HomeSiteHeader() {
  return (
    <header className="z-10 w-full shrink-0 bg-white top-0">
      <div className="relative mx-auto flex w-full items-center justify-between px-6 py-3 md:justify-center">
        <Link href="/" prefetch className="relative shrink-0 leading-none">
          <Image
            src="/images/logo.png"
            alt="Expert Media Solutions"
            width={280}
            height={84}
            className="h-14 w-auto sm:h-16 md:h-[4.25rem] lg:h-[4.25rem]"
            priority
            quality={100}
          />
          <LogoPending />
        </Link>
        <MobileMenu links={MOBILE_LINKS} />
      </div>
      <div className="mt-0 hidden w-full items-center justify-center bg-red-400 sm:flex">
        <nav className="flex w-full max-w-6xl items-stretch justify-center px-1">
          {DESKTOP_LINKS.map(({ href, label }, index) => {
            const isLast = index === DESKTOP_LINKS.length - 1;
            const className = isLast
              ? navItemClass.replace(' border-r border-white/40', '')
              : navItemClass;

            if (href.startsWith('#')) {
              return (
                <Link key={href + label} href={href} className={className}>
                  {label}
                </Link>
              );
            }

            return (
              <LoadingLink
                key={href + label}
                href={href}
                prefetch
                className={className}
                loadingLabel={
                  <span className="inline-flex items-center justify-center gap-1.5">
                    <LinkSpinner className="h-3.5 w-3.5" />
                    {label}
                  </span>
                }
              >
                {label}
              </LoadingLink>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
