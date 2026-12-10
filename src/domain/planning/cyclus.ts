import type { Id, PlanAfhankelijkheid } from "./types";

type Rand = Pick<PlanAfhankelijkheid, "voorgangerId" | "opvolgerId">;

function opvolgersPer(afhankelijkheden: readonly Rand[]): Map<Id, Id[]> {
  const kaart = new Map<Id, Id[]>();
  for (const a of afhankelijkheden) {
    const lijst = kaart.get(a.voorgangerId);
    if (lijst) lijst.push(a.opvolgerId);
    else kaart.set(a.voorgangerId, [a.opvolgerId]);
  }
  return kaart;
}

/**
 * Geeft het pad van een cyclus terug (eerste = laatste knoop), of null.
 * Met `nieuw`: zou deze extra afhankelijkheid een cyclus maken? (SCHEDULING_ENGINE §4.6)
 */
export function vindCyclus(afhankelijkheden: readonly Rand[], nieuw?: Rand): Id[] | null {
  if (nieuw) {
    if (nieuw.voorgangerId === nieuw.opvolgerId) return [nieuw.voorgangerId, nieuw.opvolgerId];
    // Een cyclus ontstaat alleen als de voorganger al bereikbaar is vanaf de opvolger.
    const pad = zoekPad(opvolgersPer(afhankelijkheden), nieuw.opvolgerId, nieuw.voorgangerId);
    return pad ? [nieuw.voorgangerId, ...pad] : null;
  }

  const opvolgers = opvolgersPer(afhankelijkheden);
  const kleur = new Map<Id, 1 | 2>(); // 1 = op de stapel, 2 = klaar
  const stapel: Id[] = [];

  // Iteratieve DFS: diepe ketens mogen de call stack niet opblazen.
  for (const begin of opvolgers.keys()) {
    if (kleur.has(begin)) continue;
    const werk: { id: Id; i: number }[] = [{ id: begin, i: 0 }];
    kleur.set(begin, 1);
    stapel.push(begin);
    while (werk.length) {
      const top = werk[werk.length - 1]!;
      const volgende = opvolgers.get(top.id)?.[top.i++];
      if (volgende === undefined) {
        kleur.set(top.id, 2);
        stapel.pop();
        werk.pop();
        continue;
      }
      const k = kleur.get(volgende);
      if (k === 1) return [...stapel.slice(stapel.indexOf(volgende)), volgende];
      if (k === undefined) {
        kleur.set(volgende, 1);
        stapel.push(volgende);
        werk.push({ id: volgende, i: 0 });
      }
    }
  }
  return null;
}

function zoekPad(opvolgers: Map<Id, Id[]>, van: Id, naar: Id): Id[] | null {
  const vorige = new Map<Id, Id | null>([[van, null]]);
  const rij: Id[] = [van];
  for (let i = 0; i < rij.length; i++) {
    const id = rij[i]!;
    if (id === naar) {
      const pad: Id[] = [];
      for (let k: Id | null = id; k !== null; k = vorige.get(k) ?? null) pad.unshift(k);
      return pad;
    }
    for (const o of opvolgers.get(id) ?? []) {
      if (!vorige.has(o)) {
        vorige.set(o, id);
        rij.push(o);
      }
    }
  }
  return null;
}

/** Topologische volgorde (Kahn). Null bij een cyclus. */
export function topologischeVolgorde(ids: readonly Id[], afhankelijkheden: readonly Rand[]): Id[] | null {
  const ingraad = new Map<Id, number>(ids.map((id) => [id, 0]));
  const opvolgers = opvolgersPer(afhankelijkheden);
  for (const a of afhankelijkheden) {
    if (ingraad.has(a.opvolgerId) && ingraad.has(a.voorgangerId)) {
      ingraad.set(a.opvolgerId, ingraad.get(a.opvolgerId)! + 1);
    }
  }
  const rij = ids.filter((id) => ingraad.get(id) === 0);
  for (let i = 0; i < rij.length; i++) {
    for (const o of opvolgers.get(rij[i]!) ?? []) {
      const g = ingraad.get(o);
      if (g === undefined) continue;
      ingraad.set(o, g - 1);
      if (g === 1) rij.push(o);
    }
  }
  return rij.length === ids.length ? rij : null;
}

/** De gegeven activiteiten plus al hun directe en indirecte opvolgers. */
export function nakomelingen(start: Iterable<Id>, afhankelijkheden: readonly Rand[]): Set<Id> {
  const opvolgers = opvolgersPer(afhankelijkheden);
  const gezien = new Set<Id>(start);
  const rij = [...gezien];
  for (let i = 0; i < rij.length; i++) {
    for (const o of opvolgers.get(rij[i]!) ?? []) {
      if (!gezien.has(o)) {
        gezien.add(o);
        rij.push(o);
      }
    }
  }
  return gezien;
}
