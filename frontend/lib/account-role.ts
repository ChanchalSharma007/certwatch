import { ROLE_ADMIN, type Account } from "@/types/certwatch";

export function isAdmin(account: Account): boolean {
  return account.role === ROLE_ADMIN;
}
