import { leaveRequests } from "@/lib/hr-sample";
import { LeaveRequestsTable, UpcomingEventsList } from "../_components/sections";
import { HrPage, MiniStat, PageHero, Panel } from "../_components/ui";

export default function HrLeavePage() {
  const pending = leaveRequests.filter((l) => l.status === "PENDING").length;
  const approved = leaveRequests.filter((l) => l.status === "APPROVED").length;

  return (
    <HrPage>
      <PageHero
        title="Leave requests"
        description="Review time-off requests and upcoming people events."
      >
        <div className="flex flex-wrap gap-3">
          <MiniStat label="Pending" value={String(pending)} />
          <MiniStat label="Approved" value={String(approved)} />
        </div>
      </PageHero>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
        <Panel title="Leave requests" sample className="lg:col-span-2">
          <LeaveRequestsTable />
        </Panel>
        <Panel title="Coming up" sample>
          <UpcomingEventsList />
        </Panel>
      </section>
    </HrPage>
  );
}
