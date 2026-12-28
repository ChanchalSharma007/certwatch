"use client";

import type { ReactNode } from "react";
import { CLOSE_LABEL } from "@/components/ui/ui-messages";
import { ModalHeader } from "@/components/ui/ModalHeader";

export function Drawer({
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
    <div className="fixed inset-0 z-40 flex justify-end bg-ink/25">
      <button
        type="button"
        className="h-full flex-1 cursor-default"
        aria-label={CLOSE_LABEL}
        onClick={onClose}
      />
      <aside className="glass-card m-3 flex h-[calc(100%-1.5rem)] w-full flex-col md:max-w-[420px]">
        <ModalHeader
          as="header"
          title={title}
          subtitle={subtitle}
          onClose={onClose}
          className="border-b border-white px-5 py-4"
        />
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </aside>
    </div>
  );
}
