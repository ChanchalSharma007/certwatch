"use client";

import type { ReactNode } from "react";
import { LoadErrorBanner } from "@/shared/loading/LoadErrorBanner";
import { OfflineBanner } from "@/shared/loading/OfflineBanner";
import { LoadingState } from "@/shared/ui/LoadingState";

export function LoadStatus({
  isChecking,
  isOnline,
  isLoading,
  error,
  errorTitle,
  onRetry,
  loading,
  afterOffline,
  errorAction,
}: {
  isChecking: boolean;
  isOnline: boolean;
  isLoading: boolean;
  error: string;
  errorTitle: string;
  onRetry: () => void;
  loading?: ReactNode;
  afterOffline?: ReactNode;
  errorAction?: ReactNode;
}) {
  return (
    <>
      {!isChecking && !isOnline ? <OfflineBanner onRetry={onRetry} /> : null}
      {afterOffline}
      {isLoading ? (loading ?? <LoadingState />) : null}
      {error && (isOnline || isChecking) ? (
        <LoadErrorBanner
          title={errorTitle}
          error={error}
          onRetry={onRetry}
          action={errorAction}
        />
      ) : null}
    </>
  );
}
