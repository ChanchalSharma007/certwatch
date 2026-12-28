"use client";

import { useMemo, useState } from "react";
import { ReassignHandoverConfirm } from "@/features/projects/components/ReassignHandoverConfirm";
import { ReassignOwnerPicker } from "@/features/projects/components/ReassignOwnerPicker";
import {
  HANDOVER_TITLE,
  PROJECT_REASSIGNED,
  REASSIGN_PROJECT_TITLE,
} from "@/features/projects/reassign-project-messages";
import { signedInAccount, useAuth } from "@/shared/providers/AuthProvider";
import { useToast } from "@/shared/providers/ToastProvider";
import { Dialog } from "@/shared/ui/Dialog";
import { LOADING_LABEL } from "@/shared/ui/ui-messages";
import { detailFromUnknown } from "@/shared/api/api-error";
import { reassignProject } from "@/shared/api/certwatch-api";
import { useSaving } from "@/shared/forms/useSaving";
import { useFetchedOwners } from "@/features/projects/hooks/useFetchedOwners";
import {
  matchingOwners,
  ownersAvailableForHandover,
} from "@/shared/domain/owner-search";
import { CHECK_CONNECTION } from "@/shared/loading/load-messages";
import type { ProjectView } from "@/shared/types/certwatch";

export function ReassignProjectDialog({
  project,
  onClose,
  onReassigned,
}: {
  project: ProjectView;
  onClose: () => void;
  onReassigned: () => void;
}) {
  const { account } = useAuth();
  const signedIn = signedInAccount(account);
  const { showToast } = useToast();
  const { owners, listsReady, loadError } = useFetchedOwners();
  const [query, setQuery] = useState("");
  const [selectedOwnerId, setSelectedOwnerId] = useState<number | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const { isSaving, runSaving } = useSaving();
  const pickerError = submitError || loadError;
  const availableOwners = useMemo(
    () => ownersAvailableForHandover(owners, signedIn.owner_id),
    [owners, signedIn.owner_id],
  );
  const visibleOwners = useMemo(
    () => matchingOwners(availableOwners, query),
    [availableOwners, query],
  );
  const selectedOwner = availableOwners.find(
    (owner) => owner.id === selectedOwnerId,
  );

  async function confirmHandover() {
    if (selectedOwner === undefined) {
      return;
    }
    await runSaving(() => reassignOrReturnToPicker(selectedOwner.id));
  }

  async function reassignOrReturnToPicker(ownerId: number) {
    try {
      await reassignAndAnnounce(ownerId);
    } catch (error: unknown) {
      setSubmitError(detailFromUnknown(error, CHECK_CONNECTION));
      setIsConfirming(false);
    }
  }

  async function reassignAndAnnounce(ownerId: number) {
    await reassignProject(project.id, ownerId);
    showToast(PROJECT_REASSIGNED);
    onReassigned();
  }

  return (
    <Dialog
      title={isConfirming ? HANDOVER_TITLE : REASSIGN_PROJECT_TITLE}
      subtitle={project.name}
      onClose={onClose}
    >
      {listsReady ? (
        isConfirming && selectedOwner !== undefined ? (
          <ReassignHandoverConfirm
            projectName={project.name}
            ownerName={selectedOwner.name}
            submitError={submitError}
            isSaving={isSaving}
            onBack={() => setIsConfirming(false)}
            onConfirm={() => void confirmHandover()}
          />
        ) : (
          <ReassignOwnerPicker
            query={query}
            owners={availableOwners}
            visibleOwners={visibleOwners}
            selectedOwnerId={selectedOwnerId}
            submitError={pickerError}
            onQueryChange={setQuery}
            onSelect={setSelectedOwnerId}
            onClose={onClose}
            onContinue={() => setIsConfirming(true)}
          />
        )
      ) : (
        <p className="text-sm text-muted">{LOADING_LABEL}</p>
      )}
    </Dialog>
  );
}
