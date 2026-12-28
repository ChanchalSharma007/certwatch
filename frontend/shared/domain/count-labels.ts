export function overdueBannerText(overdueCount: number): string {
  const projectWord = overdueCount === 1 ? "project has" : "projects have";
  return `${overdueCount} ${projectWord} an item past expiry. Start there.`;
}

export function assetCountLabel(count: number): string {
  return count === 1 ? "1 asset" : `${count} assets`;
}

export function projectCountLabel(count: number): string {
  return count === 1 ? "1 project" : `${count} projects`;
}
