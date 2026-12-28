"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AuthProvider, useAuth } from "@/shared/providers/AuthProvider";
import { FloatingNav } from "@/features/shell/FloatingNav";
import { HealthProvider } from "@/shared/providers/HealthProvider";
import { OverlayHost } from "@/features/shell/OverlayHost";
import { OverlayProvider } from "@/shared/providers/OverlayProvider";
import { ToastProvider } from "@/shared/providers/ToastProvider";
import { TopBar } from "@/features/shell/TopBar";
import { isAdmin } from "@/shared/domain/account-role";
import { ROUTES } from "@/shared/config/routes";
import { redirectFor } from "@/shared/domain/portal-redirect";
import { CHECKING_SESSION } from "@/shared/config/shell-messages";
import { SHELL_MAX_WIDTH_CLASS } from "@/shared/ui/styles";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <HealthProvider>
      <AuthProvider>
        <ToastProvider>
          <OverlayProvider>
            <ShellFrame>{children}</ShellFrame>
          </OverlayProvider>
        </ToastProvider>
      </AuthProvider>
    </HealthProvider>
  );
}

function ShellFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { account, isReady } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  const isRedirecting = redirectFor(account, pathname).kind === "redirect";

  useEffect(() => {
    if (!isReady) {
      return;
    }
    const redirect = redirectFor(account, pathname);
    if (redirect.kind === "redirect") {
      router.replace(redirect.path);
    }
  }, [account, isReady, pathname, router]);

  if (!isReady || isRedirecting) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <p className="text-sm text-muted">{CHECKING_SESSION}</p>
      </div>
    );
  }

  if (pathname === ROUTES.login) {
    return children;
  }

  const isAdminPortal = account !== null && isAdmin(account);
  const mainPadding = isAdminPortal ? "pb-10" : "pb-28";

  return (
    <>
      <div className="flex h-dvh flex-col overflow-hidden">
        <TopBar />
        <main
          className={`mx-auto flex min-h-0 w-full ${SHELL_MAX_WIDTH_CLASS} flex-1 flex-col overflow-y-auto px-4 ${mainPadding} pt-2 md:px-8`}
          key={refreshKey}
        >
          {children}
        </main>
        {isAdminPortal ? null : <FloatingNav />}
      </div>
      <OverlayHost onChanged={() => setRefreshKey((value) => value + 1)} />
    </>
  );
}
