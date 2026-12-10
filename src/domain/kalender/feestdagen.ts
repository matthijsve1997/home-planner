import { Temporal } from "../tijd";

/**
 * Dutch holidays, calculated (D-45): no outside source, every year right.
 * "official": the public holidays; "known": days most families mark.
 */
export const HOLIDAY_GROUPS = ["official", "known"] as const;
export type HolidayGroup = (typeof HOLIDAY_GROUPS)[number];

export type Holiday = { date: string; name: string; group: HolidayGroup };

export const HOLIDAY_GROUP_LABELS: Record<HolidayGroup, string> = {
  official: "Officiële feestdagen",
  known: "Bekende dagen",
};

/** Easter Sunday (Gregorian, the anonymous "Meeus/Jones/Butcher" rule). */
export function easterSunday(year: number): Temporal.PlainDate {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return Temporal.PlainDate.from({ year, month, day });
}

/** The n-th Sunday of a month (Moederdag: 2nd of May, Vaderdag: 3rd of June). */
function nthSunday(year: number, month: number, n: number): Temporal.PlainDate {
  const first = Temporal.PlainDate.from({ year, month, day: 1 });
  return first.add({ days: ((7 - first.dayOfWeek) % 7) + (n - 1) * 7 });
}

export function holidaysOfYear(year: number): Holiday[] {
  const easter = easterSunday(year);
  const date = (month: number, day: number) => Temporal.PlainDate.from({ year, month, day });
  const kingsDay = date(4, 27).dayOfWeek === 7 ? date(4, 26) : date(4, 27);
  const official: [Temporal.PlainDate, string][] = [
    [date(1, 1), "Nieuwjaarsdag"],
    [easter.subtract({ days: 2 }), "Goede Vrijdag"],
    [easter, "1e Paasdag"],
    [easter.add({ days: 1 }), "2e Paasdag"],
    [kingsDay, "Koningsdag"],
    [date(5, 5), "Bevrijdingsdag"],
    [easter.add({ days: 39 }), "Hemelvaartsdag"],
    [easter.add({ days: 49 }), "1e Pinksterdag"],
    [easter.add({ days: 50 }), "2e Pinksterdag"],
    [date(12, 25), "1e Kerstdag"],
    [date(12, 26), "2e Kerstdag"],
  ];
  const known: [Temporal.PlainDate, string][] = [
    [date(2, 14), "Valentijnsdag"],
    [nthSunday(year, 5, 2), "Moederdag"],
    [nthSunday(year, 6, 3), "Vaderdag"],
    [date(11, 11), "Sint-Maarten"],
    [date(12, 5), "Sinterklaasavond"],
    [date(12, 31), "Oudejaarsavond"],
  ];
  return [
    ...official.map(([d, name]) => ({ date: d.toString(), name, group: "official" as const })),
    ...known.map(([d, name]) => ({ date: d.toString(), name, group: "known" as const })),
  ].sort((x, y) => x.date.localeCompare(y.date));
}

/** Holidays in [from, to) for the chosen groups. */
export function holidaysBetween(from: string, to: string, groups: readonly HolidayGroup[]): Holiday[] {
  const first = Number(from.slice(0, 4));
  const last = Number(to.slice(0, 4));
  const all: Holiday[] = [];
  for (let year = first; year <= last; year++) all.push(...holidaysOfYear(year));
  return all.filter((h) => groups.includes(h.group) && h.date >= from && h.date < to);
}
