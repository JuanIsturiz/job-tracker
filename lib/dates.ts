const MILLISECONDS_IN_A_DAY = 86_400_000;

// applied_at is a calendar day ("2026-12-09"), parsed as UTC midnight; formatting in UTC keeps the same day on any server or browser.
const calendarFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function formatCalendarDate(date: string) {
  return calendarFormatter.format(new Date(date));
}

export function getTodayInTimeZone(timeZone: string): string {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(new Date());
  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;

  if (!year || !month || !day)
    throw new Error(`Could not get today's date in ${timeZone}`);

  return `${year}-${month}-${day}`;
}

export function getDaysBetween(from: string, to: string) {
  return (Date.parse(to) - Date.parse(from)) / MILLISECONDS_IN_A_DAY;
}

export function getWeekStart(date: string): string {
  const weekDay = new Date(date).getUTCDay();
  const daysToGoBack = weekDay === 0 ? 6 : weekDay - 1;
  const monday = Date.parse(date) - daysToGoBack * MILLISECONDS_IN_A_DAY;
  return new Date(monday).toISOString().slice(0, 10);
}
