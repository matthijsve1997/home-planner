"use client";

import { useState } from "react";
import { ActiviteitRij } from "@/components/planning/activiteit-rij";
import { PaginaKop } from "@/components/shell/pagina-kop";
import { LoadingScreen } from "@/components/shell/section-card";
import { plusDagen } from "@/domain/kalender/werkkalender";
import type { Activiteit } from "@/domain/project/types";
import { datumLabel, maandagVan, weeknummer } from "@/lib/datum";
import { usePlanning } from "@/lib/project-store";
import * as t from "@/lib/teksten";
import { cn } from "@/lib/utils";
import { PlanningTabs } from "./planning-tabs";

type Groepering = "week" | "fase";

export function PlanningLijst() {
  const stand = usePlanning();
  const [groepering, zetGroepering] = useState<Groepering>("week");
  const [fase, zetFase] = useState<string>("alle");
  const [toonAfgerond, zetToonAfgerond] = useState(false);
  if (!stand) return <LoadingScreen />;

  const jaar = Number(stand.vandaag.slice(0, 4));
  const zichtbaar = stand.data.activiteiten
    .filter((a) => fase === "alle" || a.faseId === fase)
    .filter((a) => toonAfgerond || (a.status !== "afgerond" && a.status !== "geannuleerd"))
    .sort(
      (x, y) =>
        (x.geplandeStart ?? "9").localeCompare(y.geplandeStart ?? "9") || x.titel.localeCompare(y.titel),
    );

  const groepen = new Map<string, { titel: string; items: Activiteit[] }>();
  for (const a of zichtbaar) {
    let sleutel: string;
    let titel: string;
    if (groepering === "fase") {
      const f = stand.data.fases.find((x) => x.id === a.faseId);
      sleutel = String(f?.volgorde ?? 99);
      titel = f?.naam ?? t.planning.geenFase;
    } else if (!a.geplandeStart) {
      sleutel = "9999";
      titel = t.planning.zonderDatum;
    } else {
      // Lopend werk staat in de huidige week, niet in de week waarin het begon.
      const peil =
        a.geplandeStart < stand.vandaag && (a.geplandeEind ?? "") >= stand.vandaag
          ? stand.vandaag
          : a.geplandeStart;
      sleutel = maandagVan(peil);
      titel = `${t.planning.week(weeknummer(sleutel))} · ${datumLabel(sleutel, jaar)} – ${datumLabel(plusDagen(sleutel, 6), jaar)}`;
    }
    const g = groepen.get(sleutel) ?? { titel, items: [] };
    g.items.push(a);
    groepen.set(sleutel, g);
  }

  return (
    <>
      <PaginaKop titel={t.planning.titel} acties={<PlanningTabs />} />
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <div className="flex rounded-lg bg-muted p-0.5" role="group" aria-label="Groeperen">
          {(["week", "fase"] as const).map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={groepering === g}
              onClick={() => zetGroepering(g)}
              className={cn(
                "rounded-md px-3 py-1",
                groepering === g ? "bg-background font-medium shadow-sm" : "text-muted-foreground",
              )}
            >
              {g === "week" ? t.planning.perWeek : t.planning.perFase}
            </button>
          ))}
        </div>
        <label className="sr-only" htmlFor="fasefilter">
          Fase
        </label>
        <select
          id="fasefilter"
          value={fase}
          onChange={(e) => zetFase(e.target.value)}
          className="h-8 rounded-lg border bg-background px-2"
        >
          <option value="alle">{t.planning.alleFases}</option>
          {stand.data.fases.map((f) => (
            <option key={f.id} value={f.id}>
              {f.naam}
            </option>
          ))}
        </select>
        <label className="ml-auto flex items-center gap-1.5 text-muted-foreground">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={toonAfgerond}
            onChange={(e) => zetToonAfgerond(e.target.checked)}
          />
          Afgerond tonen
        </label>
      </div>

      <div className="flex flex-col gap-5">
        {[...groepen.entries()]
          .sort(([x], [y]) => x.localeCompare(y))
          .map(([sleutel, g]) => (
            <section key={sleutel}>
              <h2 className="sticky top-0 z-10 -mx-4 bg-background/95 px-4 py-1.5 text-sm font-semibold backdrop-blur lg:-mx-8 lg:px-8">
                {g.titel}
              </h2>
              <div className="divide-y">
                {g.items.map((a) => (
                  <ActiviteitRij key={a.id} a={a} stand={stand} />
                ))}
              </div>
            </section>
          ))}
      </div>
    </>
  );
}
