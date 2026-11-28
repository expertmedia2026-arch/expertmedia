import { loadWorkforce } from "@/lib/hr-workforce";
import { WorkforceBreakdown } from "../_components/sections";
import { HrPage, MiniStat, PageHero, Panel } from "../_components/ui";

export const dynamic = "force-dynamic";

export default async function HrWorkforcePage() {
  const wf = await loadWorkforce();

  return (
    <HrPage>
      <PageHero
        title="Workforce"
        description="Composition of internal accounts by role and status."
      >
        <div className="flex flex-wrap gap-3">
          <MiniStat label="Headcount" value={wf.ok ? String(wf.headcount) : "—"} />
          <MiniStat label="Active" value={wf.ok ? String(wf.statusCounts.ACTIVE ?? 0) : "—"} />
        </div>
      </PageHero>

      <Panel title="Workforce composition">
        <WorkforceBreakdown roleCounts={wf.roleCounts} statusCounts={wf.statusCounts} total={wf.headcount} ok={wf.ok} />
      </Panel>
    </HrPage>
  );
}
