import type { ProjectView } from "../shared/types/certwatch.ts";

const DEFAULT_PROJECT_ID = 1;
const DEFAULT_OWNER_ID = 1;
const DEFAULT_OWNER_NAME = "Cara Payments";

export function sampleProject(overrides: Partial<ProjectView> = {}): ProjectView {
  const id = overrides.id ?? DEFAULT_PROJECT_ID;
  const overdueCount = overrides.overdue_count ?? 0;
  const dueSoonCount = overrides.due_soon_count ?? 0;
  const okCount = overrides.ok_count ?? 0;
  return {
    id,
    name: `project-${id}`,
    owner_id: DEFAULT_OWNER_ID,
    owner_name: DEFAULT_OWNER_NAME,
    asset_count: overdueCount + dueSoonCount + okCount,
    overdue_count: overdueCount,
    due_soon_count: dueSoonCount,
    ok_count: okCount,
    action_status: "OK",
    ...overrides,
  };
}
