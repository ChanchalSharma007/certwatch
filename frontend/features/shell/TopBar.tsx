"use client";

import { useRouter } from "next/navigation";
import { AccountMenu } from "@/features/shell/AccountMenu";
import { useAuth, signedInAccount } from "@/shared/providers/AuthProvider";
import { ROUTES } from "@/shared/config/routes";
import { APP_NAME } from "@/shared/config/shell-messages";

export function TopBar() {
  const { account, signOut } = useAuth();
  const signedIn = signedInAccount(account);
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    router.replace(ROUTES.login);
  }

  return (
    <header className="flex shrink-0 items-center justify-between px-4 py-5 md:px-8">
      <p className="text-lg font-semibold tracking-tight text-ink">{APP_NAME}</p>
      <AccountMenu
        displayName={signedIn.display_name}
        onSignOut={() => void handleSignOut()}
      />
    </header>
  );
}
