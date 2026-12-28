"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { EDIT_LABEL, RENEW_LABEL } from "@/features/assets/asset-detail-messages";
import { DeleteAssetDialog } from "@/features/assets/components/DeleteAssetDialog";
import { EditAssetDrawer } from "@/features/assets/components/EditAssetDrawer";
import { RenewDialog } from "@/features/assets/components/RenewDialog";
import { DELETE_LABEL } from "@/features/assets/delete-asset-messages";
import type { DetailData } from "@/features/assets/lib/asset-detail-data";
import { projectAssetsHref } from "@/shared/domain/project-filters";
import { Button } from "@/shared/ui/Button";
import { RenewIcon, TrashIcon } from "@/shared/ui/icons/Icons";

type AssetPanel = "closed" | "edit" | "renew" | "delete";

export function AssetDetailActions({
  detail,
  onReload,
}: {
  detail: DetailData;
  onReload: () => Promise<void>;
}) {
  const { asset, renewals } = detail;
  const router = useRouter();
  const [panel, setPanel] = useState<AssetPanel>("closed");

  function closePanel() {
    setPanel("closed");
  }

  async function closeAndReload() {
    closePanel();
    await onReload();
  }

  function returnToProject() {
    closePanel();
    // Replace this entry so Back does not reopen the deleted asset.
    router.replace(projectAssetsHref(asset.project_id));
  }

  return (
    <>
      <AssetActionButtons onOpen={setPanel} />
      {panel === "edit" ? (
        <EditAssetDrawer asset={asset} onClose={closePanel} onSaved={closeAndReload} />
      ) : null}
      {panel === "renew" ? (
        <RenewDialog asset={asset} onClose={closePanel} onSaved={closeAndReload} />
      ) : null}
      {panel === "delete" ? (
        <DeleteAssetDialog
          asset={asset}
          renewalCount={renewals.length}
          onClose={closePanel}
          onDeleted={returnToProject}
        />
      ) : null}
    </>
  );
}

function AssetActionButtons({ onOpen }: { onOpen: (panel: AssetPanel) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="dangerSecondary" onClick={() => onOpen("delete")}>
        <TrashIcon className="mr-1 h-4 w-4" />
        {DELETE_LABEL}
      </Button>
      <Button variant="secondary" onClick={() => onOpen("edit")}>
        {EDIT_LABEL}
      </Button>
      <Button onClick={() => onOpen("renew")}>
        <RenewIcon className="mr-1 h-4 w-4" />
        {RENEW_LABEL}
      </Button>
    </div>
  );
}
