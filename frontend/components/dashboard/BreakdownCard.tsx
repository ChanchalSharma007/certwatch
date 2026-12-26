import Link from "next/link";
import { displayGroupLabel, sortEnvironmentCounts } from "@/lib/environment-label";
import type { GroupCount } from "@/types/certwatch";

export function BreakdownCard({
  title,
  actionHref,
  actionLabel,
  rows,
}: {
  title: string;
  actionHref: string;
  actionLabel: string;
  rows: GroupCount[];
}) {
  const orderedRows = sortEnvironmentCounts(rows);
  const maxCount = Math.max(...orderedRows.map((row) => row.count), 1);

  return (
    <section className="glass-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        <Link href={actionHref} className="text-sm text-brand">
          {actionLabel}
        </Link>
      </div>
      <div className="space-y-3">
        {orderedRows.map((row) => (
          <div key={row.label}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span>{displayGroupLabel(row.label)}</span>
              <span className="text-muted">{row.count}</span>
            </div>
            <div className="h-1.5 rounded-full bg-canvas">
              <div
                className="h-1.5 rounded-full bg-brand"
                style={{ width: `${(row.count / maxCount) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
