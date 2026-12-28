"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { isApiError } from "@/shared/api/api-error";
import { UNAUTHORIZED_STATUS } from "@/shared/api/auth-keys";
import {
  clearStoredLogin,
  dropExpiredLogin,
  readLiveToken,
  storeLogin,
} from "@/shared/api/auth-storage";
import { fetchCurrentAccount, login, logout } from "@/shared/api/certwatch-api";
import type { Account } from "@/shared/types/certwatch";

type AuthState = {
  account: Account | null;
  isReady: boolean;
  isSignedIn: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isActive = true;

    function finishAsSignedOut() {
      if (isActive) {
        setAccount(null);
        setIsReady(true);
      }
    }

    async function restoreSession() {
      dropExpiredLogin();
      const token = readLiveToken();
      if (token === "") {
        finishAsSignedOut();
        return;
      }
      try {
        const currentAccount = await fetchCurrentAccount();
        if (isActive) {
          setAccount(currentAccount);
          setIsReady(true);
        }
      } catch (caught: unknown) {
        dropExpiredLogin();
        if (isUnauthorized(caught) || readLiveToken() === "") {
          clearStoredLogin();
        }
        finishAsSignedOut();
      }
    }

    void restoreSession();
    return () => {
      isActive = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await login(email, password);
    storeLogin(result.token, result.expires_at);
    setAccount(result.account);
  }, []);

  const signOut = useCallback(async () => {
    try {
      dropExpiredLogin();
      if (readLiveToken() !== "") {
        await logout();
      }
    } catch (caught: unknown) {
      // A failed logout request must not keep the user signed in on this device.
      if (!isApiError(caught)) {
        throw caught;
      }
    } finally {
      clearStoredLogin();
      setAccount(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      account,
      isReady,
      isSignedIn: account !== null,
      signIn,
      signOut,
    }),
    [account, isReady, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (value === null) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return value;
}

export function signedInAccount(account: Account | null): Account {
  if (account === null) {
    throw new Error("A signed-in account is required.");
  }
  return account;
}

function isUnauthorized(error: unknown): boolean {
  return isApiError(error) && error.status === UNAUTHORIZED_STATUS;
}
