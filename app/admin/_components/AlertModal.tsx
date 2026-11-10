'use client';

import { HiExclamationTriangle, HiCheckCircle, HiInformationCircle } from 'react-icons/hi2';

export type AlertTone = 'error' | 'success' | 'info';

type Props = {
  open: boolean;
  title?: string;
  message: string;
  tone?: AlertTone;
  confirmLabel?: string;
  onClose: () => void;
};

const toneStyles: Record<
  AlertTone,
  { iconWrap: string; icon: typeof HiExclamationTriangle; title: string; button: string }
> = {
  error: {
    iconWrap: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400',
    icon: HiExclamationTriangle,
    title: 'Something went wrong',
    button: 'bg-red-500 hover:bg-red-600 text-white',
  },
  success: {
    iconWrap: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    icon: HiCheckCircle,
    title: 'Success',
    button: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  },
  info: {
    iconWrap: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
    icon: HiInformationCircle,
    title: 'Notice',
    button: 'bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white',
  },
};

export default function AlertModal({
  open,
  title,
  message,
  tone = 'error',
  confirmLabel = 'OK',
  onClose,
}: Props) {
  if (!open) return null;

  const styles = toneStyles[tone];
  const Icon = styles.icon;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-labelledby="alert-modal-title">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-700 dark:bg-neutral-900">
        <div className="px-6 pt-6 pb-5">
          <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${styles.iconWrap}`}>
            <Icon className="h-6 w-6" aria-hidden />
          </div>
          <h2 id="alert-modal-title" className="mt-4 text-center text-lg font-semibold text-neutral-900 dark:text-white">
            {title || styles.title}
          </h2>
          <p className="mt-2 text-center text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">{message}</p>
        </div>
        <div className="border-t border-neutral-100 bg-neutral-50 px-6 py-4 dark:border-neutral-800 dark:bg-neutral-950/50">
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className={`w-full rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${styles.button}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
