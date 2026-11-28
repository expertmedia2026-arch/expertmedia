'use client';

import Link, { useLinkStatus } from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

type Props = ComponentProps<typeof Link> & {
  children: ReactNode;
  loadingLabel?: ReactNode;
  onNavigate?: () => void;
};

function PendingContent({
  idle,
  pending,
}: {
  idle: ReactNode;
  pending: ReactNode;
}) {
  const { pending: isPending } = useLinkStatus();
  return <>{isPending ? pending : idle}</>;
}

/**
 * Link that keeps Next.js prefetch/soft navigation, and swaps label while pending.
 */
export function LoadingLink({
  href,
  children,
  loadingLabel,
  className,
  onNavigate,
  prefetch = true,
  onClick,
  ...rest
}: Props) {
  return (
    <Link
      {...rest}
      href={href}
      prefetch={prefetch}
      className={className}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) onNavigate?.();
      }}
    >
      <PendingContent idle={children} pending={loadingLabel ?? children} />
    </Link>
  );
}

export function LinkSpinner({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
