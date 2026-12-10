"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { faseStijl } from "@/components/planning/fase-stijl";
import { openActiviteit, openImpact } from "@/components/planning/paneel-store";
import { PaginaKop } from "@/components/shell/pagina-kop";
import { LoadingScreen } from "@/components/shell/section-card";
import { plusDagen, verschilInDagen, volgendeWerkdagVanaf } from "@/domain/kalender/werkkalender";
import type { Activiteit } from "@/domain/project/types";
import { bereikLabel, datumKort, datumLabel, maandagVan, weeknummer } from "@/lib/datum";
import { usePlanning, type Planningsstand } from "@/lib/project-store";
import * as t from "@/lib/teksten";
import { cn } from "@/lib/utils";
import { PlanningTabs } from "./planning-tabs";

/*
 * Eigen tijdlijn (SCHEDULING_ENGINE §8.2, terugvaloptie en mobiele weergave).
 * De engine rekent; deze component toont alleen en vertaalt slepen naar een
 * impactvoorbeeld. Niets verschuift zonder bevestiging.
 */

const ZOOM = { dag: 32, week: 14, maand: 5 } as const;
type Zoom = keyof typeof ZOOM;
const RIJ = 36;

type Rij = { soort: "fase"; id: string; naam: string } | { soort: "activiteit"; a: Activiteit };

export function Tijdlijn() {
  const stand = usePlanning();
  const [zoom, zetZoom] = useState<Zoom>("week");
  if (!stand) return <LoadingScreen />;
  return (
    <>
      <PaginaKop titel={t.planning.titel} acties={<PlanningTabs />} />
      <div className="mb-3 flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Zoom</span>
        <div className="flex rounded-lg bg-muted p-0.5" role="group" aria-label="Zoom">
          {(Object.keys(ZOOM) as Zoom[]).map((z) => (
            <button
              key={z}
              type="button"
              aria-pressed={zoom === z}
              onClick={() => zetZoom(z)}
              className={cn(
                "rounded-md px-3 py-1 capitalize",
                zoom === z ? "bg-background font-medium shadow-sm" : "text-muted-foreground",
              )}
            >
              {z}
            </button>
          ))}
        </div>
      </div>
      <p className="mb-2 text-xs text-muted-foreground lg:hidden">{t.planning.tijdlijnMobiel}</p>
      <Raster stand={stand} dagBreedte={ZOOM[zoom]} />
      <p className="mt-2 text-xs text-muted-foreground">
        Sleep een balk om te verzetten, of gebruik de pijltjestoetsen. Je ziet altijd eerst de gevolgen.
      </p>
    </>
  );
}

function Raster({ stand, dagBreedte: w }: { stand: Planningsstand; dagBreedte: number }) {
  const scroller = useRef<HTMLDivElement>(null);
  const { data, vandaag, kalender } = stand;
  const jaar = Number(vandaag.slice(0, 4));

  const metDatum = data.activiteiten.filter((a) => a.geplandeStart && a.status !== "geannuleerd");
  const eerste = metDatum.reduce((m, a) => (a.geplandeStart! < m ? a.geplandeStart! : m), vandaag);
  const laatste = metDatum.reduce(
    (m, a) => ((a.geplandeEind ?? a.geplandeStart!) > m ? (a.geplandeEind ?? a.geplandeStart!) : m),
    vandaag,
  );
  const begin = plusDagen(maandagVan(eerste), -7);
  const einde = plusDagen(
    laatste < (data.project.doelVerhuisdatum ?? "") ? data.project.doelVerhuisdatum! : laatste,
    14,
  );
  const dagen = verschilInDagen(begin, einde) + 1;
  const x = (d: string) => verschilInDagen(begin, d) * w;

  const rijen: Rij[] = [];
  for (const f of [...data.fases].sort((p, q) => p.volgorde - q.volgorde)) {
    const items = metDatum
      .filter((a) => a.faseId === f.id)
      .sort((p, q) => p.geplandeStart!.localeCompare(q.geplandeStart!));
    if (items.length === 0) continue;
    rijen.push({ soort: "fase", id: f.id, naam: f.naam });
    for (const a of items) rijen.push({ soort: "activiteit", a });
  }
  const rijVan = new Map<string, number>();
  rijen.forEach((r, i) => r.soort === "activiteit" && rijVan.set(r.a.id, i));

  // Bij openen naar vandaag scrollen.
  useEffect(() => {
    scroller.current?.scrollTo({ left: Math.max(0, x(vandaag) - 3 * 7 * w) });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- alleen bij eerste weergave en zoomwissel
  }, [w]);

  const vrijeDagen: string[] = [];
  const weken: string[] = [];
  for (let i = 0; i < dagen; i++) {
    const d = plusDagen(begin, i);
    if (!kalender.isWerkdag(d)) vrijeDagen.push(d);
    if (i % 7 === 0) weken.push(d);
  }

  const hoogte = rijen.length * RIJ;
  const breedte = dagen * w;
  const conflictIds = new Set(
    stand.uitkomst.conflicten.filter((c) => c.ernst !== "info").map((c) => c.activiteitId),
  );

  return (
    <div className="flex overflow-hidden rounded-xl border" data-testid="tijdlijn">
      <div className="w-32 shrink-0 border-r bg-background sm:w-56">
        <div className="h-10 border-b" />
        {rijen.map((r) =>
          r.soort === "fase" ? (
            <div
              key={`f-${r.id}`}
              style={{ height: RIJ }}
              className="flex items-end bg-muted/50 px-2 pb-1 text-xs font-semibold"
            >
              {r.naam}
            </div>
          ) : (
            <button
              key={r.a.id}
              type="button"
              onClick={() => openActiviteit(r.a.id)}
              style={{ height: RIJ }}
              className="block w-full truncate px-2 text-left text-sm hover:bg-muted"
            >
              {r.a.titel}
            </button>
          ),
        )}
      </div>

      <div ref={scroller} className="min-w-0 flex-1 overflow-x-auto">
        <div className="relative" style={{ width: breedte }}>
          <div className="sticky top-0 flex h-10 border-b bg-background text-[11px] text-muted-foreground">
            {weken.map((d) => (
              <div
                key={d}
                style={{ width: 7 * w }}
                className="shrink-0 overflow-hidden border-l px-1 leading-tight whitespace-nowrap"
              >
                <div className="font-medium text-foreground">{t.planning.week(weeknummer(d))}</div>
                {w >= 10 && <div>{datumLabel(d, jaar).replace(/^\S+ /, "")}</div>}
              </div>
            ))}
          </div>

          <div className="relative" style={{ height: hoogte }}>
            {vrijeDagen.map((d) => (
              <div
                key={d}
                className="absolute inset-y-0 bg-weekend"
                style={{ left: x(d), width: w }}
                title={kalender.vrijeDagNaam(d) ?? undefined}
              />
            ))}
            {rijen.map((r, i) =>
              r.soort === "fase" ? (
                <div
                  key={i}
                  className="absolute inset-x-0 bg-muted/40"
                  style={{ top: i * RIJ, height: RIJ }}
                />
              ) : null,
            )}
            <div
              className="absolute inset-y-0 w-0.5 bg-now"
              style={{ left: x(vandaag) + w / 2 }}
              title={t.planning.vandaag}
            />
            {data.project.doelVerhuisdatum && (
              <div
                className="absolute inset-y-0 border-l-2 border-dashed border-[var(--fase-paars-solid)]"
                style={{ left: x(data.project.doelVerhuisdatum) + w / 2 }}
                title={`${t.overzicht.doel}: ${datumKort(data.project.doelVerhuisdatum)}`}
              />
            )}

            <svg className="pointer-events-none absolute inset-0" width={breedte} height={hoogte} aria-hidden>
              <defs>
                <marker
                  id="pijl"
                  viewBox="0 0 6 6"
                  refX="5"
                  refY="3"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path d="M0,0 L6,3 L0,6 z" className="fill-muted-foreground" />
                </marker>
              </defs>
              {data.afhankelijkheden.map((afh) => {
                const van = stand.perId.get(afh.voorgangerId);
                const naar = stand.perId.get(afh.opvolgerId);
                const rv = rijVan.get(afh.voorgangerId);
                const rn = rijVan.get(afh.opvolgerId);
                if (!van?.geplandeStart || !naar?.geplandeStart || rv === undefined || rn === undefined)
                  return null;
                const x1 = x(van.geplandeEind ?? van.geplandeStart) + w;
                const y1 = rv * RIJ + RIJ / 2;
                const x2 = x(naar.geplandeStart);
                const y2 = rn * RIJ + RIJ / 2;
                const mid = Math.max(x1 + 4, Math.min(x2 - 4, x1 + 8));
                return (
                  <path
                    key={`${afh.voorgangerId}-${afh.opvolgerId}`}
                    d={`M${x1},${y1} H${mid} V${y2} H${x2}`}
                    className="fill-none stroke-muted-foreground/60"
                    strokeWidth={1}
                    markerEnd="url(#pijl)"
                  />
                );
              })}
            </svg>

            {rijen.map((r, i) =>
              r.soort === "activiteit" ? (
                <Balk
                  key={r.a.id}
                  a={r.a}
                  stand={stand}
                  top={i * RIJ}
                  left={x(r.a.geplandeStart!)}
                  w={w}
                  conflict={conflictIds.has(r.a.id)}
                  jaar={jaar}
                  volgendeWerkdag={(d) => volgendeWerkdagVanaf(kalender, d)}
                />
              ) : null,
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Balk({
  a,
  stand,
  top,
  left,
  w,
  conflict,
  jaar,
  volgendeWerkdag,
}: {
  a: Activiteit;
  stand: Planningsstand;
  top: number;
  left: number;
  w: number;
  conflict: boolean;
  jaar: number;
  volgendeWerkdag: (d: string) => string;
}) {
  const [sleep, zetSleep] = useState<{ startX: number; dx: number } | null>(null);
  const fase = stand.data.fases.find((f) => f.id === a.faseId);
  const dagen = verschilInDagen(a.geplandeStart!, a.geplandeEind ?? a.geplandeStart!) + 1;
  const moment = a.duur === 0;
  const klaar = a.status === "afgerond";
  const verplaatsbaar = !klaar && !a.werkelijkeStart;
  const label = `${a.titel}, ${bereikLabel(a.geplandeStart, a.geplandeEind, jaar)}, ${t.planningswijze[a.planningswijze].toLowerCase()}`;

  function verzet(deltaDagen: number) {
    if (deltaDagen === 0 || !verplaatsbaar) return;
    const doel = plusDagen(a.geplandeStart!, deltaDagen);
    const start = a.duurEenheid === "werkdagen" ? volgendeWerkdag(doel) : doel;
    openImpact({
      titel: `${a.titel}: ${t.detail.nieuweStart.toLowerCase()} ${datumKort(start)}`,
      wijzigingen: [{ soort: "datums", activiteitId: a.id, start }],
    });
  }

  function omlaag(e: ReactPointerEvent<HTMLButtonElement>) {
    if (!verplaatsbaar) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    zetSleep({ startX: e.clientX, dx: 0 });
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      style={{
        ...faseStijl(fase?.kleur),
        top: top + 7,
        left: moment ? left + w / 2 - 9 : left,
        width: moment ? 18 : Math.max(dagen * w - 2, 6),
        height: RIJ - 14,
        transform: sleep ? `translateX(${sleep.dx}px)` : undefined,
        touchAction: "pan-y",
      }}
      className={cn(
        "absolute rounded-md border text-left text-[11px] leading-none outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        moment ? "rotate-45 rounded-sm border-f-solid bg-f-solid" : "border-f-solid bg-f-soft text-f-ink",
        a.soort === "wachttijd" && "border-dashed bg-transparent",
        a.planningswijze === "vast" && "border-2",
        klaar && "opacity-50",
        conflict && "ring-2 ring-destructive",
        sleep && "z-20 shadow-lg",
        verplaatsbaar ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
      )}
      onPointerDown={omlaag}
      onPointerMove={(e) => sleep && zetSleep({ ...sleep, dx: e.clientX - sleep.startX })}
      onPointerUp={() => {
        if (!sleep) return openActiviteit(a.id);
        const delta = Math.round(sleep.dx / w);
        zetSleep(null);
        if (delta === 0) openActiviteit(a.id);
        else verzet(delta);
      }}
      onPointerCancel={() => zetSleep(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") verzet(1);
        else if (e.key === "ArrowLeft") verzet(-1);
        else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openActiviteit(a.id);
        }
      }}
    >
      {!moment && dagen * w > 60 && <span className="block truncate px-1.5">{a.titel}</span>}
    </button>
  );
}
