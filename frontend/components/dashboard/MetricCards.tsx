import type { ReactNode } from "react";
import {
  CheckIcon,
  ClockIcon,
  DashboardIcon,
  WarningIcon,
} from "@/shared/ui/icons/NavIcons";
import {
  DUE_SOON_HINT,
  DUE_SOON_LABEL,
  OVERDUE_HINT,
  OVERDUE_LABEL,
  SAFE_HINT,
  SAFE_LABEL,
  TOTAL_PROJECTS,
  TOTAL_PROJECTS_HINT,
} from "@/components/screens/report-messages";
import type { ProjectSummary } from "@/shared/types/certwatch";

export function MetricCards({ summary }: { summary: ProjectSummary }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <MetricCard
        label={TOTAL_PROJECTS}
        value={summary.total_projects}
        hint={TOTAL_PROJECTS_HINT}
        tone="teal"
        icon={<DashboardIcon className="h-3.5 w-3.5" />}
      />
      <MetricCard
        label={OVERDUE_LABEL}
        value={summary.overdue_project_count}
        hint={OVERDUE_HINT}
        tone="danger"
        icon={<WarningIcon className="h-3.5 w-3.5" />}
      />
      <MetricCard
        label={DUE_SOON_LABEL}
        value={summary.due_soon_project_count}
        hint={DUE_SOON_HINT}
        tone="amber"
        icon={<ClockIcon className="h-3.5 w-3.5" />}
      />
      <MetricCard
        label={SAFE_LABEL}
        value={summary.ok_project_count}
        hint={SAFE_HINT}
        tone="ok"
        icon={<CheckIcon className="h-3.5 w-3.5" />}
      />
    </div>
  );
}

function MetricCard({
  label,
  value,
  hint,
  tone,
  icon,
}: {
  label: string;
  value: number;
  hint: string;
  tone: "teal" | "danger" | "amber" | "ok";
  icon: ReactNode;
}) {
  const toneClass = {
    teal: "bg-teal text-brand",
    danger: "bg-danger-soft text-danger",
    amber: "bg-amber-soft text-amber",
    ok: "bg-ok-soft text-ok",
  }[tone];

  return (
    <div className="glass-card p-4">
      <div className="flex items-center gap-2 text-sm text-muted">
        <span className={`flex h-6 w-6 items-center justify-center rounded-md ${toneClass}`}>
          {icon}
        </span>
        {label}
      </div>
      <p className="mt-3 text-3xl font-semibold text-ink">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  );
}
