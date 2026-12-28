const INITIALS_LENGTH = 2;
export const FALLBACK_INITIALS = "OP";

export function accountInitials(displayName: string): string {
  const trimmedName = displayName.trim();
  if (trimmedName === "") {
    return FALLBACK_INITIALS;
  }
  return trimmedName.slice(0, INITIALS_LENGTH).toUpperCase();
}
