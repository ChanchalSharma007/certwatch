"use client";

import { useCallback } from "react";
import { retryAfterHealth } from "@/components/screens/retry-after-health";
import { useHealth } from "@/components/shell/HealthProvider";

export function useRetry(reload: () => Promise<void>): () => Promise<void> {
  const { refreshHealth } = useHealth();
  return useCallback(async () => {
    await retryAfterHealth(refreshHealth, reload);
  }, [refreshHealth, reload]);
}
