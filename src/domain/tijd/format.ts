import { LOCALE, Temporal } from "./index";

const timeFormatters = new Map<string, Intl.DateTimeFormat>();

function timeFormatter(timeZone: string) {
  let f = timeFormatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat(LOCALE, { hour: "2-digit", minute: "2-digit", timeZone });
    timeFormatters.set(timeZone, f);
  }
  return f;
}

/** "15:30" */
export function formatTime(instant: Temporal.Instant | string, timeZone: string): string {
  const i = typeof instant === "string" ? Temporal.Instant.from(instant) : instant;
  return timeFormatter(timeZone).format(new Date(i.epochMilliseconds));
}

/** "maandag 2 november" (weekday optional, year added when not the current year) */
export function formatDate(
  date: Temporal.PlainDate,
  opts: { weekday?: "long" | "short"; withYear?: boolean } = {},
): string {
  const { weekday = "long", withYear = false } = opts;
  return date.toLocaleString(LOCALE, {
    weekday,
    day: "numeric",
    month: "long",
    ...(withYear ? { year: "numeric" } : {}),
  });
}

/** "november 2026" */
export function formatMonth(date: Temporal.PlainDate): string {
  return date.toLocaleString(LOCALE, { month: "long", year: "numeric" });
}

/** "november" */
export function formatMonthName(date: Temporal.PlainDate): string {
  return date.toLocaleString(LOCALE, { month: "long" });
}

/** "maandag" */
export function formatWeekday(date: Temporal.PlainDate, style: "long" | "short" = "long"): string {
  return date.toLocaleString(LOCALE, { weekday: style });
}

/** "2 november" */
export function formatDayMonth(date: Temporal.PlainDate): string {
  return date.toLocaleString(LOCALE, { day: "numeric", month: "long" });
}
