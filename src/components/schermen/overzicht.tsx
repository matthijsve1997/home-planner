"use client";

import { ChevronDown, Home, PartyPopper } from "lucide-react";
import { useState } from "react";
import { ActiviteitRij } from "@/components/planning/activiteit-rij";
import { faseStijl } from "@/components/planning/fase-stijl";
import { ErnstIcoon } from "@/components/planning/labels";
import { openActiviteit } from "@/components/planning/paneel-store";
import { PaginaKop } from "@/components/shell/pagina-kop";
import { LoadingScreen, SectionCard } from "@/components/shell/section-card";
import { plusDagen, verschilInDagen } from "@/domain/kalender/werkkalender";
import { bepalendeKeten, verhuismijlpaal } from "@/domain/planning";
import type { Activiteit } from "@/domain/project/types";
import { datumKort, datumLabel, datumLang, maandagVan } from "@/lib/datum";
import { usePlanning, type Planningsstand } from "@/lib/project-store";
import * as t from "@/lib/teksten";

function inWeek(a: Activiteit, maandag: string) {
  const zondag = plusDagen(maandag, 6);
  const start = a.geplandeStart;
  const eind = a.geplandeEind ?? start;
  return start !== null && eind !== null && start <= zondag && eind >= maandag;
}

export function Overzicht() {
  const stand = usePlanning();
  if (!stand) return <LoadingScreen />;
  const { data, vandaag } = stand;
  const maandag = maandagVan(vandaag);
  const open = data.activiteiten.filter((a) => a.status !== "afgerond" && a.status !== "geannuleerd");
  const opStart = (x: Activiteit, y: Activiteit) =>
    (x.geplandeStart ?? "").localeCompare(y.geplandeStart ?? "");

  const dezeWeek = open.filter((a) => inWeek(a, maandag) && a.rol !== "verhuizing").sort(opStart);
  const volgendeWeek = open
    .filter((a) => inWeek(a, plusDagen(maandag, 7)) && !inWeek(a, maandag))
    .sort(opStart);
  const kanStarten = open
    .filter((a) => stand.status.get(a.id) === "kan_starten" && !dezeWeek.includes(a))
    .sort(opStart);
  const aandacht = stand.uitkomst.conflicten
    .filter((c) => c.ernst !== "info")
    .sort((x, y) => (x.ernst === y.ernst ? 0 : x.ernst === "fout" ? -1 : 1));
  const openKeuzes = data.keuzes.filter((k) => k.status === "open");
  const verhuistaken = open
    .filter((a) => a.faseId === "verhuizing" && a.rol !== "verhuizing")
    .sort((x, y) => (x.uiterlijkOp ?? "9").localeCompare(y.uiterlijkOp ?? "9"));

  return (
    <>
      <PaginaKop titel={t.overzicht.titel} ondertitel={datumLang(vandaag)} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Verhuisblok stand={stand} />

        <SectionCard title={`${t.overzicht.aandacht}${aandacht.length ? ` (${aandacht.length})` : ""}`}>
          {aandacht.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t.overzicht.geenAandacht}</p>
          ) : (
            <ul className="flex flex-col">
              {aandacht.slice(0, 6).map((c, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => openActiviteit(c.activiteitId)}
                    className="flex w-full items-start gap-2 py-1.5 text-left text-sm hover:underline"
                  >
                    <ErnstIcoon ernst={c.ernst} />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">
                        {stand.perId.get(c.activiteitId)?.titel}
                      </span>
                      <span className="text-muted-foreground">{t.conflict[c.code]}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <Lijst titel={t.overzicht.dezeWeek} items={dezeWeek} stand={stand} />
        <Lijst titel={t.overzicht.volgendeWeek} items={volgendeWeek} stand={stand} />
        {kanStarten.length > 0 && (
          <Lijst titel={t.overzicht.kanStarten} items={kanStarten.slice(0, 5)} stand={stand} />
        )}

        <SectionCard title={t.overzicht.openKeuzes} href="/keuzes">
          <ul className="flex flex-col gap-1 text-sm">
            {openKeuzes.map((k) => (
              <li key={k.id} className="flex justify-between gap-2">
                <span className="truncate">{k.titel}</span>
                {k.uiterlijkOp && (
                  <span className={k.uiterlijkOp < vandaag ? "text-destructive" : "text-muted-foreground"}>
                    {t.overzicht.uiterlijk(datumKort(k.uiterlijkOp))}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </SectionCard>

        <Lijst
          titel={t.overzicht.verhuistaken}
          items={verhuistaken}
          stand={stand}
          toelichting={(a) => (a.uiterlijkOp ? t.overzicht.uiterlijk(datumKort(a.uiterlijkOp)) : undefined)}
        />

        <SectionCard title="Voortgang per fase" className="md:col-span-2 xl:col-span-3">
          <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {data.fases.map((f) => {
              const alle = data.activiteiten.filter((a) => a.faseId === f.id && a.status !== "geannuleerd");
              const af = alle.filter((a) => a.status === "afgerond").length;
              return (
                <li key={f.id} style={faseStijl(f.kleur)} className="text-sm">
                  <div className="flex justify-between">
                    <span>{f.naam}</span>
                    <span className="text-muted-foreground tabular">
                      {af}/{alle.length}
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-f-soft" role="presentation">
                    <div
                      className="h-full bg-f-solid"
                      style={{ width: `${alle.length ? (af / alle.length) * 100 : 0}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </SectionCard>
      </div>
    </>
  );
}

function Lijst({
  titel,
  items,
  stand,
  toelichting,
}: {
  titel: string;
  items: Activiteit[];
  stand: Planningsstand;
  toelichting?: (a: Activiteit) => string | undefined;
}) {
  return (
    <SectionCard title={`${titel}${items.length ? ` (${items.length})` : ""}`} href="/planning">
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.overzicht.niets}</p>
      ) : (
        <div className="-my-1 divide-y">
          {items.map((a) => (
            <ActiviteitRij key={a.id} a={a} stand={stand} toelichting={toelichting?.(a)} />
          ))}
        </div>
      )}
    </SectionCard>
  );
}

function Verhuisblok({ stand }: { stand: Planningsstand }) {
  const [waarom, zetWaarom] = useState(false);
  const verhuizing = verhuismijlpaal(stand.data.activiteiten);
  if (!verhuizing?.geplandeStart) return null;
  const doel = stand.data.project.doelVerhuisdatum;
  const verschil = doel ? verschilInDagen(doel, verhuizing.geplandeStart) : 0;
  const keten = bepalendeKeten(stand.uitkomst, verhuizing.id).slice(0, -1);
  // Een conflict in de keten betekent dat de datum op een vastgezette afspraak leunt die niet meer klopt.
  const onzeker = stand.uitkomst.conflicten.some(
    (c) =>
      c.ernst !== "info" && c.code !== "ACHTERSTALLIG" && [...keten, verhuizing.id].includes(c.activiteitId),
  );
  const jaar = Number(stand.vandaag.slice(0, 4));

  return (
    <section
      className="rounded-2xl border bg-card p-4 md:col-span-2 xl:col-span-1"
      data-testid="verhuisblok"
      aria-label={t.overzicht.verhuizing}
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--fase-paars-soft)] text-[var(--fase-paars-ink)]">
          <Home className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">{t.overzicht.verwacht}</p>
          <p className="text-2xl font-semibold tracking-tight" data-testid="verhuisdatum">
            {datumLabel(verhuizing.geplandeStart, jaar)}
          </p>
          {doel && (
            <p className="text-sm">
              <span className="text-muted-foreground">
                {t.overzicht.doel} {datumLabel(doel, jaar)} ·{" "}
              </span>
              {verschil > 0 ? (
                <span className="font-medium text-destructive">{t.overzicht.dagenTeLaat(verschil)}</span>
              ) : (
                <span className="font-medium text-success">
                  <PartyPopper className="inline size-3.5" aria-hidden />{" "}
                  {verschil < 0 ? t.overzicht.dagenSpeling(-verschil) : t.overzicht.opSchema}
                </span>
              )}
            </p>
          )}
        </div>
      </div>
      {onzeker && (
        <p
          className="mt-3 rounded-lg bg-warning-soft p-2 text-sm text-warning-ink"
          data-testid="verhuis-onzeker"
        >
          {t.overzicht.onzeker}
        </p>
      )}
      <button
        type="button"
        aria-expanded={waarom}
        onClick={() => zetWaarom(!waarom)}
        className="mt-3 flex items-center gap-1 text-sm font-medium"
      >
        {t.overzicht.waarom}
        <ChevronDown className={`size-4 transition-transform ${waarom ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {waarom && (
        <div className="mt-2">
          <p className="mb-2 text-xs text-muted-foreground">{t.overzicht.ketenUitleg}</p>
          <ol className="relative ml-2 border-l pl-4" data-testid="verhuisketen">
            {keten.map((id) => {
              const a = stand.perId.get(id)!;
              return (
                <li key={id} className="relative py-1">
                  <span
                    className="absolute top-2.5 -left-[1.3rem] size-2 rounded-full bg-foreground/40"
                    aria-hidden
                  />
                  <button
                    type="button"
                    className="text-left text-sm hover:underline"
                    onClick={() => openActiviteit(id)}
                  >
                    {a.titel}
                    <span className="block text-xs text-muted-foreground tabular">
                      {datumLabel(a.geplandeEind ?? a.geplandeStart!, jaar)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </section>
  );
}
