import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AssetListScreen } from "@/components/screens/AssetListScreen";
import { LoadingState } from "@/components/ui/LoadingState";
import { parseExpiryStatus } from "@/lib/asset-filters";
import { projectsHref, readProjectFilter } from "@/lib/project-filters";

export default function AssetsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[]; project?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<LoadingState />}>
      <AssetsWithQuery searchParams={searchParams} />
    </Suspense>
  );
}

async function AssetsWithQuery({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[]; project?: string | string[] }>;
}) {
  const params = await searchParams;
  const statusValue = typeof params.status === "string" ? params.status : undefined;
  const projectValue = typeof params.project === "string" ? params.project : undefined;
  const projectFilter = readProjectFilter(projectValue);
  const expiryStatus = parseExpiryStatus(statusValue);

  if (projectFilter.kind === "one") {
    return (
      <AssetListScreen
        projectId={projectFilter.projectId}
        initialExpiryStatus={expiryStatus}
      />
    );
  }

  redirect(projectsHref(expiryStatus));
}
