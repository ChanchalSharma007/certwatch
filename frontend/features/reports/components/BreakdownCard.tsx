import Link from "next/link";
import type { BreakdownRow } from "@/features/reports/lib/report-breakdown";

export function BreakdownCard({
  title,
  actionHref,
  actionLabel,
  rows,
}: {
  title: string;
  actionHref: string;
  actionLabel: string;
  rows: BreakdownRow[];
}) {
  const maxCount = Math.max(...rows.map((row) => row.count), 1);

  return (
    <section className="glass-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        <Link href={actionHref} className="text-sm text-brand">
          {actionLabel}
        </Link>
      </div>
      <div className="space-y-3">
        {rows.map((row) => (
          <div key={row.key}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span>{row.label}</span>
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
