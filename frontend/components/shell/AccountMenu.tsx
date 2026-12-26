"use client";

import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";
import { accountInitials } from "@/lib/account-initials";
import { ACCOUNT_MENU, SIGN_OUT } from "@/components/shell/shell-messages";

const ESCAPE_KEY = "Escape";
const FOCUS_CLASS =
  "focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-ink";

export function AccountMenu({
  displayName,
  onSignOut,
}: {
  displayName: string;
  onSignOut: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRoot = useRef<HTMLDivElement>(null);

  useCloseMenuWhenOpen(isOpen, menuRoot, setIsOpen);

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
        className={`inline-flex h-10 w-10 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white ${FOCUS_CLASS}`}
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
        className={`w-full rounded-full px-3 py-2 text-left text-sm text-muted hover:bg-white hover:text-ink ${FOCUS_CLASS}`}
      >
        {SIGN_OUT}
      </button>
    </div>
  );
}

function useCloseMenuWhenOpen(
  isOpen: boolean,
  menuRoot: RefObject<HTMLDivElement | null>,
  setIsOpen: Dispatch<SetStateAction<boolean>>,
) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function closeOnOutsidePointer(event: MouseEvent) {
      const root = menuRoot.current;
      if (root !== null && isOutsideMenu(root, event.target)) {
        setIsOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === ESCAPE_KEY) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen, menuRoot, setIsOpen]);
}

function isOutsideMenu(root: HTMLDivElement, target: EventTarget | null): boolean {
  if (!(target instanceof Node)) {
    return true;
  }
  return !root.contains(target);
}
