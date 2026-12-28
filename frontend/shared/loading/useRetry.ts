"use client";

import { useCallback } from "react";
import { useHealth } from "@/shared/providers/HealthProvider";

export function useRetry(reload: () => Promise<void>): () => Promise<void> {
  const { refreshHealth } = useHealth();
  return useCallback(async () => {
    await refreshHealth();
    await reload();
  }, [refreshHealth, reload]);
}
