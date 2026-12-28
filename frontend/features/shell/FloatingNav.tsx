"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signedInAccount, useAuth } from "@/shared/providers/AuthProvider";
import { navItemsForAccount } from "@/features/shell/nav-items";
import { isActivePath } from "@/shared/domain/active-path";
import { PRIMARY_NAV_LABEL } from "@/shared/config/shell-messages";

export function FloatingNav() {
  const pathname = usePathname();
  const { account } = useAuth();
  const items = navItemsForAccount(signedInAccount(account));

  if (items.length < 2) {
    return null;
  }

  return (
    <nav
      aria-label={PRIMARY_NAV_LABEL}
      className="fixed bottom-4 left-1/2 z-30 w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2"
    >
      <ul className="glass-card flex w-max max-w-full items-center gap-1 overflow-x-auto px-2 py-2">
        {items.map((item) => {
          const active = isActivePath(pathname, item.href);
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex rounded-full px-3 py-2 text-sm ${
                  active
                    ? "bg-ink font-medium text-white"
                    : "text-muted hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
