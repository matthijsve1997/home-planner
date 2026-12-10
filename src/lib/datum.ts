import type { IsoDatum } from "@/domain/kalender/werkkalender";
import { LOCALE, Temporal } from "@/domain/tijd";

const pd = (d: IsoDatum) => Temporal.PlainDate.from(d);

/** "11-01-2027" */
export function datumKort(d: IsoDatum): string {
  const [j, m, dag] = d.split("-");
  return `${dag}-${m}-${j}`;
}

/** "ma 11 jan" (met jaar als dat afwijkt van `peiljaar`). */
export function datumLabel(d: IsoDatum, peiljaar?: number): string {
  const p = pd(d);
  return p.toLocaleString(LOCALE, {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(peiljaar && p.year !== peiljaar ? { year: "numeric" } : {}),
  });
}

/** "maandag 11 januari" */
export function datumLang(d: IsoDatum): string {
  return pd(d).toLocaleString(LOCALE, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function bereikLabel(start: IsoDatum | null, eind: IsoDatum | null, peiljaar?: number): string {
  if (!start) return "—";
  if (!eind || eind === start) return datumLabel(start, peiljaar);
  return `${datumLabel(start, peiljaar)} – ${datumLabel(eind, peiljaar)}`;
}

export function weeknummer(d: IsoDatum): number {
  return pd(d).weekOfYear ?? 0;
}

export function maandagVan(d: IsoDatum): IsoDatum {
  const p = pd(d);
  return p.subtract({ days: p.dayOfWeek - 1 }).toString();
}

export function vandaagIso(): IsoDatum {
  return Temporal.Now.plainDateISO("Europe/Amsterdam").toString();
}
