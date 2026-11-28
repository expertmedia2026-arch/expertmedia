import { openRoles, recruitmentPipeline } from "@/lib/hr-sample";
import { RecruitmentPipeline } from "../_components/sections";
import { HrPage, MiniStat, PageHero, Panel } from "../_components/ui";

export default function HrRecruitmentPage() {
  return (
    <HrPage>
      <PageHero
        title="Recruitment"
        description="Pipeline stages and open roles currently hiring."
      >
        <div className="flex flex-wrap gap-3">
          <MiniStat label="Applicants" value={String(recruitmentPipeline[0].count)} />
          <MiniStat label="Open roles" value={String(openRoles.length)} />
        </div>
      </PageHero>

      <Panel title="Recruitment pipeline" sample>
        <RecruitmentPipeline />
      </Panel>
    </HrPage>
  );
}
