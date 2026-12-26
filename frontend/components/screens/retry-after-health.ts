export async function retryAfterHealth(
  refreshHealth: () => Promise<void>,
  reload: () => Promise<void>,
): Promise<void> {
  await refreshHealth();
  await reload();
}
