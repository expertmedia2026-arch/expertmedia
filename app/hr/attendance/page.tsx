import { attendanceWeek } from "@/lib/hr-sample";
import { AttendanceChart } from "../_components/sections";
import { HrPage, MiniStat, PageHero, Panel } from "../_components/ui";

export default function HrAttendancePage() {
  const todayAttendance = attendanceWeek[Math.min(Math.max(new Date().getDay() - 1, 0), attendanceWeek.length - 1)];
  const present = todayAttendance.present + todayAttendance.remote;
  const total = present + todayAttendance.absent;
  const attendanceRate = Math.round((present / total) * 100);

  return (
    <HrPage>
      <PageHero
        title="Attendance"
        description="Track who is in office, remote, or absent across the working week."
      >
        <div className="flex flex-wrap gap-3">
          <MiniStat label="Today's rate" value={`${attendanceRate}%`} />
          <MiniStat label="Absent today" value={String(todayAttendance.absent)} />
        </div>
      </PageHero>

      <Panel title="Attendance this week" sample>
        <AttendanceChart />
      </Panel>
    </HrPage>
  );
}
