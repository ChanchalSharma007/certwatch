"use client";

import { fetchOwners } from "@/shared/api/certwatch-api";
import { useLoadedData } from "@/shared/loading/useLoadedData";
import type { Owner } from "@/shared/types/certwatch";

const NO_OWNERS: Owner[] = [];

export function useFetchedOwners(): {
  owners: Owner[];
  listsReady: boolean;
  loadError: string;
} {
  const { data, error, isLoading } = useLoadedData(fetchOwners);
  return { owners: data ?? NO_OWNERS, listsReady: !isLoading, loadError: error };
}
