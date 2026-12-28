import { Suspense } from "react";
import { ProjectTilesScreen } from "@/features/projects/screens/ProjectTilesScreen";
import { LoadingState } from "@/shared/ui/LoadingState";
import { parseExpiryStatus } from "@/shared/domain/project-filters";

export default function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<LoadingState />}>
      <ProjectsWithQuery searchParams={searchParams} />
    </Suspense>
  );
}

async function ProjectsWithQuery({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  const params = await searchParams;
  const statusValue = typeof params.status === "string" ? params.status : undefined;
  return <ProjectTilesScreen initialStatus={parseExpiryStatus(statusValue)} />;
}
