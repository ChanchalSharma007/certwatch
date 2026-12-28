import { Suspense } from "react";
import { ProjectTilesScreen } from "@/components/screens/ProjectTilesScreen";
import { LoadingState } from "@/components/ui/LoadingState";
import { parseExpiryStatus } from "@/lib/project-filters";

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
