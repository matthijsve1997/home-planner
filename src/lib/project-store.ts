"use client";

import { useMemo, useSyncExternalStore } from "react";
import { lokaleRepository } from "@/data/lokaal/lokale-repository";
import { maakVoorbeeldproject } from "@/data/voorbeeld/voorbeeldproject";
import { maakWerkkalender, STANDAARD_KALENDER, type Werkkalender } from "@/domain/kalender/werkkalender";
import {
  afgeleideStatussen,
  berekenPlanning,
  simuleerWijziging,
  type AfgeleideStatus,
  type Cyclusfout,
  type Planningsinvoer,
  type Planningsuitkomst,
  type Simulatieopties,
  type Simulatieresultaat,
  type Wijziging,
} from "@/domain/planning";
import { PRODUCT_BINNEN, type Activiteit, type Projectdata } from "@/domain/project/types";
import { vandaagIso } from "./datum";

/*
 * Kleine client-store voor het prototype. In Fase 2 komt hier TanStack Query
 * met Supabase achter; de schermen gebruiken dan dezelfde hooks.
 */

let data: Projectdata | null = null;
const geschiedenis: Projectdata[] = [];
const luisteraars = new Set<() => void>();

function meld() {
  luisteraars.forEach((l) => l());
}

function laad(): Projectdata {
  if (!data) {
    data = lokaleRepository.laad() ?? maakVoorbeeldproject(vandaagIso());
    lokaleRepository.bewaar(data);
  }
  return data;
}

function zet(nieuw: Projectdata, metGeschiedenis = true) {
  if (metGeschiedenis && data) geschiedenis.push(data);
  data = nieuw;
  lokaleRepository.bewaar(nieuw);
  meld();
}

function abonneer(l: () => void) {
  luisteraars.add(l);
  return () => luisteraars.delete(l);
}

export function useProjectdata(): Projectdata | null {
  return useSyncExternalStore(abonneer, laad, () => null);
}

export type Planningsstand = {
  data: Projectdata;
  vandaag: string;
  kalender: Werkkalender;
  invoer: Planningsinvoer;
  uitkomst: Planningsuitkomst;
  status: Map<string, AfgeleideStatus>;
  perId: Map<string, Activiteit>;
};

export function maakInvoer(d: Projectdata, vandaag: string, kalender: Werkkalender): Planningsinvoer {
  return {
    activiteiten: d.activiteiten,
    afhankelijkheden: d.afhankelijkheden,
    kalender,
    peildatum: vandaag,
    projectstart: d.project.startdatum,
    doelVerhuisdatum: d.project.doelVerhuisdatum,
    producten: d.producten
      .filter((p) => p.nodigVoorActiviteitId)
      .map((p) => ({
        id: p.id,
        naam: p.naam,
        nodigVoorActiviteitId: p.nodigVoorActiviteitId!,
        binnen: PRODUCT_BINNEN.includes(p.status),
      })),
    keuzes: d.keuzes.map((k) => ({
      id: k.id,
      titel: k.titel,
      open: k.status === "open",
      nodigVoorActiviteitId: k.nodigVoorActiviteitId,
      uiterlijkOp: k.uiterlijkOp,
    })),
  };
}

/** Alles wat de schermen nodig hebben, afgeleid uit de opgeslagen data. */
export function usePlanning(): Planningsstand | null {
  const d = useProjectdata();
  return useMemo(() => {
    if (!d) return null;
    const vandaag = vandaagIso();
    const kalender = maakWerkkalender({ ...STANDAARD_KALENDER, vrijePeriodes: d.project.vrijePeriodes });
    const invoer = maakInvoer(d, vandaag, kalender);
    const uitkomst = berekenPlanning(invoer);
    // De opslag weigert cycli al bij het toevoegen; dit is alleen een vangnet.
    if ("fout" in uitkomst) throw new Error("Planning bevat een cyclus");
    return {
      data: d,
      vandaag,
      kalender,
      invoer,
      uitkomst,
      status: afgeleideStatussen(invoer, uitkomst),
      perId: new Map(d.activiteiten.map((a) => [a.id, a])),
    };
  }, [d]);
}

export function simuleer(
  stand: Planningsstand,
  wijzigingen: readonly Wijziging[],
  opties?: Simulatieopties,
): Simulatieresultaat | Cyclusfout {
  return simuleerWijziging(stand.invoer, wijzigingen, opties);
}

/** Schrijft een gesimuleerde wijziging weg (in Fase 2: één transactie op de server). */
export function pasToe(resultaat: Simulatieresultaat) {
  const huidig = laad();
  const gewijzigd = new Set(resultaat.verschuivingen.map((v) => v.id));
  const nieuw = new Map(resultaat.uitkomst.activiteiten.map((a) => [a.id, a as Activiteit]));
  zet({
    ...huidig,
    activiteiten: huidig.activiteiten.map((a) => {
      const n = nieuw.get(a.id)!;
      const anders = gewijzigd.has(a.id) || JSON.stringify(n) !== JSON.stringify(a);
      return anders ? { ...n, versie: a.versie + 1 } : a;
    }),
    afhankelijkheden: resultaat.afhankelijkheden,
  });
}

export function kanOngedaanMaken(): boolean {
  return geschiedenis.length > 0;
}

export function maakOngedaan() {
  const vorige = geschiedenis.pop();
  if (vorige) zet(vorige, false);
}

export function herstelVoorbeeld() {
  geschiedenis.length = 0;
  zet(maakVoorbeeldproject(vandaagIso()), false);
}
