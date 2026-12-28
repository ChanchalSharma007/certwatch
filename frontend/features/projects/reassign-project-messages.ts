export const REASSIGN_PROJECT = "Reassign project";
export const REASSIGN_PROJECT_TITLE = "Reassign project";
export const SEARCH_OWNERS = "Search name or email";
export const CHOOSE_OWNER = "Choose the owner who will take this project.";
export const NO_OTHER_OWNERS = "Add another owner before reassigning this project.";
export const NO_MATCHING_OWNERS = "No owners match that search.";
export const CONTINUE_LABEL = "Continue";
export const HANDOVER_TITLE = "Hand over this project?";
export const PROJECT_REASSIGNED = "Project reassigned";
export const BACK_LABEL = "Back";

export function handoverWarning(projectName: string, ownerName: string): string {
  return (
    `After you confirm, ${projectName} will belong to ${ownerName}. ` +
    `You will no longer see this project, its assets, or its renewals. ` +
    `${ownerName} will take over from here.`
  );
}
