import { ROLE_ADMIN, type Account } from "@/shared/types/certwatch";

export function isAdmin(account: Account): boolean {
  return account.role === ROLE_ADMIN;
}
