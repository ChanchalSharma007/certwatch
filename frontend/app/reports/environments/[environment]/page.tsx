import { EnvironmentReportScreen } from "@/features/reports/screens/EnvironmentReportScreen";
import { Banner } from "@/shared/ui/Banner";
import { ENVIRONMENT_NOT_FOUND } from "@/features/reports/report-messages";
import { ENVIRONMENT_NOT_FOUND_BODY } from "../../../../features/reports/environment-report-messages";
import { isEnvironment } from "@/shared/domain/asset-values";

export default async function EnvironmentReportByNamePage({
  params,
}: {
  params: Promise<{ environment: string }>;
}) {
  const { environment } = await params;
  if (!isEnvironment(environment)) {
    return (
      <Banner
        tone="danger"
        title={ENVIRONMENT_NOT_FOUND}
        body={ENVIRONMENT_NOT_FOUND_BODY}
      />
    );
  }
  return <EnvironmentReportScreen initialEnvironment={environment} />;
}
