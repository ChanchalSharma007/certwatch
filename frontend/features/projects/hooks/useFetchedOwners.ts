"use client";

import { useEffect, useState } from "react";
import { detailFromUnknown } from "@/shared/api/api-error";
import { fetchOwners } from "@/shared/api/certwatch-api";
import { CHECK_CONNECTION } from "@/shared/loading/load-messages";
import type { Owner } from "@/shared/types/certwatch";

export function useFetchedOwners(): {
  owners: Owner[];
  listsReady: boolean;
  loadError: string;
} {
  const [owners, setOwners] = useState<Owner[]>([]);
  const [listsReady, setListsReady] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isActive = true;
    fetchOwners()
      .then((nextOwners) => {
        if (isActive) {
          setOwners(nextOwners);
          setListsReady(true);
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          setLoadError(detailFromUnknown(error, CHECK_CONNECTION));
          setListsReady(true);
        }
      });
    return () => {
      isActive = false;
    };
  }, []);

  return { owners, listsReady, loadError };
}
