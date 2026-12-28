"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AuthProvider, useAuth } from "@/shared/providers/AuthProvider";
import { FloatingNav } from "@/components/shell/FloatingNav";
import { HealthProvider } from "@/shared/providers/HealthProvider";
import { OverlayHost } from "@/components/shell/OverlayHost";
import { OverlayProvider } from "@/shared/providers/OverlayProvider";
import { ToastProvider } from "@/shared/providers/ToastProvider";
import { TopBar } from "@/components/shell/TopBar";
import { isAdmin } from "@/shared/domain/account-role";
import { LOGIN_PATH } from "@/shared/api/auth-keys";
import {
  homePathForAccount,
  shouldLeaveAdminPortal,
  shouldLeaveOwnerPortal,
} from "@/shared/domain/portal-home";
import { CHECKING_SESSION, SHELL_MAX_WIDTH_CLASS } from "@/shared/config/shell-messages";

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
  const { account, isReady, isSignedIn } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  const isLoginPath = pathname === LOGIN_PATH;
  const signedIn = account;
  const isRedirecting = needsPortalRedirect(signedIn, pathname, isLoginPath);

  useEffect(() => {
    if (!isReady) {
      return;
    }
    if (!isSignedIn && !isLoginPath) {
      router.replace(LOGIN_PATH);
      return;
    }
    if (signedIn === null) {
      return;
    }
    if (isLoginPath) {
      router.replace(homePathForAccount(signedIn));
      return;
    }
    if (shouldLeaveAdminPortal(signedIn, pathname)) {
      router.replace(homePathForAccount(signedIn));
      return;
    }
    if (shouldLeaveOwnerPortal(signedIn, pathname)) {
      router.replace(homePathForAccount(signedIn));
    }
  }, [isLoginPath, isReady, isSignedIn, pathname, router, signedIn]);

  if (!isReady || (!isSignedIn && !isLoginPath) || isRedirecting) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <p className="text-sm text-muted">{CHECKING_SESSION}</p>
      </div>
    );
  }

  if (isLoginPath) {
    return children;
  }

  const isAdminPortal = signedIn !== null && isAdmin(signedIn);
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

function needsPortalRedirect(
  account: ReturnType<typeof useAuth>["account"],
  pathname: string,
  isLoginPath: boolean,
): boolean {
  if (account === null) {
    return false;
  }
  if (isLoginPath) {
    return true;
  }
  return (
    shouldLeaveAdminPortal(account, pathname) ||
    shouldLeaveOwnerPortal(account, pathname)
  );
}
