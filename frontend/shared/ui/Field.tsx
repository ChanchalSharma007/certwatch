import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export const CONTROL_CLASS =
  "mt-1 w-full rounded-2xl border border-white bg-white/70 px-3 py-2 text-sm text-ink outline-none focus:border-ink";
export const ERROR_CLASS = "border-danger bg-danger-soft";

export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      {children}
      {hint && !error ? <span className="mt-1 block text-xs font-normal text-muted">{hint}</span> : null}
      {error ? <span className="mt-1 block text-xs font-normal text-danger">{error}</span> : null}
    </label>
  );
}

export function TextInput({
  hasError = false,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }) {
  return (
    <input
      className={`${CONTROL_CLASS} ${hasError ? ERROR_CLASS : ""} ${className}`}
      {...props}
    />
  );
}

export function SelectInput({
  hasError = false,
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }) {
  return (
    <select
      className={`${CONTROL_CLASS} ${hasError ? ERROR_CLASS : ""} ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function TextArea({
  hasError = false,
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { hasError?: boolean }) {
  return (
    <textarea
      className={`${CONTROL_CLASS} min-h-20 ${hasError ? ERROR_CLASS : ""} ${className}`}
      {...props}
    />
  );
}
