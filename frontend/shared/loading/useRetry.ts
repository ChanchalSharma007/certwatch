"use client";

import { useCallback } from "react";
import { retryAfterHealth } from "@/shared/loading/retry-after-health";
import { useHealth } from "@/shared/providers/HealthProvider";

export function useRetry(reload: () => Promise<void>): () => Promise<void> {
  const { refreshHealth } = useHealth();
  return useCallback(async () => {
    await retryAfterHealth(refreshHealth, reload);
  }, [refreshHealth, reload]);
}
