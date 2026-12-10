"use client";

import { CalendarClock, Diamond, Lock, Package } from "lucide-react";
import { openActiviteit } from "@/components/planning/paneel-store";
import { PaginaKop } from "@/components/shell/pagina-kop";
import { LoadingScreen } from "@/components/shell/section-card";
import { plusDagen } from "@/domain/kalender/werkkalender";
import { datumLang } from "@/lib/datum";
import { usePlanning } from "@/lib/project-store";
import * as t from "@/lib/teksten";

const PERIODE_DAGEN = 56;

type Item = {
  sleutel: string;
  tijd: string | null;
  titel: string;
  icoon: "afspraak" | "vast" | "levering" | "mijlpaal";
  activiteitId: string | null;
};

/** Lijstweergave. Het maandraster uit Family Planner volgt in Fase 3. */
export function Agenda() {
  const stand = usePlanning();
  if (!stand) return <LoadingScreen />;
  const { data, vandaag, kalender } = stand;

  const perDag = new Map<string, Item[]>();
  const voegToe = (d: string, item: Item) => perDag.set(d, [...(perDag.get(d) ?? []), item]);

  for (const af of data.afspraken) {
    voegToe(af.start.slice(0, 10), {
      sleutel: af.id,
      tijd: `${af.start.slice(11, 16)}–${af.eind.slice(11, 16)}`,
      titel: af.titel,
      icoon: "afspraak",
      activiteitId: af.activiteitId,
    });
  }
  for (const a of data.activiteiten) {
    if (!a.geplandeStart || a.status === "geannuleerd") continue;
    const icoon =
      a.soort === "levering"
        ? "levering"
        : a.soort === "mijlpaal"
          ? "mijlpaal"
          : a.planningswijze === "vast"
            ? "vast"
            : null;
    if (!icoon) continue;
    voegToe(a.geplandeStart, { sleutel: a.id, tijd: null, titel: a.titel, icoon, activiteitId: a.id });
  }

  const dagen = Array.from({ length: PERIODE_DAGEN }, (_, i) => plusDagen(vandaag, i)).filter(
    (d) => perDag.has(d) || kalender.vrijeDagNaam(d),
  );

  return (
    <>
      <PaginaKop titel={t.agenda.titel} ondertitel={t.agenda.komend} />
      {dagen.length === 0 && <p className="text-muted-foreground">{t.agenda.geen}</p>}
      <ol className="flex flex-col gap-4">
        {dagen.map((d) => {
          const vrij = kalender.vrijeDagNaam(d);
          const items = (perDag.get(d) ?? []).sort((x, y) => (x.tijd ?? "").localeCompare(y.tijd ?? ""));
          return (
            <li key={d}>
              <h2 className="mb-1 text-sm font-semibold first-letter:uppercase">
                {d === vandaag
                  ? `${t.agenda.vandaag} · `
                  : d === plusDagen(vandaag, 1)
                    ? `${t.agenda.morgen} · `
                    : ""}
                {datumLang(d)}
                {vrij && <span className="ml-2 font-normal text-muted-foreground">{vrij}</span>}
              </h2>
              <ul className="divide-y rounded-xl border">
                {items.map((i) => {
                  const Icoon = { afspraak: CalendarClock, vast: Lock, levering: Package, mijlpaal: Diamond }[
                    i.icoon
                  ];
                  return (
                    <li key={i.sleutel}>
                      <button
                        type="button"
                        disabled={!i.activiteitId}
                        onClick={() => i.activiteitId && openActiviteit(i.activiteitId)}
                        className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-muted/60"
                      >
                        <Icoon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                        <span className="w-24 shrink-0 text-sm text-muted-foreground tabular">
                          {i.tijd ?? t.agenda.heleDag}
                        </span>
                        <span className="min-w-0 flex-1 truncate">{i.titel}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
    </>
  );
}
