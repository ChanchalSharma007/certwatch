import Link from "next/link";
import { ExpiryBadge } from "@/components/ui/Badge";
import { projectAssetsHref } from "@/lib/project-filters";
import { projectActionText } from "@/lib/radar-copy";
import { assetCountLabel } from "@/lib/dashboard-copy";
import type { ExpiryStatus, ProjectView } from "@/types/certwatch";

export function ProjectTiles({
  projects,
  status = "all",
}: {
  projects: ProjectView[];
  status?: ExpiryStatus | "all";
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <Link
          key={project.id}
          href={projectAssetsHref(project.id, tileStatus(project, status))}
          className="glass-card block p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-lg font-semibold text-ink">{project.name}</p>
              <p className="mt-1 text-sm text-muted">{project.owner_name}</p>
            </div>
            <ExpiryBadge status={project.action_status} />
          </div>
          <p className="mt-4 text-sm text-muted">{assetCountLabel(project.asset_count)}</p>
          <p className="mt-1 text-sm text-ink">{projectActionText(project)}</p>
        </Link>
      ))}
    </div>
  );
}

function tileStatus(
  project: ProjectView,
  status: ExpiryStatus | "all",
): ExpiryStatus | "all" {
  if (status !== "all") {
    return status;
  }
  if (project.action_status === "OK") {
    return "all";
  }
  return project.action_status;
}
