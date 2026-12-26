"use client";

import type { ReactNode } from "react";
import { CLOSE_LABEL, CLOSE_MARK } from "@/components/ui/ui-messages";

export function Dialog({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/25 p-4">
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label={CLOSE_LABEL}
        onClick={onClose}
      />
      <div className="glass-card relative z-10 w-full max-w-md p-5">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-ink">{title}</h2>
            <p className="mt-1 text-sm text-muted">{subtitle}</p>
          </div>
          <button
            type="button"
            className="text-xl leading-none text-muted"
            onClick={onClose}
            aria-label={CLOSE_LABEL}
          >
            {CLOSE_MARK}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
