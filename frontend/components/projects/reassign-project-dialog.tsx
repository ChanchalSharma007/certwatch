"use client";

import { useEffect, useMemo, useState } from "react";
import { ReassignHandoverConfirm } from "@/components/projects/reassign-handover-confirm";
import { ReassignOwnerPicker } from "@/components/projects/reassign-owner-picker";
import {
  HANDOVER_TITLE,
  PROJECT_REASSIGNED,
  REASSIGN_PROJECT_TITLE,
} from "@/components/projects/reassign-project-messages";
import { signedInAccount, useAuth } from "@/components/shell/AuthProvider";
import { useToast } from "@/components/shell/ToastProvider";
import { Dialog } from "@/components/ui/Dialog";
import { LOADING_LABEL } from "@/components/ui/ui-messages";
import { detailFromUnknown } from "@/lib/api-error";
import { fetchOwners, reassignProject } from "@/lib/certwatch-api";
import {
  matchingOwners,
  ownersAvailableForHandover,
} from "@/lib/owner-search";
import { CHECK_CONNECTION } from "@/components/screens/load-messages";
import type { Owner, ProjectView } from "@/types/certwatch";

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
  const [owners, setOwners] = useState<Owner[]>([]);
  const [query, setQuery] = useState("");
  const [selectedOwnerId, setSelectedOwnerId] = useState<number | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [listsReady, setListsReady] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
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
          setSubmitError(detailFromUnknown(error, CHECK_CONNECTION));
          setListsReady(true);
        }
      });
    return () => {
      isActive = false;
    };
  }, []);

  async function confirmHandover() {
    if (selectedOwner === undefined) {
      return;
    }
    setIsSaving(true);
    try {
      await reassignProject(project.id, selectedOwner.id);
      showToast(PROJECT_REASSIGNED);
      onReassigned();
    } catch (error: unknown) {
      setSubmitError(detailFromUnknown(error, CHECK_CONNECTION));
      setIsConfirming(false);
    } finally {
      setIsSaving(false);
    }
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
            submitError={submitError}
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
