import Link from "next/link";
import { ExpiryBadge } from "@/shared/ui/Badge";
import { projectAssetsHref } from "@/shared/domain/project-filters";
import { projectActionText } from "@/shared/domain/radar-copy";
import { assetCountLabel } from "@/shared/domain/dashboard-copy";
import type { ProjectView } from "@/shared/types/certwatch";

export function ProjectTiles({ projects }: { projects: ProjectView[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <Link
          key={project.id}
          href={projectAssetsHref(project.id)}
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
