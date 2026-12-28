"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Owner } from "@/shared/types/certwatch";

type OverlayName = "addAsset" | "addOwner" | "addProject" | "editOwner" | null;

type OverlayState = {
  overlay: OverlayName;
  editingOwner: Owner | null;
  openAddAsset: () => void;
  openAddOwner: () => void;
  openAddProject: () => void;
  openEditOwner: (owner: Owner) => void;
  closeOverlay: () => void;
};

const OverlayContext = createContext<OverlayState | null>(null);

export function OverlayProvider({ children }: { children: ReactNode }) {
  const [overlay, setOverlay] = useState<OverlayName>(null);
  const [editingOwner, setEditingOwner] = useState<Owner | null>(null);

  const openAddAsset = useCallback(() => setOverlay("addAsset"), []);
  const openAddOwner = useCallback(() => {
    setEditingOwner(null);
    setOverlay("addOwner");
  }, []);
  const openAddProject = useCallback(() => setOverlay("addProject"), []);
  const openEditOwner = useCallback((owner: Owner) => {
    setEditingOwner(owner);
    setOverlay("editOwner");
  }, []);
  const closeOverlay = useCallback(() => {
    setOverlay(null);
    setEditingOwner(null);
  }, []);

  const value = useMemo(
    () => ({
      overlay,
      editingOwner,
      openAddAsset,
      openAddOwner,
      openAddProject,
      openEditOwner,
      closeOverlay,
    }),
    [
      overlay,
      editingOwner,
      openAddAsset,
      openAddOwner,
      openAddProject,
      openEditOwner,
      closeOverlay,
    ],
  );

  return (
    <OverlayContext.Provider value={value}>{children}</OverlayContext.Provider>
  );
}

export function useOverlay(): OverlayState {
  const value = useContext(OverlayContext);
  if (value === null) {
    throw new Error("useOverlay must be used inside OverlayProvider");
  }
  return value;
}
