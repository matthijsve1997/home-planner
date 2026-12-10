import { verschilInDagen, type IsoDatum } from "../kalender/werkkalender";
import { conflictSleutel, detecteerConflicten } from "./conflicten";
import { nakomelingen, topologischeVolgorde, vindCyclus } from "./cyclus";
import {
  duurTussen,
  effectiefEind,
  eindUitStart,
  isBeschermd,
  kandidaatNa,
  laatste,
  normaliseerStart,
  verschuif,
} from "./rekenregels";
import type {
  Cyclusfout,
  Id,
  PlanAfhankelijkheid,
  Planningsinvoer,
  Planningsuitkomst,
  Simulatieopties,
  Simulatieresultaat,
  Verschuiving,
  Wijziging,
} from "./types";

type Impactgebied = ReadonlySet<Id> | "alle";

/**
 * Rekent de planning door in topologische volgorde. Alleen activiteiten in het
 * impactgebied krijgen nieuwe datums (SCHEDULING_ENGINE §4.5); de rest houdt
 * exact de opgeslagen datums, ook als die al inconsistent waren.
 */
function reken(
  invoer: Planningsinvoer,
  impactgebied: Impactgebied,
  opties: Simulatieopties = {},
): Planningsuitkomst | Cyclusfout {
  const { kalender, peildatum } = invoer;
  const ids = invoer.activiteiten.map((a) => a.id);
  const bekend = new Set(ids);
  const afhankelijkheden = invoer.afhankelijkheden.filter(
    (a) => bekend.has(a.voorgangerId) && bekend.has(a.opvolgerId),
  );
  const volgorde = topologischeVolgorde(ids, afhankelijkheden);
  if (!volgorde) return { ok: false, fout: "CYCLUS", pad: vindCyclus(afhankelijkheden) ?? [] };

  const voorgangers = new Map<Id, PlanAfhankelijkheid[]>();
  for (const a of afhankelijkheden) {
    const lijst = voorgangers.get(a.opvolgerId);
    if (lijst) lijst.push(a);
    else voorgangers.set(a.opvolgerId, [a]);
  }

  const huidig = new Map(invoer.activiteiten.map((a) => [a.id, { ...a }]));
  const vroegst = new Map<Id, IsoDatum | null>();
  const bepalend = new Map<Id, Id | null>();
  const kanEerder: { id: Id; dagen: number }[] = [];
  const naarVoren = opties.naarVorenHalen;
  const ookVerplaatsen = new Set(opties.ookVerplaatsen ?? []);

  for (const id of volgorde) {
    const a = huidig.get(id)!;

    let v: IsoDatum | null = null;
    let door: Id | null = null;
    for (const afh of voorgangers.get(id) ?? []) {
      const voorganger = huidig.get(afh.voorgangerId)!;
      if (voorganger.status === "geannuleerd") continue;
      const eind = effectiefEind(voorganger);
      if (!eind) continue;
      const kandidaat = kandidaatNa(kalender, eind, afh, a.duurEenheid);
      if (!v || kandidaat > v) {
        v = kandidaat;
        door = voorganger.id;
      }
    }
    for (const grens of [a.nietEerderDan, invoer.projectstart]) {
      if (!grens) continue;
      const g = normaliseerStart(kalender, grens, a.duurEenheid);
      if (!v || g > v) {
        v = g;
        door = null;
      }
    }
    vroegst.set(id, v);
    bepalend.set(id, door);

    const inGebied = impactgebied === "alle" || impactgebied.has(id);
    if (!inGebied || a.status === "geannuleerd") continue;

    if (a.werkelijkeStart) {
      a.geplandeStart = a.werkelijkeStart;
      if (a.status === "afgerond") {
        a.geplandeEind = a.werkelijkeEind ?? a.geplandeEind;
      } else {
        const eind = a.geplandeEind ?? eindUitStart(kalender, a.geplandeStart, a.duur, a.duurEenheid);
        a.geplandeEind = opties.achterstandBijwerken ? laatste(eind, peildatum) : eind;
      }
      continue;
    }

    const mag = !isBeschermd(a) || (a.planningswijze !== "vast" && ookVerplaatsen.has(id));
    if (!mag && a.geplandeStart) continue;

    const doel = v ?? a.geplandeStart ?? invoer.projectstart ?? peildatum;
    const halen =
      a.planningswijze === "automatisch" && (naarVoren === "alle" || (naarVoren?.includes(id) ?? false));
    const oud = a.geplandeStart;
    const start = normaliseerStart(kalender, !oud || halen ? doel : laatste(doel, oud), a.duurEenheid);
    if (start !== oud) {
      a.geplandeStart = start;
      a.geplandeEind = eindUitStart(kalender, start, a.duur, a.duurEenheid);
    } else if (!a.geplandeEind) {
      a.geplandeEind = eindUitStart(kalender, start, a.duur, a.duurEenheid);
    }
  }

  const activiteiten = invoer.activiteiten.map((a) => huidig.get(a.id)!);
  for (const a of activiteiten) {
    const v = vroegst.get(a.id);
    if (
      a.planningswijze === "automatisch" &&
      a.datumZekerheid !== "bevestigd" &&
      !a.werkelijkeStart &&
      a.status !== "geannuleerd" &&
      a.geplandeStart &&
      v &&
      v < a.geplandeStart
    ) {
      kanEerder.push({ id: a.id, dagen: verschilInDagen(v, a.geplandeStart) });
    }
  }

  return {
    activiteiten,
    vroegst,
    bepalendeVoorganger: bepalend,
    conflicten: detecteerConflicten(invoer, activiteiten, vroegst, bepalend),
    kanEerder,
  };
}

/** Huidige stand zonder iets te verplaatsen: vroegste starts, conflicten, "kan eerder". */
export function berekenPlanning(invoer: Planningsinvoer): Planningsuitkomst | Cyclusfout {
  return reken(invoer, new Set());
}

/**
 * Plaatst alles opnieuw: automatische activiteiten zonder datum krijgen hun vroegste
 * start. Voor nieuwe projecten, sjablonen en voorbeelddata; niet voor de dagelijkse flow.
 */
export function berekenVolledig(
  invoer: Planningsinvoer,
  opties: Simulatieopties = {},
): Planningsuitkomst | Cyclusfout {
  return reken(invoer, "alle", opties);
}

function pasWijzigingenToe(
  invoer: Planningsinvoer,
  wijzigingen: readonly Wijziging[],
): { invoer: Planningsinvoer; geraakt: Set<Id> } | Cyclusfout {
  const { kalender } = invoer;
  const activiteiten = new Map(invoer.activiteiten.map((a) => [a.id, { ...a }]));
  let afhankelijkheden = [...invoer.afhankelijkheden];
  const geraakt = new Set<Id>();

  for (const w of wijzigingen) {
    if (w.soort === "afhankelijkheid_toevoegen") {
      const pad = vindCyclus(afhankelijkheden, w);
      if (pad) return { ok: false, fout: "CYCLUS", pad };
      afhankelijkheden = afhankelijkheden.filter(
        (a) => !(a.voorgangerId === w.voorgangerId && a.opvolgerId === w.opvolgerId),
      );
      afhankelijkheden.push({
        voorgangerId: w.voorgangerId,
        opvolgerId: w.opvolgerId,
        wachttijd: w.wachttijd ?? 0,
        wachttijdEenheid: w.wachttijdEenheid ?? "kalenderdagen",
      });
      geraakt.add(w.opvolgerId);
      continue;
    }
    if (w.soort === "afhankelijkheid_verwijderen") {
      afhankelijkheden = afhankelijkheden.filter(
        (a) => !(a.voorgangerId === w.voorgangerId && a.opvolgerId === w.opvolgerId),
      );
      geraakt.add(w.opvolgerId);
      continue;
    }

    const a = activiteiten.get(w.activiteitId);
    if (!a) continue;
    geraakt.add(a.id);

    switch (w.soort) {
      case "datums": {
        if (w.duur !== undefined) a.duur = w.duur;
        if (w.start) {
          a.geplandeStart = w.start;
          // Een bewust gekozen datum is geen berekening meer (SCHEDULING_ENGINE §4.4).
          if (a.planningswijze === "automatisch" && !a.werkelijkeStart) a.planningswijze = "handmatig";
        }
        const start = a.werkelijkeStart ?? a.geplandeStart;
        if (w.eind) {
          a.geplandeEind = w.eind;
          if (start && a.duur > 0) a.duur = duurTussen(kalender, start, w.eind, a.duurEenheid);
        } else if (start) {
          a.geplandeEind = eindUitStart(kalender, start, a.duur, a.duurEenheid);
        }
        break;
      }
      case "vertraging": {
        const eenheid = w.eenheid ?? a.duurEenheid;
        if (a.werkelijkeStart) {
          // Lopend werk loopt uit: het eind schuift, de start niet.
          const eind = a.geplandeEind ?? a.werkelijkeStart;
          a.geplandeEind = verschuif(kalender, eind, w.dagen, eenheid);
          if (a.duur > 0) a.duur = duurTussen(kalender, a.werkelijkeStart, a.geplandeEind, a.duurEenheid);
        } else if (a.geplandeStart && !isBeschermd(a)) {
          // Automatisch: de engine schuift door, met de vertraging als ondergrens.
          a.nietEerderDan = verschuif(kalender, a.geplandeStart, w.dagen, eenheid);
        } else if (a.geplandeStart) {
          // Beschermd, maar de gebruiker verzet hem zelf: hele blok verschuift.
          a.geplandeStart = normaliseerStart(
            kalender,
            verschuif(kalender, a.geplandeStart, w.dagen, eenheid),
            a.duurEenheid,
          );
          a.geplandeEind = eindUitStart(kalender, a.geplandeStart, a.duur, a.duurEenheid);
        }
        break;
      }
      case "planningswijze":
        a.planningswijze = w.wijze;
        break;
      case "afronden":
        a.status = "afgerond";
        a.werkelijkeEind = w.werkelijkeEind;
        a.werkelijkeStart ??= a.geplandeStart ?? w.werkelijkeEind;
        break;
    }
  }

  return {
    invoer: {
      ...invoer,
      activiteiten: invoer.activiteiten.map((a) => activiteiten.get(a.id)!),
      afhankelijkheden,
    },
    geraakt,
  };
}

function oorzaakketen(id: Id, bepalend: ReadonlyMap<Id, Id | null>, geraakt: ReadonlySet<Id>): Id[] {
  const keten: Id[] = [id];
  const gezien = new Set<Id>([id]);
  let huidig = id;
  while (!geraakt.has(huidig)) {
    const vorige = bepalend.get(huidig);
    if (!vorige || gezien.has(vorige)) break;
    keten.unshift(vorige);
    gezien.add(vorige);
    huidig = vorige;
  }
  return keten;
}

/**
 * Voorbeeld van een wijziging, zonder iets op te slaan (SCHEDULING_ENGINE §5).
 * De UI toont dit als impactvoorbeeld; de AI gebruikt het voor "wat als …?".
 */
export function simuleerWijziging(
  invoer: Planningsinvoer,
  wijzigingen: readonly Wijziging[],
  opties: Simulatieopties = {},
): Simulatieresultaat | Cyclusfout {
  const voor = berekenPlanning(invoer);
  if ("fout" in voor) return voor;

  const toegepast = pasWijzigingenToe(invoer, wijzigingen);
  if ("ok" in toegepast) return toegepast;

  const geraakt = new Set(toegepast.geraakt);
  for (const id of opties.ookVerplaatsen ?? []) geraakt.add(id);
  if (Array.isArray(opties.naarVorenHalen)) for (const id of opties.naarVorenHalen) geraakt.add(id);

  const impact = nakomelingen(geraakt, toegepast.invoer.afhankelijkheden);
  const na = reken(toegepast.invoer, impact, opties);
  if ("fout" in na) return na;

  const origineel = new Map(invoer.activiteiten.map((a) => [a.id, a]));
  const verschuivingen: Verschuiving[] = [];
  for (const a of na.activiteiten) {
    const o = origineel.get(a.id)!;
    if (o.geplandeStart === a.geplandeStart && o.geplandeEind === a.geplandeEind) continue;
    const dagen =
      o.geplandeStart && a.geplandeStart && o.geplandeStart !== a.geplandeStart
        ? verschilInDagen(o.geplandeStart, a.geplandeStart)
        : o.geplandeEind && a.geplandeEind
          ? verschilInDagen(o.geplandeEind, a.geplandeEind)
          : 0;
    verschuivingen.push({
      id: a.id,
      van: { start: o.geplandeStart, eind: o.geplandeEind },
      naar: { start: a.geplandeStart, eind: a.geplandeEind },
      dagen,
      oorzaak: oorzaakketen(a.id, na.bepalendeVoorganger, geraakt),
    });
  }

  const vorige = new Map(voor.conflicten.map((c) => [conflictSleutel(c), c]));
  const nu = new Map(na.conflicten.map((c) => [conflictSleutel(c), c]));
  const verschoven = new Set(verschuivingen.map((v) => v.id));

  return {
    ok: true,
    uitkomst: na,
    afhankelijkheden: [...toegepast.invoer.afhankelijkheden],
    verschuivingen,
    kanEerder: na.kanEerder.filter((k) => impact.has(k.id)),
    conflicten: {
      nieuw: na.conflicten.filter((c) => !vorige.has(conflictSleutel(c))),
      opgelost: voor.conflicten.filter((c) => !nu.has(conflictSleutel(c))),
      ongewijzigd: na.conflicten.filter((c) => vorige.has(conflictSleutel(c))),
    },
    mijlpalen: na.activiteiten
      .filter((a) => (a.soort === "mijlpaal" || a.rol === "verhuizing") && verschoven.has(a.id))
      .map((a) => ({ id: a.id, van: origineel.get(a.id)!.geplandeStart, naar: a.geplandeStart })),
    ongewijzigdAantal: na.activiteiten.length - verschuivingen.length,
  };
}

export function isCyclusfout(x: unknown): x is Cyclusfout {
  return typeof x === "object" && x !== null && (x as Cyclusfout).fout === "CYCLUS";
}
