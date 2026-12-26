"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type OverlayName = "addAsset" | "addOwner" | "addProject" | null;

type OverlayState = {
  overlay: OverlayName;
  openAddAsset: () => void;
  openAddOwner: () => void;
  openAddProject: () => void;
  closeOverlay: () => void;
};

const OverlayContext = createContext<OverlayState | null>(null);

export function OverlayProvider({ children }: { children: ReactNode }) {
  const [overlay, setOverlay] = useState<OverlayName>(null);

  const openAddAsset = useCallback(() => setOverlay("addAsset"), []);
  const openAddOwner = useCallback(() => setOverlay("addOwner"), []);
  const openAddProject = useCallback(() => setOverlay("addProject"), []);
  const closeOverlay = useCallback(() => setOverlay(null), []);

  const value = useMemo(
    () => ({ overlay, openAddAsset, openAddOwner, openAddProject, closeOverlay }),
    [overlay, openAddAsset, openAddOwner, openAddProject, closeOverlay],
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
