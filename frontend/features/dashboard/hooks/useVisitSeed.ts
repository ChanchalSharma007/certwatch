"use client";

import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { createVisitSeed } from "@/features/dashboard/lib/orbit-random";

type Visit = {
  pathname: string;
  seed: string;
};

export function useVisitSeed(): string | null {
  const isClient = useIsClient();
  const pathname = usePathname();
  const [visit, setVisit] = useState<Visit | null>(null);

  // Set during render so the first client frame already uses this visit's seed.
  if (isClient && (visit === null || visit.pathname !== pathname)) {
    const nextVisit = { pathname, seed: createVisitSeed() };
    setVisit(nextVisit);
    return nextVisit.seed;
  }

  return visit?.seed ?? null;
}

function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeToClient,
    clientSnapshot,
    serverSnapshot,
  );
}

function subscribeToClient(): () => void {
  return () => undefined;
}

function clientSnapshot(): boolean {
  return true;
}

function serverSnapshot(): boolean {
  return false;
}
