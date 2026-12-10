// applied_at is a calendar day ("2026-12-09"), parsed as UTC midnight; formatting in UTC keeps the same day on any server or browser.
const calendarFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function formatCalendarDate(date: string) {
  return calendarFormatter.format(new Date(date));
}
