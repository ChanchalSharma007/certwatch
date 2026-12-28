import Link from "next/link";
import { ROUTES } from "@/shared/config/routes";
import { GlassCard } from "@/shared/ui/GlassCard";
import { EXPIRY_TONE_TEXT, expiryTone } from "@/shared/domain/expiry-tone";
import { projectAssetsHref } from "@/shared/domain/project-filters";
import { projectActionText, viewAllProjectsLabel } from "@/shared/domain/radar-copy";
import type { NextFix } from "@/features/dashboard/lib/radar-selection";
import {
  ALL_CLEAR_BODY,
  ALL_CLEAR_TITLE,
  NEXT_TO_FIX,
  OPEN_PROJECT,
  OWNED_BY_PREFIX,
} from "@/features/dashboard/dashboard-messages";
import { OPEN_PROJECT_BUTTON_CLASS } from "@/features/dashboard/orbit-ring-styles";
import type { ProjectView } from "@/shared/types/certwatch";

export function NextToFixPanel({
  nextFix,
  urgentItems,
  totalProjects,
}: {
  nextFix: NextFix;
  urgentItems: ProjectView[];
  totalProjects: number;
}) {
  return (
    <GlassCard className="flex w-full flex-col p-5">
      <p className="text-sm text-muted">{NEXT_TO_FIX}</p>
      <NextFixBody nextFix={nextFix} />
      <ul className="mt-4 divide-y divide-white/70">
        {urgentItems.map((project) => (
          <UrgentRow key={project.id} project={project} />
        ))}
      </ul>
      <Link
        href={ROUTES.projects}
        className="pt-4 text-center text-sm text-muted underline-offset-4 hover:underline"
      >
        {viewAllProjectsLabel(totalProjects)}
      </Link>
    </GlassCard>
  );
}

function NextFixBody({ nextFix }: { nextFix: NextFix }) {
  if (nextFix.kind === "clear") {
    return (
      <div className="mt-3">
        <h2 className="text-xl font-semibold text-ink">{ALL_CLEAR_TITLE}</h2>
        <p className="mt-1 text-sm text-muted">{ALL_CLEAR_BODY}</p>
      </div>
    );
  }

  const project = nextFix.project;
  const timingClass = EXPIRY_TONE_TEXT[nextFix.kind];

  return (
    <div className="mt-3">
      <h2 className="text-xl font-semibold text-ink">
        <Link
          href={projectAssetsHref(project.id)}
          className="hover:underline"
        >
          {project.name}
        </Link>
      </h2>
      <p className={`mt-1 text-sm ${timingClass}`}>{projectActionText(project)}</p>
      <p className="mt-1 text-sm text-muted">
        {OWNED_BY_PREFIX} {project.owner_name}
      </p>
      <Link
        href={projectAssetsHref(project.id)}
        className={OPEN_PROJECT_BUTTON_CLASS}
      >
        {OPEN_PROJECT}
      </Link>
    </div>
  );
}

function UrgentRow({ project }: { project: ProjectView }) {
  const tone = expiryTone(project.action_status);
  return (
    <li>
      <Link
        href={projectAssetsHref(project.id)}
        className="flex items-center justify-between gap-3 py-3"
      >
        <span>
          <span className="block text-sm font-medium text-ink">{project.name}</span>
          <span className="block text-xs text-muted">{project.owner_name}</span>
        </span>
        <span className={`text-sm font-semibold ${EXPIRY_TONE_TEXT[tone]}`}>
          {projectActionText(project)}
        </span>
      </Link>
    </li>
  );
}
