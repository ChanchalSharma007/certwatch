"use client";

import { useEffect, useState } from "react";
import { detailFromUnknown } from "@/shared/api/api-error";
import { fetchOwners, fetchProjects } from "@/shared/api/certwatch-api";
import { CHECK_CONNECTION } from "@/shared/loading/load-messages";
import type { Owner, ProjectView } from "@/shared/types/certwatch";

type FormLists = {
  owners: Owner[];
  projects: ProjectView[];
  listsReady: boolean;
  loadError: string;
};

export function useFormLists(loadKey: string | null): FormLists {
  const [owners, setOwners] = useState<Owner[]>([]);
  const [projects, setProjects] = useState<ProjectView[]>([]);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [loadError, setLoadError] = useState("");
  const [trackedKey, setTrackedKey] = useState(loadKey);
  const listsReady = loadKey !== null && loadedKey === loadKey;

  // Reset during render so a newly opened form never shows the previous lists or error.
  if (loadKey !== trackedKey) {
    setTrackedKey(loadKey);
    setLoadedKey(null);
    setLoadError("");
  }

  useEffect(() => {
    if (loadKey === null) {
      return;
    }
    let isActive = true;
    Promise.all([fetchOwners(), fetchProjects()])
      .then(([nextOwners, nextProjects]) => {
        if (isActive) {
          setOwners(nextOwners);
          setProjects(nextProjects);
          setLoadError("");
          setLoadedKey(loadKey);
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          setLoadError(detailFromUnknown(error, CHECK_CONNECTION));
          setLoadedKey(loadKey);
        }
      });
    return () => {
      isActive = false;
    };
  }, [loadKey]);

  return { owners, projects, listsReady, loadError };
}
