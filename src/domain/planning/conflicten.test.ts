import { describe, expect, it } from "vitest";
import { berekenPlanning } from "./engine";
import { afgeleideStatussen, bepalendeKeten } from "./status";
import { act, invoer, na } from "./test/hulp";
import type { Planningsinvoer, Planningsuitkomst } from "./types";

function bereken(i: Planningsinvoer): Planningsuitkomst {
  const u = berekenPlanning(i);
  if ("fout" in u) throw new Error("cyclus");
  return u;
}

const codes = (u: Planningsuitkomst, id: string) =>
  u.conflicten.filter((c) => c.activiteitId === id).map((c) => c.code);

const vast = (start: string, eind = start) =>
  ({ planningswijze: "vast", geplandeStart: start, geplandeEind: eind }) as const;

describe("conflicten en signalen", () => {
  it("meldt achterstallig werk ten opzichte van de peildatum", () => {
    const u = bereken(
      invoer(
        [
          act("te-laat", { geplandeStart: "2026-12-28", geplandeEind: "2026-12-30" }),
          act("lopend", {
            status: "bezig",
            werkelijkeStart: "2027-01-01",
            geplandeStart: "2027-01-01",
            geplandeEind: "2027-01-06",
          }),
          act("klaar", {
            status: "afgerond",
            geplandeStart: "2026-12-01",
            geplandeEind: "2026-12-02",
            werkelijkeEind: "2026-12-02",
          }),
        ],
        [],
        { projectstart: null },
      ),
    );
    expect(codes(u, "te-laat")).toEqual(["ACHTERSTALLIG"]);
    expect(codes(u, "lopend")).toEqual([]);
    expect(codes(u, "klaar")).toEqual([]);
  });

  it("meldt deadline, doeldatum en start op een vrije dag", () => {
    const u = bereken(
      invoer(
        [
          act("bestellen", {
            geplandeStart: "2027-01-11",
            geplandeEind: "2027-01-15",
            uiterlijkOp: "2027-01-13",
          }),
          act("verhuizing", { soort: "mijlpaal", duur: 0, rol: "verhuizing", ...vast("2027-03-01") }),
          act("zaterdag", { duur: 1, ...vast("2027-01-09") }),
        ],
        [],
        { doelVerhuisdatum: "2027-02-15" },
      ),
    );
    expect(u.conflicten).toContainEqual({
      code: "DEADLINE_OVERSCHREDEN",
      ernst: "waarschuwing",
      activiteitId: "bestellen",
      dagen: 2,
    });
    expect(u.conflicten).toContainEqual({
      code: "NA_DOELDATUM",
      ernst: "waarschuwing",
      activiteitId: "verhuizing",
      dagen: 14,
    });
    expect(codes(u, "zaterdag")).toEqual(["START_OP_VRIJE_DAG"]);
  });

  it("meldt een levering die te laat is voor vast werk", () => {
    const u = bereken(
      invoer(
        [
          act("keuken", { soort: "levering", duur: 0, ...vast("2027-01-20") }),
          act("plaatsen", vast("2027-01-18")),
        ],
        [na("keuken", "plaatsen")],
      ),
    );
    expect(u.conflicten).toContainEqual({
      code: "LEVERING_TE_LAAT",
      ernst: "fout",
      activiteitId: "plaatsen",
      gerelateerdId: "keuken",
      dagen: 3,
    });
  });

  it("meldt dezelfde uitvoerder op overlappende vaste afspraken", () => {
    const u = bereken(
      invoer(
        [
          act("badkamer", { duur: 3, uitvoerderId: "loodgieter", ...vast("2027-01-11", "2027-01-13") }),
          act("keuken", { uitvoerderId: "loodgieter", ...vast("2027-01-13") }),
          act("wc", { uitvoerderId: "loodgieter", ...vast("2027-01-14") }),
        ],
        [],
      ),
    );
    expect(u.conflicten.filter((c) => c.code === "UITVOERDER_DUBBEL")).toEqual([
      { code: "UITVOERDER_DUBBEL", ernst: "info", activiteitId: "keuken", gerelateerdId: "badkamer" },
    ]);
  });

  it("meldt open keuzes en producten die nog niet binnen zijn, zonder datums te wijzigen", () => {
    const i = invoer([act("tegelen", { geplandeStart: "2027-01-08", geplandeEind: "2027-01-08" })], [], {
      keuzes: [{ id: "tegelkeuze", titel: "Tegels badkamer", open: true, nodigVoorActiviteitId: "tegelen" }],
      producten: [{ id: "tegels", naam: "Wandtegels", nodigVoorActiviteitId: "tegelen", binnen: false }],
    });
    const u = bereken(i);
    expect(codes(u, "tegelen").sort()).toEqual(["KEUZE_OPEN", "PRODUCT_NIET_BINNEN"]);
    expect(u.activiteiten).toEqual(i.activiteiten);
  });
});

describe("afgeleide status", () => {
  it("leidt 'kan starten' en 'geblokkeerd' af", () => {
    const i = invoer(
      [
        act("klaar", {
          status: "afgerond",
          geplandeStart: "2027-01-01",
          geplandeEind: "2027-01-01",
          werkelijkeEind: "2027-01-01",
        }),
        act("vrij", { geplandeStart: "2027-01-11", geplandeEind: "2027-01-11" }),
        act("wacht-op-vrij", { geplandeStart: "2027-01-12", geplandeEind: "2027-01-12" }),
        act("vast-te-vroeg", { ...vast("2027-01-04"), datumZekerheid: "bevestigd" }),
        act("loopt", {
          status: "bezig",
          werkelijkeStart: "2027-01-04",
          geplandeStart: "2027-01-04",
          geplandeEind: "2027-01-05",
        }),
      ],
      [na("klaar", "vrij"), na("vrij", "wacht-op-vrij"), na("loopt", "vast-te-vroeg")],
    );
    const s = afgeleideStatussen(i, bereken(i));
    expect(Object.fromEntries(s)).toEqual({
      klaar: "afgerond",
      vrij: "kan_starten",
      "wacht-op-vrij": "niet_gestart",
      "vast-te-vroeg": "geblokkeerd",
      loopt: "bezig",
    });
  });

  it("geeft de bepalende keten naar de verhuizing ('Waarom?')", () => {
    const i = invoer(
      [
        act("kort", { geplandeStart: "2027-01-04", geplandeEind: "2027-01-04" }),
        act("lang", { duur: 5, geplandeStart: "2027-01-04", geplandeEind: "2027-01-08" }),
        act("vloer", { geplandeStart: "2027-01-11", geplandeEind: "2027-01-11" }),
        act("verhuizing", {
          soort: "mijlpaal",
          duur: 0,
          rol: "verhuizing",
          geplandeStart: "2027-01-12",
          geplandeEind: "2027-01-12",
        }),
      ],
      [na("kort", "vloer"), na("lang", "vloer"), na("vloer", "verhuizing")],
    );
    expect(bepalendeKeten(bereken(i), "verhuizing")).toEqual(["lang", "vloer", "verhuizing"]);
  });
});
