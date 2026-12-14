/**
 * Shared date filter helpers to enforce:
 * - startDate <= endDate
 * - endDate <= today (no future dates)
 */

export const getTodayDateString = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60 * 1000)
    .toISOString()
    .split("T")[0];
};

export const clampStartDate = (nextStart, currentEnd, maxDate = getTodayDateString()) => {
  if (!nextStart) return "";
  let val = nextStart > maxDate ? maxDate : nextStart;
  if (currentEnd && val > currentEnd) {
    val = currentEnd;
  }
  return val;
};

export const clampEndDate = (nextEnd, currentStart, maxDate = getTodayDateString()) => {
  if (!nextEnd) return "";
  let val = nextEnd > maxDate ? maxDate : nextEnd;
  if (currentStart && val < currentStart) {
    val = currentStart;
  }
  return val;
};
