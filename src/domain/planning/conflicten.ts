import { plusDagen, verschilInDagen, type IsoDatum } from "../kalender/werkkalender";
import type { Conflict, Id, PlanActiviteit, Planningsinvoer } from "./types";

const KEUZE_VOORUIT_DAGEN = 7;
const PRODUCT_VOORUIT_DAGEN = 14;

/** SCHEDULING_ENGINE §4.7. Signalen veranderen nooit datums. */
export function detecteerConflicten(
  invoer: Pick<Planningsinvoer, "kalender" | "peildatum" | "doelVerhuisdatum" | "producten" | "keuzes">,
  activiteiten: readonly PlanActiviteit[],
  vroegst: ReadonlyMap<Id, IsoDatum | null>,
  bepalendeVoorganger: ReadonlyMap<Id, Id | null>,
): Conflict[] {
  const { kalender, peildatum } = invoer;
  const perId = new Map(activiteiten.map((a) => [a.id, a]));
  const conflicten: Conflict[] = [];

  for (const a of activiteiten) {
    if (a.status === "geannuleerd") continue;
    const start = a.geplandeStart;
    const eind = a.geplandeEind ?? start;
    const gestart = Boolean(a.werkelijkeStart) || a.status === "bezig" || a.status === "afgerond";
    const v = vroegst.get(a.id) ?? null;

    if (!gestart && start && v && start < v) {
      const voorganger = bepalendeVoorganger.get(a.id) ?? undefined;
      const viaLevering = voorganger && perId.get(voorganger)?.soort === "levering";
      conflicten.push({
        code: viaLevering
          ? "LEVERING_TE_LAAT"
          : a.planningswijze === "vast"
            ? "VAST_VOOR_VOORGANGER"
            : "HANDMATIG_VOOR_VOORGANGER",
        ernst: viaLevering || a.planningswijze === "vast" ? "fout" : "waarschuwing",
        activiteitId: a.id,
        gerelateerdId: voorganger,
        dagen: verschilInDagen(start, v),
      });
    }

    if (
      a.planningswijze !== "automatisch" &&
      a.duurEenheid === "werkdagen" &&
      a.duur > 0 &&
      start &&
      !kalender.isWerkdag(start)
    ) {
      conflicten.push({ code: "START_OP_VRIJE_DAG", ernst: "info", activiteitId: a.id });
    }

    if (a.status !== "afgerond" && ((eind && eind < peildatum) || (!gestart && start && start < peildatum))) {
      conflicten.push({ code: "ACHTERSTALLIG", ernst: "waarschuwing", activiteitId: a.id });
    }

    if (a.uiterlijkOp && eind && a.status !== "afgerond" && eind > a.uiterlijkOp) {
      conflicten.push({
        code: "DEADLINE_OVERSCHREDEN",
        ernst: a.planningswijze === "vast" ? "fout" : "waarschuwing",
        activiteitId: a.id,
        dagen: verschilInDagen(a.uiterlijkOp, eind),
      });
    }

    if (a.rol === "verhuizing" && invoer.doelVerhuisdatum && start && start > invoer.doelVerhuisdatum) {
      conflicten.push({
        code: "NA_DOELDATUM",
        ernst: "waarschuwing",
        activiteitId: a.id,
        dagen: verschilInDagen(invoer.doelVerhuisdatum, start),
      });
    }
  }

  conflicten.push(...dubbeleUitvoerders(activiteiten));

  for (const p of invoer.producten ?? []) {
    const a = perId.get(p.nodigVoorActiviteitId);
    if (p.binnen || !a?.geplandeStart || a.werkelijkeStart || a.status === "geannuleerd") continue;
    if (a.geplandeStart <= plusDagen(peildatum, PRODUCT_VOORUIT_DAGEN)) {
      conflicten.push({
        code: "PRODUCT_NIET_BINNEN",
        ernst: "waarschuwing",
        activiteitId: a.id,
        gerelateerdId: p.id,
      });
    }
  }

  for (const k of invoer.keuzes ?? []) {
    if (!k.open || !k.nodigVoorActiviteitId) continue;
    const a = perId.get(k.nodigVoorActiviteitId);
    if (!a || a.werkelijkeStart || a.status === "geannuleerd") continue;
    const startBinnenkort = a.geplandeStart && a.geplandeStart <= plusDagen(peildatum, KEUZE_VOORUIT_DAGEN);
    const teLaat = k.uiterlijkOp && k.uiterlijkOp < peildatum;
    if (startBinnenkort || teLaat) {
      conflicten.push({ code: "KEUZE_OPEN", ernst: "waarschuwing", activiteitId: a.id, gerelateerdId: k.id });
    }
  }

  return conflicten;
}

/** Zelfde uitvoerder op overlappende vaste afspraken; gemeld bij de latere van de twee. */
function dubbeleUitvoerders(activiteiten: readonly PlanActiviteit[]): Conflict[] {
  const perUitvoerder = new Map<Id, PlanActiviteit[]>();
  for (const a of activiteiten) {
    if (!a.uitvoerderId || a.planningswijze !== "vast" || !a.geplandeStart || a.status === "geannuleerd") {
      continue;
    }
    const lijst = perUitvoerder.get(a.uitvoerderId) ?? [];
    lijst.push(a);
    perUitvoerder.set(a.uitvoerderId, lijst);
  }
  const conflicten: Conflict[] = [];
  for (const lijst of perUitvoerder.values()) {
    lijst.sort((x, y) => (x.geplandeStart! < y.geplandeStart! ? -1 : 1));
    for (let i = 1; i < lijst.length; i++) {
      for (let j = 0; j < i; j++) {
        const eerder = lijst[j]!;
        if ((eerder.geplandeEind ?? eerder.geplandeStart!) >= lijst[i]!.geplandeStart!) {
          conflicten.push({
            code: "UITVOERDER_DUBBEL",
            ernst: "info",
            activiteitId: lijst[i]!.id,
            gerelateerdId: eerder.id,
          });
        }
      }
    }
  }
  return conflicten;
}

export function conflictSleutel(c: Conflict): string {
  return `${c.code}|${c.activiteitId}|${c.gerelateerdId ?? ""}`;
}
