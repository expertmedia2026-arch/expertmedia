import { loadWorkforce } from "@/lib/hr-workforce";
import { JoinersList } from "../_components/sections";
import { HrPage, MiniStat, PageHero, Panel } from "../_components/ui";

export const dynamic = "force-dynamic";

export default async function HrPeoplePage() {
  const wf = await loadWorkforce(20);

  return (
    <HrPage>
      <PageHero
        title="New joiners"
        description="Recently added team accounts across staff, HR, managers and admins."
      >
        <div className="flex flex-wrap gap-3">
          <MiniStat label="Showing" value={String(wf.joiners.length)} />
          <MiniStat label="New (30d)" value={wf.ok ? String(wf.newHires) : "—"} />
        </div>
      </PageHero>

      <Panel title="Newest team members">
        <JoinersList wf={wf} />
      </Panel>
    </HrPage>
  );
}
