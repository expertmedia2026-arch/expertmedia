import type { ComponentType, ReactNode } from "react";
import {
  HiCake,
  HiCalendarDays,
  HiFlag,
  HiSparkles,
} from "react-icons/hi2";
import type { LeaveStatus } from "@/lib/hr-sample";

export function HrPage({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-full bg-gradient-to-b from-neutral-100 via-neutral-100 to-neutral-200/90 dark:from-neutral-950 dark:via-neutral-950 dark:to-neutral-900">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-8 sm:py-10 lg:px-10">{children}</div>
    </div>
  );
}

export function PageHero({
  eyebrow = "People & Culture",
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-neutral-900 via-neutral-900 to-red-950 px-4 py-6 text-white shadow-lg sm:px-8 sm:py-8">
      <div className="absolute -right-16 top-1/2 h-48 w-48 -translate-y-1/2 rounded-full bg-red-500/25 blur-3xl" />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-300/90">{eyebrow}</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
          <p className="mt-2 max-w-xl text-sm text-neutral-400">{description}</p>
        </div>
        {children}
      </div>
    </header>
  );
}

export function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/5 px-4 py-3 ring-1 ring-white/10">
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-neutral-400">{label}</p>
    </div>
  );
}

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  accent,
  sample,
}: {
  label: string;
  value: string;
  hint: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  accent: string;
  sample?: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
      <div className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full ${accent} opacity-[0.12]`} />
      <div className="relative flex items-start justify-between">
        <Icon className="h-7 w-7 text-red-600 dark:text-red-400" aria-hidden />
        {sample ? <SampleBadge /> : null}
      </div>
      <p className="relative mt-3 text-xs font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">{label}</p>
      <p className="relative mt-1 text-3xl font-semibold tabular-nums tracking-tight text-neutral-900 dark:text-white">{value}</p>
      <p className="relative mt-1 text-xs text-neutral-500">{hint}</p>
    </div>
  );
}

export function Panel({
  title,
  sample,
  className = "",
  children,
}: {
  title: string;
  sample?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`rounded-2xl border border-neutral-200/90 bg-white p-6 shadow-sm dark:border-neutral-700 dark:bg-neutral-900 ${className}`}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">{title}</h2>
        {sample ? <SampleBadge /> : null}
      </div>
      {children}
    </div>
  );
}

export function SampleBadge() {
  return (
    <span
      title="Placeholder data — not yet connected to the database"
      className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
    >
      Sample
    </span>
  );
}

export function Initials({ name, size = "sm" }: { name: string; size?: "sm" | "lg" }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
  const dims = size === "lg" ? "h-9 w-9 text-xs" : "h-7 w-7 text-[11px]";
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-red-500/10 font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-300 ${dims}`}>
      {initials}
    </span>
  );
}

const leaveTone: Record<LeaveStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/30",
  APPROVED: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/30",
  DECLINED: "bg-neutral-100 text-neutral-600 ring-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:ring-neutral-700",
};

export function LeavePill({ status }: { status: LeaveStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ${leaveTone[status]}`}>
      {status.toLowerCase()}
    </span>
  );
}

export const eventStyle = {
  birthday: { icon: HiCake, tone: "bg-pink-500/10 text-pink-600 dark:text-pink-400" },
  anniversary: { icon: HiSparkles, tone: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  deadline: { icon: HiFlag, tone: "bg-red-500/10 text-red-600 dark:text-red-400" },
  holiday: { icon: HiCalendarDays, tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
};
