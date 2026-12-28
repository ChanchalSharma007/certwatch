"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { fetchHealth } from "@/shared/api/certwatch-api";
import { HEALTH_STATUS_OK } from "@/shared/api/api-messages";

type HealthStatus = "checking" | "online" | "offline";

type HealthState = {
  isOnline: boolean;
  isChecking: boolean;
  refreshHealth: () => Promise<void>;
};

const HealthContext = createContext<HealthState | null>(null);
const HEALTH_POLL_MS = 15000;

export function HealthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<HealthStatus>("checking");

  const refreshHealth = useCallback(async () => {
    try {
      const health = await fetchHealth();
      setStatus(health.status === HEALTH_STATUS_OK ? "online" : "offline");
    } catch {
      setStatus("offline");
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    async function readHealth() {
      try {
        const health = await fetchHealth();
        if (isActive) {
          setStatus(health.status === HEALTH_STATUS_OK ? "online" : "offline");
        }
      } catch {
        if (isActive) {
          setStatus("offline");
        }
      }
    }

    void readHealth();
    const timer = window.setInterval(() => {
      void readHealth();
    }, HEALTH_POLL_MS);
    return () => {
      isActive = false;
      window.clearInterval(timer);
    };
  }, []);

  const value = useMemo(
    () => ({
      isOnline: status === "online",
      isChecking: status === "checking",
      refreshHealth,
    }),
    [status, refreshHealth],
  );

  return <HealthContext.Provider value={value}>{children}</HealthContext.Provider>;
}

export function useHealth(): HealthState {
  const value = useContext(HealthContext);
  if (value === null) {
    throw new Error("useHealth must be used inside HealthProvider");
  }
  return value;
}
