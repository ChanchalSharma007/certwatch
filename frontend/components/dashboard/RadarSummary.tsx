import { StatusCountRow } from "@/shared/ui/StatusCountRow";
import { radarHeadline } from "@/shared/domain/radar-copy";
import {
  DUE_WITHIN_FOURTEEN_DAYS,
  EXPIRED_COUNT_LABEL,
  SAFE_COUNT_LABEL,
} from "@/components/dashboard/dashboard-messages";
import type { ProjectSummary } from "@/shared/types/certwatch";

export function RadarSummary({ summary }: { summary: ProjectSummary }) {
  return (
    <div className="flex flex-col justify-center">
      <h1 className="max-w-sm text-4xl font-semibold tracking-tight text-ink md:text-5xl">
        {radarHeadline(summary.projects_needing_action, summary.total_projects)}
      </h1>
      <div className="mt-8 space-y-3">
        <StatusCountRow
          count={summary.overdue_project_count}
          label={EXPIRED_COUNT_LABEL}
          tone="expired"
        />
        <StatusCountRow
          count={summary.due_soon_project_count}
          label={DUE_WITHIN_FOURTEEN_DAYS}
          tone="dueSoon"
        />
        <StatusCountRow
          count={summary.ok_project_count}
          label={SAFE_COUNT_LABEL}
          tone="safe"
        />
      </div>
    </div>
  );
}
