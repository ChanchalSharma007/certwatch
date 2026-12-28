"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Toast } from "@/components/ui/Toast";

type ToastState = {
  showToast: (message: string) => void;
};

const ToastContext = createContext<ToastState | null>(null);
const TOAST_MS = 2800;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");
  const hideTimerId = useRef<number | null>(null);

  const showToast = useCallback((nextMessage: string) => {
    if (hideTimerId.current !== null) {
      window.clearTimeout(hideTimerId.current);
    }
    setMessage(nextMessage);
    hideTimerId.current = window.setTimeout(() => {
      setMessage("");
      hideTimerId.current = null;
    }, TOAST_MS);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {message ? <Toast message={message} /> : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastState {
  const value = useContext(ToastContext);
  if (value === null) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return value;
}
