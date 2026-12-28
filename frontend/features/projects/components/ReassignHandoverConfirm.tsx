"use client";

import { FormError } from "@/shared/forms/FormError";
import { Banner } from "@/shared/ui/Banner";
import { Button } from "@/shared/ui/Button";
import {
  BACK_LABEL,
  HANDOVER_TITLE,
  REASSIGN_PROJECT,
  handoverWarning,
} from "@/features/projects/reassign-project-messages";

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
      {submitError ? <FormError message={submitError} /> : null}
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
