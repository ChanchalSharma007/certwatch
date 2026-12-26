import { Suspense } from "react";
import { OwnerReportScreen } from "@/components/screens/OwnerReportScreen";
import { LoadingState } from "@/components/ui/LoadingState";

export default function OwnerReportPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <OwnerReportScreen />
    </Suspense>
  );
}
