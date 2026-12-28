import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "dangerSecondary";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
};

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary:
    "bg-ink text-white hover:bg-brand-hover disabled:bg-disabled disabled:text-white",
  secondary:
    "border border-white bg-white/70 text-ink hover:bg-white disabled:text-disabled",
  ghost: "text-muted hover:text-ink disabled:text-disabled",
  danger:
    "bg-danger text-white hover:bg-danger/85 disabled:bg-disabled disabled:text-white",
  dangerSecondary:
    "border border-white bg-white/70 text-danger hover:bg-danger-soft disabled:text-disabled",
};

export function Button({
  variant = "primary",
  className = "",
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex h-10 items-center justify-center rounded-full px-4 text-sm font-medium transition ${VARIANT_CLASS[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
