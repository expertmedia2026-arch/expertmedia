import Link from "next/link";
import {
  HiArrowRight,
  HiBriefcase,
  HiCalendarDays,
  HiClock,
  HiSun,
  HiUserGroup,
  HiUserPlus,
  HiUsers,
} from "react-icons/hi2";
import {
  attendanceWeek,
  leaveRequests,
  openRoles,
  recruitmentPipeline,
} from "@/lib/hr-sample";
import { loadWorkforce } from "@/lib/hr-workforce";
import { UpcomingEventsList } from "./_components/sections";
import { HrPage, KpiCard, MiniStat, PageHero, Panel } from "./_components/ui";

export const dynamic = "force-dynamic";

export default async function HrOverviewPage() {
  const wf = await loadWorkforce();
  const today = new Date().toISOString().slice(0, 10);
  const onLeaveToday = leaveRequests.filter((l) => l.status === "APPROVED" && l.from <= today && l.to >= today).length;
  const pendingLeave = leaveRequests.filter((l) => l.status === "PENDING").length;
  const todayAttendance = attendanceWeek[Math.min(Math.max(new Date().getDay() - 1, 0), attendanceWeek.length - 1)];
  const attendanceRate = Math.round(
    ((todayAttendance.present + todayAttendance.remote) /
      (todayAttendance.present + todayAttendance.remote + todayAttendance.absent)) *
      100,
  );

  const shortcuts = [
    { href: "/hr/attendance", label: "Attendance", description: "This week's presence", icon: HiClock },
    { href: "/hr/leave", label: "Leave requests", description: `${pendingLeave} pending approval`, icon: HiCalendarDays },
    { href: "/hr/recruitment", label: "Recruitment", description: `${openRoles.length} open roles`, icon: HiBriefcase },
    { href: "/hr/people", label: "New joiners", description: "Latest team members", icon: HiUserGroup },
  ];

  return (
    <HrPage>
      <PageHero
        title="HR overview"
        description="Headcount, attendance, time off and hiring across Expert Media Solutions."
      >
        <div className="flex flex-wrap gap-3">
          <MiniStat label="Attendance today" value={`${attendanceRate}%`} />
          <MiniStat label="Pending approvals" value={String(pendingLeave)} />
        </div>
      </PageHero>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Headcount" value={wf.ok ? String(wf.headcount) : "—"} hint="Admins, managers & staff" icon={HiUsers} accent="bg-red-500" />
        <KpiCard label="New hires" value={wf.ok ? String(wf.newHires) : "—"} hint="Joined in last 30 days" icon={HiUserPlus} accent="bg-emerald-500" />
        <KpiCard label="On leave today" value={String(onLeaveToday)} hint="Approved time off" icon={HiSun} accent="bg-amber-500" sample />
        <KpiCard label="Open roles" value={String(openRoles.length)} hint={`${recruitmentPipeline[0].count} applicants`} icon={HiBriefcase} accent="bg-violet-500" sample />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
        <Panel title="Quick links" className="lg:col-span-2">
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {shortcuts.map(({ href, label, description, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="group flex items-start gap-3 rounded-xl border border-neutral-200 p-4 transition-all hover:border-red-200 hover:shadow-sm dark:border-neutral-700 dark:hover:border-red-900/50"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 font-medium text-neutral-900 dark:text-white">
                      {label}
                      <HiArrowRight className="h-4 w-4 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </span>
                    <span className="mt-0.5 block text-sm text-neutral-500 dark:text-neutral-400">{description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Coming up" sample>
          <UpcomingEventsList />
        </Panel>
      </section>
    </HrPage>
  );
}
