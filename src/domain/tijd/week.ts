import { Temporal } from "./index";

/** Weeks start on Monday (ISO 8601), like the rest of the app. */
export function weekStart(date: Temporal.PlainDate): Temporal.PlainDate {
  return date.subtract({ days: date.dayOfWeek - 1 });
}

export function weekDays(start: Temporal.PlainDate): Temporal.PlainDate[] {
  return Array.from({ length: 7 }, (_, i) => start.add({ days: i }));
}

/** "Week 47 · 16 – 22 november", or "Week 49 · 30 november – 6 december" across months. */
export function weekLabel(start: Temporal.PlainDate): string {
  const end = start.add({ days: 6 });
  const month = (d: Temporal.PlainDate) => d.toLocaleString("nl-NL", { month: "long" });
  const range =
    start.month === end.month
      ? `${start.day} – ${end.day} ${month(end)}`
      : `${start.day} ${month(start)} – ${end.day} ${month(end)}`;
  return `Week ${start.weekOfYear} · ${range}${start.year !== end.year ? ` ${end.year}` : ""}`;
}
