"use client";

import { useState } from "react";
import {
  CopyIcon,
  EyeIcon,
  EyeOffIcon,
  PencilIcon,
} from "@/shared/ui/icons/OwnerCardIcons";
import { OwnerIconButton } from "@/features/owners/components/OwnerIconButton";
import { GlassCard } from "@/shared/ui/GlassCard";
import { accountInitials } from "@/shared/domain/account-initials";
import {
  COPY_PASSWORD,
  EDIT_OWNER,
  HIDE_PASSWORD,
  OWNER_PASSWORD_LABEL,
  PASSWORD_UNAVAILABLE,
  SHOW_PASSWORD,
} from "@/features/owners/owners-messages";
import type { Owner } from "@/shared/types/certwatch";

const MASKED_PASSWORD = "••••••••";
const ICON_CLASS = "h-4 w-4";

export function OwnerCard({
  owner,
  onEdit,
  onCopied,
}: {
  owner: Owner;
  onEdit: (owner: Owner) => void;
  onCopied: () => void;
}) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const password = owner.password;
  const canCopy = password !== null && password !== "";

  async function copyPassword() {
    if (password === null || password === "") {
      return;
    }
    await writeClipboard(password);
    onCopied();
  }

  function togglePasswordVisibility() {
    setIsPasswordVisible((visible) => !visible);
  }

  return (
    <GlassCard as="article" className="owner-tile flex flex-col p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-white">
            {accountInitials(owner.name)}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-ink">{owner.name}</h2>
            <p className="truncate text-xs text-muted">{owner.email}</p>
          </div>
        </div>
        <OwnerIconButton label={EDIT_OWNER} onClick={() => onEdit(owner)}>
          <PencilIcon className={ICON_CLASS} />
        </OwnerIconButton>
      </div>
      <div className="mt-2.5 rounded-2xl bg-white/70 px-2.5 py-2">
        <p className="text-[11px] font-medium text-muted">{OWNER_PASSWORD_LABEL}</p>
        <div className="mt-0.5 flex items-center gap-1">
          <p className="min-w-0 flex-1 truncate text-xs font-medium tracking-wide text-ink">
            {passwordLabel(password, isPasswordVisible)}
          </p>
          <OwnerIconButton
            label={isPasswordVisible ? HIDE_PASSWORD : SHOW_PASSWORD}
            disabled={!canCopy}
            onClick={togglePasswordVisibility}
          >
            {isPasswordVisible ? (
              <EyeOffIcon className={ICON_CLASS} />
            ) : (
              <EyeIcon className={ICON_CLASS} />
            )}
          </OwnerIconButton>
          <OwnerIconButton
            label={COPY_PASSWORD}
            disabled={!canCopy}
            onClick={() => void copyPassword()}
          >
            <CopyIcon className={ICON_CLASS} />
          </OwnerIconButton>
        </div>
      </div>
    </GlassCard>
  );
}

async function writeClipboard(password: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(password);
  } catch {
    copyWithFallback(password);
  }
}

function copyWithFallback(password: string): void {
  const field = document.createElement("textarea");
  field.value = password;
  field.setAttribute("readonly", "true");
  field.style.position = "fixed";
  field.style.left = "-9999px";
  document.body.appendChild(field);
  field.select();
  document.execCommand("copy");
  document.body.removeChild(field);
}

function passwordLabel(password: string | null, isVisible: boolean): string {
  if (password === null || password === "") {
    return PASSWORD_UNAVAILABLE;
  }
  if (isVisible) {
    return password;
  }
  return MASKED_PASSWORD;
}
