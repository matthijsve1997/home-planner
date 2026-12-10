import type { Id, Wijziging } from "../planning/types";

/*
 * Nagebootste assistent voor het prototype (Fase 1). Geen AI: een paar vaste
 * patronen, zodat we de voorstel-en-bevestigflow kunnen testen. In Fase 5 komt
 * hier de echte AI (AI_ARCHITECTURE), met dezelfde vorm van voorstellen.
 */

export type Kandidaat = { id: Id; titel: string; trefwoorden: string[] };

export type Interpretatie =
  | { soort: "voorstel"; uitleg: string; aannames: string[]; activiteitId: Id; wijziging: Wijziging }
  | { soort: "vraag_verhuisdatum" }
  | { soort: "onbekend" };

const GETALLEN: Record<string, number> = {
  een: 1,
  één: 1,
  twee: 2,
  drie: 3,
  vier: 4,
  vijf: 5,
  zes: 6,
  zeven: 7,
  acht: 8,
  negen: 9,
  tien: 10,
};

function getal(woord: string | undefined): number | null {
  if (!woord) return null;
  if (/^\d+$/.test(woord)) return Number(woord);
  return GETALLEN[woord] ?? null;
}

/** "drie dagen" → 3, "een week" → 5, "twee weken" → 10 (werkdagen). */
export function leesVertraging(tekst: string): { werkdagen: number; aanname: string } | null {
  const t = tekst.toLowerCase();
  const m = t.match(
    /(\d+|een|één|twee|drie|vier|vijf|zes|zeven|acht|negen|tien)?\s*(werk)?(dag|dagen|week|weken)\b/,
  );
  if (!m) return null;
  const n = getal(m[1]) ?? 1;
  if (m[3] === "week" || m[3] === "weken")
    return { werkdagen: n * 5, aanname: `${n === 1 ? "een week" : `${n} weken`} = ${n * 5} werkdagen` };
  return { werkdagen: n, aanname: m[2] ? "werkdagen" : "aangenomen: werkdagen, geen kalenderdagen" };
}

export function interpreteer(tekst: string, kandidaten: readonly Kandidaat[]): Interpretatie {
  const t = tekst.toLowerCase();
  if (/verhuiz|verhuisdatum|wanneer kunnen we/.test(t) && !/later|uitloop|loopt/.test(t))
    return { soort: "vraag_verhuisdatum" };

  const doel = kandidaten.find((k) => k.trefwoorden.some((w) => t.includes(w)));
  const vertraging = leesVertraging(t);
  if (!doel || !vertraging || !/later|uit|vertraag|pas/.test(t)) return { soort: "onbekend" };

  return {
    soort: "voorstel",
    uitleg: `${doel.titel} schuift ${vertraging.werkdagen} ${vertraging.werkdagen === 1 ? "werkdag" : "werkdagen"} op.`,
    aannames: [vertraging.aanname],
    activiteitId: doel.id,
    wijziging: {
      soort: "vertraging",
      activiteitId: doel.id,
      dagen: vertraging.werkdagen,
      eenheid: "werkdagen",
    },
  };
}
