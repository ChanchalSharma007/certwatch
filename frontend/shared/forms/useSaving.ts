"use client";

import { useState } from "react";

export function useSaving() {
  const [isSaving, setIsSaving] = useState(false);

  async function runSaving(save: () => Promise<void>): Promise<void> {
    setIsSaving(true);
    try {
      await save();
    } finally {
      setIsSaving(false);
    }
  }

  return { isSaving, runSaving };
}
