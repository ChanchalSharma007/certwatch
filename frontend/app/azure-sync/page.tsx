import { Suspense } from "react";
import { AzureSyncScreen } from "@/future-scope/azure-sync/screens/AzureSyncScreen";
import { PROJECT_QUERY_KEY } from "@/shared/config/routes";
import { readProjectFilter } from "@/shared/domain/project-filters";
import { LoadingState } from "@/shared/ui/LoadingState";

type AzureSyncPageProps = {
  searchParams: Promise<{ [PROJECT_QUERY_KEY]?: string | string[] }>;
};

export default function AzureSyncPage({ searchParams }: AzureSyncPageProps) {
  return (
    <Suspense fallback={<LoadingState />}>
      <AzureSyncWithQuery searchParams={searchParams} />
    </Suspense>
  );
}

async function AzureSyncWithQuery({ searchParams }: AzureSyncPageProps) {
  const params = await searchParams;
  const projectValue = params[PROJECT_QUERY_KEY];
  const projectFilter = readProjectFilter(
    typeof projectValue === "string" ? projectValue : undefined,
  );

  return <AzureSyncScreen projectFilter={projectFilter} />;
}
