"use client";

import { useRef, useState } from "react";
import { accountInitials } from "@/shared/domain/account-initials";
import { ACCOUNT_MENU, SIGN_OUT } from "@/shared/config/shell-messages";
import { useDismiss } from "@/shared/ui/useDismiss";

export function AccountMenu({
  displayName,
  onSignOut,
}: {
  displayName: string;
  onSignOut: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRoot = useRef<HTMLDivElement>(null);

  useDismiss({
    isOpen,
    containers: [menuRoot],
    onDismiss: () => setIsOpen(false),
  });

  function toggleMenu() {
    setIsOpen((open) => !open);
  }

  function signOutFromMenu() {
    setIsOpen(false);
    onSignOut();
  }

  return (
    <div ref={menuRoot} className="relative">
      <button
        type="button"
        aria-label={ACCOUNT_MENU}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={toggleMenu}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white"
      >
        {accountInitials(displayName)}
      </button>
      {isOpen ? (
        <AccountMenuPanel displayName={displayName} onSignOut={signOutFromMenu} />
      ) : null}
    </div>
  );
}

function AccountMenuPanel({
  displayName,
  onSignOut,
}: {
  displayName: string;
  onSignOut: () => void;
}) {
  return (
    <div
      role="menu"
      className="absolute right-0 z-40 mt-2 w-56 rounded-3xl border border-white bg-white/90 p-2 shadow-lg backdrop-blur-xl"
    >
      <p className="px-3 py-2 text-sm font-medium text-ink">{displayName}</p>
      <button
        type="button"
        role="menuitem"
        onClick={onSignOut}
        className="w-full rounded-full px-3 py-2 text-left text-sm text-muted hover:bg-white hover:text-ink"
      >
        {SIGN_OUT}
      </button>
    </div>
  );
}
