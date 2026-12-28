"use client";

import { useRouter } from "next/navigation";
import { AccountMenu } from "@/components/shell/AccountMenu";
import { useAuth, signedInAccount } from "@/shared/providers/AuthProvider";
import { LOGIN_PATH } from "@/shared/api/auth-keys";
import { APP_NAME } from "@/shared/config/shell-messages";

export function TopBar() {
  const { account, signOut } = useAuth();
  const signedIn = signedInAccount(account);
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    router.replace(LOGIN_PATH);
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
