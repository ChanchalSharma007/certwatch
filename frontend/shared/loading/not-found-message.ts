export function isNotFoundMessage(error: string, prefix: string): boolean {
  return error.startsWith(prefix);
}
