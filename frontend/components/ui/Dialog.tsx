"use client";

import type { ReactNode } from "react";
import { CLOSE_LABEL } from "@/components/ui/ui-messages";
import { ModalHeader } from "@/components/ui/ModalHeader";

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
        <ModalHeader
          title={title}
          subtitle={subtitle}
          onClose={onClose}
          className="mb-4"
        />
        {children}
      </div>
    </div>
  );
}
