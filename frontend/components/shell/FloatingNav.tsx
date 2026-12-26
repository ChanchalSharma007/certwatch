"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PILL_NAV_ITEMS, isActivePath } from "@/components/shell/nav-items";
import { PRIMARY_NAV_LABEL } from "@/components/shell/shell-messages";

export function FloatingNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label={PRIMARY_NAV_LABEL}
      className="fixed bottom-4 left-1/2 z-30 w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2"
    >
      <ul className="glass-card flex w-max max-w-full items-center gap-1 overflow-x-auto px-2 py-2">
        {PILL_NAV_ITEMS.map((item) => {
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
