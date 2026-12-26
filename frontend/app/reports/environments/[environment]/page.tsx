import { EnvironmentReportScreen } from "@/components/screens/EnvironmentReportScreen";
import { Banner } from "@/components/ui/Banner";
import { ENVIRONMENT_NOT_FOUND } from "@/components/screens/report-messages";
import { ENVIRONMENT_NOT_FOUND_BODY } from "../environment-report-messages";
import { ENVIRONMENTS, type Environment } from "@/types/certwatch";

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

function isEnvironment(value: string): value is Environment {
  return (ENVIRONMENTS as readonly string[]).includes(value);
}
