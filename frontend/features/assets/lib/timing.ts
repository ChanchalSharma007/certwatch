const SINGLE_DAY = 1;
export const DUE_TODAY = "Due today";
export const ONE_DAY_REMAINING = "1 day remaining";
export const ONE_DAY_OVERDUE = "1 day overdue";
export const DAYS_REMAINING_SUFFIX = "days remaining";
export const DAYS_OVERDUE_SUFFIX = "days overdue";

export function expiryTimingText(daysUntilExpiry: number): string {
  if (daysUntilExpiry < 0) {
    return overdueText(-daysUntilExpiry);
  }
  if (daysUntilExpiry === 0) {
    return DUE_TODAY;
  }
  return remainingText(daysUntilExpiry);
}

function overdueText(daysOverdue: number): string {
  if (daysOverdue === SINGLE_DAY) {
    return ONE_DAY_OVERDUE;
  }
  return `${daysOverdue} ${DAYS_OVERDUE_SUFFIX}`;
}

function remainingText(daysRemaining: number): string {
  if (daysRemaining === SINGLE_DAY) {
    return ONE_DAY_REMAINING;
  }
  return `${daysRemaining} ${DAYS_REMAINING_SUFFIX}`;
}
