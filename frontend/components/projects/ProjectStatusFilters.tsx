import Link from "next/link";
import { projectsHref } from "@/shared/domain/project-filters";
import {
  FILTER_ALL,
  FILTER_DUE_SOON,
  FILTER_OVERDUE,
  FILTER_SAFE,
  FILTER_STATUS_LABEL,
} from "@/components/screens/project-messages";
import type { ExpiryStatus } from "@/shared/types/certwatch";

const STATUS_FILTERS: { status: ExpiryStatus | "all"; label: string }[] = [
  { status: "all", label: FILTER_ALL },
  { status: "OK", label: FILTER_SAFE },
  { status: "DUE_SOON", label: FILTER_DUE_SOON },
  { status: "OVERDUE", label: FILTER_OVERDUE },
];

export function ProjectStatusFilters({
  status,
}: {
  status: ExpiryStatus | "all";
}) {
  return (
    <nav aria-label={FILTER_STATUS_LABEL} className="mb-4 flex flex-wrap gap-2">
      {STATUS_FILTERS.map((filter) => (
        <StatusFilterLink
          key={filter.status}
          href={projectsHref(filter.status)}
          label={filter.label}
          isActive={filter.status === status}
        />
      ))}
    </nav>
  );
}

function StatusFilterLink({
  href,
  label,
  isActive,
}: {
  href: string;
  label: string;
  isActive: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`inline-flex rounded-full px-3 py-2 text-sm ${
        isActive ? "bg-ink font-medium text-white" : "bg-white/70 text-muted hover:text-ink"
      }`}
    >
      {label}
    </Link>
  );
}
