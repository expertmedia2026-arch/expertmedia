import Image from "next/image";
import {
  attendanceWeek,
  leaveRequests,
  openRoles,
  recruitmentPipeline,
  upcomingEvents,
} from "@/lib/hr-sample";
import { formatHrDate, type WorkforceSnapshot } from "@/lib/hr-workforce";
import { eventStyle, Initials, LeavePill, Panel } from "./ui";

export function AttendanceChart() {
  const max = Math.max(...attendanceWeek.map((d) => d.present + d.remote + d.absent));
  const legend = [
    { label: "In office", cls: "bg-red-600" },
    { label: "Remote", cls: "bg-red-300 dark:bg-red-400/60" },
    { label: "Absent", cls: "bg-neutral-300 dark:bg-neutral-600" },
  ];
  return (
    <div>
      <div className="flex h-48 items-end gap-4 sm:gap-6">
        {attendanceWeek.map((d) => {
          const total = d.present + d.remote + d.absent;
          return (
            <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <div
                className="flex w-full max-w-12 flex-col-reverse overflow-hidden rounded-md"
                style={{ height: `${(total / max) * 100}%` }}
                title={`${d.day}: ${d.present} in office, ${d.remote} remote, ${d.absent} absent`}
              >
                <div className="bg-red-600" style={{ flexGrow: d.present }} />
                <div className="bg-red-300 dark:bg-red-400/60" style={{ flexGrow: d.remote }} />
                <div className="bg-neutral-300 dark:bg-neutral-600" style={{ flexGrow: d.absent }} />
              </div>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">{d.day}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-neutral-500 dark:text-neutral-400">
        {legend.map((l) => (
          <span key={l.label} className="inline-flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-sm ${l.cls}`} />
            {l.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function WorkforceBreakdown({
  roleCounts,
  statusCounts,
  total,
  ok,
}: {
  roleCounts: Record<string, number>;
  statusCounts: Record<string, number>;
  total: number;
  ok: boolean;
}) {
  if (!ok) return <p className="py-6 text-center text-sm text-neutral-500">Couldn&apos;t load workforce data.</p>;
  const roles = [
    { key: "STAFF", label: "Staff", cls: "bg-red-600" },
    { key: "HR", label: "HR", cls: "bg-sky-500" },
    { key: "MANAGER", label: "Managers", cls: "bg-amber-500" },
    { key: "ADMIN", label: "Admins", cls: "bg-neutral-800 dark:bg-neutral-300" },
  ];
  const statuses = [
    { key: "ACTIVE", label: "Active", cls: "text-emerald-700 dark:text-emerald-400" },
    { key: "INVITED", label: "Invited", cls: "text-sky-700 dark:text-sky-400" },
    { key: "SUSPENDED", label: "Suspended", cls: "text-amber-700 dark:text-amber-400" },
    { key: "DISABLED", label: "Disabled", cls: "text-neutral-500" },
  ];
  return (
    <div className="space-y-6">
      <div>
        <div className="flex h-3 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
          {total > 0 &&
            roles.map((r) => (
              <div key={r.key} className={r.cls} style={{ width: `${((roleCounts[r.key] ?? 0) / total) * 100}%` }} />
            ))}
        </div>
        <ul className="mt-4 space-y-2 text-sm">
          {roles.map((r) => (
            <li key={r.key} className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-neutral-700 dark:text-neutral-300">
                <span className={`h-2.5 w-2.5 rounded-full ${r.cls}`} />
                {r.label}
              </span>
              <span className="tabular-nums font-medium text-neutral-900 dark:text-white">{roleCounts[r.key] ?? 0}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {statuses.map((s) => (
          <div key={s.key} className="rounded-lg bg-neutral-50 px-3 py-2 dark:bg-neutral-800/80">
            <p className={`text-lg font-semibold tabular-nums ${s.cls}`}>{statusCounts[s.key] ?? 0}</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LeaveRequestsTable() {
  return (
    <div className="-mx-2 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
          <tr>
            <th className="px-2 py-2 font-medium" scope="col">Employee</th>
            <th className="px-2 py-2 font-medium" scope="col">Type</th>
            <th className="hidden px-2 py-2 font-medium sm:table-cell" scope="col">Dates</th>
            <th className="px-2 py-2 text-right font-medium" scope="col">Days</th>
            <th className="px-2 py-2 text-right font-medium" scope="col">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
          {leaveRequests.map((l) => (
            <tr key={l.id}>
              <td className="px-2 py-3">
                <div className="flex items-center gap-2.5">
                  <Initials name={l.name} />
                  <span className="font-medium text-neutral-900 dark:text-white">{l.name}</span>
                </div>
              </td>
              <td className="px-2 py-3 text-neutral-600 dark:text-neutral-300">{l.type}</td>
              <td className="hidden px-2 py-3 text-neutral-500 sm:table-cell dark:text-neutral-400">
                {formatHrDate(l.from)} – {formatHrDate(l.to)}
              </td>
              <td className="px-2 py-3 text-right tabular-nums text-neutral-700 dark:text-neutral-300">{l.days}</td>
              <td className="px-2 py-3 text-right">
                <LeavePill status={l.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function UpcomingEventsList() {
  return (
    <ul className="space-y-3">
      {upcomingEvents.map((e) => {
        const { icon: Icon, tone } = eventStyle[e.kind];
        return (
          <li key={e.label} className="flex items-start gap-3">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tone}`}>
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-neutral-900 dark:text-white">{e.label}</p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">{formatHrDate(e.date)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function RecruitmentPipeline() {
  return (
    <div>
      <div className="space-y-2.5">
        {recruitmentPipeline.map((s) => {
          const pct = (s.count / recruitmentPipeline[0].count) * 100;
          return (
            <div key={s.stage} className="flex items-center gap-3">
              <span className="w-20 shrink-0 text-xs font-medium text-neutral-500 dark:text-neutral-400">{s.stage}</span>
              <div className="h-7 flex-1 rounded-md bg-neutral-100 dark:bg-neutral-800">
                <div
                  className="flex h-full items-center justify-end rounded-md bg-gradient-to-r from-red-500 to-red-600 px-2 text-xs font-semibold text-white"
                  style={{ width: `${Math.max(pct, 6)}%` }}
                >
                  {s.count}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {openRoles.map((r) => (
          <div key={r.title} className="rounded-xl border border-neutral-200 p-3 dark:border-neutral-700">
            <p className="text-sm font-medium text-neutral-900 dark:text-white">{r.title}</p>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              {r.team} · {r.applicants} applicants
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function JoinersList({ wf }: { wf: WorkforceSnapshot }) {
  if (wf.joiners.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
        {wf.ok ? "No team accounts yet." : "Couldn't load team data."}
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {wf.joiners.map((u) => (
        <li key={u.id} className="flex items-center gap-3 rounded-xl border border-neutral-100 px-3 py-3 dark:border-neutral-800">
          {u.imageUrl ? (
            <Image src={u.imageUrl} alt={u.name} width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
          ) : (
            <Initials name={u.name || u.email} size="lg" />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-neutral-900 dark:text-white">{u.name || u.email}</p>
            <p className="text-xs capitalize text-neutral-500 dark:text-neutral-400">
              {u.role.toLowerCase()} · joined {formatHrDate(u.createdAt)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function AttendancePanel({ className }: { className?: string }) {
  return (
    <Panel title="Attendance this week" sample className={className}>
      <AttendanceChart />
    </Panel>
  );
}

export function WorkforcePanel({ wf, className }: { wf: WorkforceSnapshot; className?: string }) {
  return (
    <Panel title="Workforce composition" className={className}>
      <WorkforceBreakdown roleCounts={wf.roleCounts} statusCounts={wf.statusCounts} total={wf.headcount} ok={wf.ok} />
    </Panel>
  );
}
