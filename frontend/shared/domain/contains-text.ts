export function containsText(values: readonly string[], needle: string): boolean {
  return values.some((value) => value.toLowerCase().includes(needle));
}
