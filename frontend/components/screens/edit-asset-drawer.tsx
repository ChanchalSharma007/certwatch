"use client";

import { useEffect, useState } from "react";
import { AssetForm } from "@/components/forms/AssetForm";
import { signedInAccount, useAuth } from "@/components/shell/AuthProvider";
import { useOverlay } from "@/components/shell/OverlayProvider";
import { useToast } from "@/components/shell/ToastProvider";
import { isAdmin } from "@/lib/account-role";
import { Drawer } from "@/components/ui/Drawer";
import { detailFromUnknown } from "@/lib/api-error";
import { fetchOwners, fetchProjects, updateAsset } from "@/lib/certwatch-api";
import { ASSET_FORM_SUBTITLE, ASSET_SAVED, EDIT_ASSET_TITLE } from "@/components/forms/form-messages";
import { CHECK_CONNECTION } from "@/components/screens/load-messages";
import { LOADING_LABEL } from "@/components/ui/ui-messages";
import type { AssetView, Owner, ProjectView } from "@/types/certwatch";

export function EditAssetDrawer({
  asset,
  onClose,
  onSaved,
}: {
  asset: AssetView;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const { account } = useAuth();
  const signedIn = signedInAccount(account);
  const { openAddOwner, openAddProject } = useOverlay();
  const { showToast } = useToast();
  const [submitError, setSubmitError] = useState("");
  const [owners, setOwners] = useState<Owner[]>([]);
  const [projects, setProjects] = useState<ProjectView[]>([]);
  const [listsReady, setListsReady] = useState(false);

  useEffect(() => {
    let isActive = true;
    Promise.all([fetchOwners(), fetchProjects()])
      .then(([nextOwners, nextProjects]) => {
        if (isActive) {
          setOwners(nextOwners);
          setProjects(nextProjects);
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

  return (
    <Drawer title={EDIT_ASSET_TITLE} subtitle={ASSET_FORM_SUBTITLE} onClose={onClose}>
      {listsReady && owners.length > 0 && projects.length > 0 ? (
        <AssetForm
          owners={owners}
          projects={projects}
          lockedOwnerId={signedIn.owner_id}
          initialAsset={asset}
          submitError={submitError}
          onCancel={onClose}
          onAddOwner={isAdmin(signedIn) ? openAddOwner : null}
          onAddProject={openAddProject}
          onSubmit={async (payload) => {
            try {
              await updateAsset(asset.id, payload);
              showToast(ASSET_SAVED);
              await onSaved();
            } catch (error: unknown) {
              setSubmitError(detailFromUnknown(error, CHECK_CONNECTION));
            }
          }}
        />
      ) : (
        <p className="text-sm text-muted">{submitError || LOADING_LABEL}</p>
      )}
    </Drawer>
  );
}
