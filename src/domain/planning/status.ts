import type { IsoDatum } from "../kalender/werkkalender";
import type { Id, PlanActiviteit, Planningsinvoer, Planningsuitkomst } from "./types";

export type AfgeleideStatus =
  "niet_gestart" | "kan_starten" | "bezig" | "wacht" | "geblokkeerd" | "afgerond" | "geannuleerd";

const ZELF_GEEN_START: readonly PlanActiviteit["soort"][] = ["levering", "mijlpaal", "wachttijd"];

/** SCHEDULING_ENGINE §4.8: "Kan starten" en "Geblokkeerd" worden afgeleid, niet opgeslagen. */
export function afgeleideStatussen(
  invoer: Pick<Planningsinvoer, "afhankelijkheden" | "peildatum" | "producten" | "keuzes">,
  uitkomst: Pick<Planningsuitkomst, "activiteiten" | "conflicten">,
): Map<Id, AfgeleideStatus> {
  const perId = new Map(uitkomst.activiteiten.map((a) => [a.id, a]));
  const voorgangers = groepeer(invoer.afhankelijkheden, (a) => a.opvolgerId);
  const fout = new Set(uitkomst.conflicten.filter((c) => c.ernst === "fout").map((c) => c.activiteitId));
  const openKeuze = new Set(
    (invoer.keuzes ?? [])
      .filter((k) => k.open && k.nodigVoorActiviteitId)
      .map((k) => k.nodigVoorActiviteitId!),
  );
  const productNietBinnen = new Set(
    (invoer.producten ?? []).filter((p) => !p.binnen).map((p) => p.nodigVoorActiviteitId),
  );

  const uitkomsten = new Map<Id, AfgeleideStatus>();
  for (const a of uitkomst.activiteiten) {
    if (a.status === "afgerond" || a.status === "geannuleerd" || a.status === "bezig") {
      uitkomsten.set(a.id, a.status);
      continue;
    }
    const voorgangersKlaar = (voorgangers.get(a.id) ?? []).every((afh) => {
      const v = perId.get(afh.voorgangerId);
      return !v || v.status === "afgerond" || v.status === "geannuleerd";
    });
    const kanStarten = voorgangersKlaar && !openKeuze.has(a.id) && !productNietBinnen.has(a.id);
    const moetAlBezigZijn = a.geplandeStart !== null && a.geplandeStart <= invoer.peildatum;

    if (fout.has(a.id) || (moetAlBezigZijn && !kanStarten)) uitkomsten.set(a.id, "geblokkeerd");
    // Een levering, mijlpaal of wachttijd "start" je niet zelf.
    else if (kanStarten && a.status === "niet_gestart" && !ZELF_GEEN_START.includes(a.soort)) {
      uitkomsten.set(a.id, "kan_starten");
    } else uitkomsten.set(a.id, a.status);
  }
  return uitkomsten;
}

/**
 * De keten van bepalende voorgangers tot en met `id`, van begin naar eind.
 * Voor de knop "Waarom?" bij de verhuisdatum (MVP_BACKLOG C12).
 */
export function bepalendeKeten(uitkomst: Pick<Planningsuitkomst, "bepalendeVoorganger">, id: Id): Id[] {
  const keten: Id[] = [id];
  const gezien = new Set(keten);
  for (
    let v = uitkomst.bepalendeVoorganger.get(id);
    v && !gezien.has(v);
    v = uitkomst.bepalendeVoorganger.get(v)
  ) {
    keten.unshift(v);
    gezien.add(v);
  }
  return keten;
}

/** De vaste mijlpaal Verhuizing (B-25), als die er is. */
export function verhuismijlpaal(activiteiten: readonly PlanActiviteit[]): PlanActiviteit | undefined {
  return activiteiten.find((a) => a.rol === "verhuizing" && a.status !== "geannuleerd");
}

export function isAchterstallig(a: PlanActiviteit, peildatum: IsoDatum): boolean {
  if (a.status === "afgerond" || a.status === "geannuleerd") return false;
  const eind = a.geplandeEind ?? a.geplandeStart;
  return (
    (eind !== null && eind < peildatum) ||
    (!a.werkelijkeStart && a.geplandeStart !== null && a.geplandeStart < peildatum)
  );
}

function groepeer<T>(lijst: readonly T[], sleutel: (x: T) => Id): Map<Id, T[]> {
  const kaart = new Map<Id, T[]>();
  for (const x of lijst) {
    const k = sleutel(x);
    const groep = kaart.get(k);
    if (groep) groep.push(x);
    else kaart.set(k, [x]);
  }
  return kaart;
}
