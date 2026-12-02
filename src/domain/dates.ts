const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

/** True when the text is a real calendar date written as YYYY-MM-DD. */
export function isValidDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

/** True when the text is a month written as YYYY-MM. */
export function isValidMonth(value: string): boolean {
  return MONTH_PATTERN.test(value);
}

/** Month (YYYY-MM) that a date (YYYY-MM-DD) belongs to. */
export function monthOf(date: string): string {
  return date.slice(0, 7);
}
