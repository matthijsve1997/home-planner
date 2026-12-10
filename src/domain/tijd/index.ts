import { Temporal } from "./temporal";

export { Temporal };

export const DEFAULT_TIME_ZONE = "Europe/Amsterdam";
export const LOCALE = "nl-NL";

/** Half-open interval [start, end) on the timeline. */
export type InstantRange = { start: Temporal.Instant; end: Temporal.Instant };

export function startOfDay(date: Temporal.PlainDate, timeZone: string): Temporal.Instant {
  return date.toZonedDateTime({ timeZone }).toInstant();
}

/** The instants covering the given calendar days [from, to) in a time zone. */
export function dayRange(from: Temporal.PlainDate, to: Temporal.PlainDate, timeZone: string): InstantRange {
  return { start: startOfDay(from, timeZone), end: startOfDay(to, timeZone) };
}

export function today(timeZone: string, now: Temporal.Instant = Temporal.Now.instant()) {
  return now.toZonedDateTimeISO(timeZone).toPlainDate();
}

/** Monday of the week containing `date` (weeks start on Monday in NL). */
export function startOfWeek(date: Temporal.PlainDate): Temporal.PlainDate {
  return date.subtract({ days: date.dayOfWeek - 1 });
}

export function startOfMonth(date: Temporal.PlainDate): Temporal.PlainDate {
  return date.with({ day: 1 });
}

export function overlaps(a: InstantRange, b: InstantRange): boolean {
  return Temporal.Instant.compare(a.start, b.end) < 0 && Temporal.Instant.compare(a.end, b.start) > 0;
}
