import type { ReactNode } from "react";

export function OwnerIconButton({
  label,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      className="group relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted hover:bg-white hover:text-ink disabled:text-disabled"
      onClick={onClick}
    >
      {children}
      <span className="pointer-events-none absolute right-0 top-full z-10 mt-1 hidden whitespace-nowrap rounded-full bg-ink px-2 py-1 text-[11px] font-medium text-white group-hover:block group-focus-visible:block">
        {label}
      </span>
    </button>
  );
}
