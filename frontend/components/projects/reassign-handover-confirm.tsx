"use client";

import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import {
  BACK_LABEL,
  HANDOVER_TITLE,
  REASSIGN_PROJECT,
  handoverWarning,
} from "@/components/projects/reassign-project-messages";

export function ReassignHandoverConfirm({
  projectName,
  ownerName,
  submitError,
  isSaving,
  onBack,
  onConfirm,
}: {
  projectName: string;
  ownerName: string;
  submitError: string;
  isSaving: boolean;
  onBack: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="space-y-4">
      <Banner
        tone="warning"
        title={HANDOVER_TITLE}
        body={handoverWarning(projectName, ownerName)}
      />
      {submitError ? <p className="text-sm text-danger">{submitError}</p> : null}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onBack} disabled={isSaving}>
          {BACK_LABEL}
        </Button>
        <Button onClick={onConfirm} disabled={isSaving}>
          {REASSIGN_PROJECT}
        </Button>
      </div>
    </div>
  );
}
