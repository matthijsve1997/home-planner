import { describe, expect, it } from "vitest";
import { berekenPlanning, berekenVolledig, simuleerWijziging } from "./engine";
import { act, invoer, na } from "./test/hulp";
import type {
  Cyclusfout,
  PlanActiviteit,
  Planningsinvoer,
  Planningsuitkomst,
  Simulatieresultaat,
} from "./types";

function geplaatst(i: Planningsinvoer): Planningsinvoer {
  const u = berekenVolledig(i);
  if ("fout" in u) throw new Error("onverwachte cyclus");
  return { ...i, activiteiten: u.activiteiten };
}

function ok(r: Simulatieresultaat | Cyclusfout): Simulatieresultaat {
  if (!r.ok) throw new Error(`cyclus: ${r.pad.join(" → ")}`);
  return r;
}

function uitkomst(r: Planningsuitkomst | Cyclusfout): Planningsuitkomst {
  if ("fout" in r) throw new Error("cyclus");
  return r;
}

const datums = (as: readonly PlanActiviteit[], id: string) => {
  const a = as.find((x) => x.id === id)!;
  return [a.geplandeStart, a.geplandeEind];
};

/** Het voorbeeld uit de opdracht (SCHEDULING_ENGINE §9). Peildatum ma 04-01-2027. */
function stukadoorProject(aanpassen: Record<string, Partial<PlanActiviteit>> = {}) {
  const basis = [
    act("elektra", { soort: "voorbereiding", duur: 2 }),
    act("stucwerk", { duur: 3 }),
    act("droogtijd", { soort: "wachttijd", duur: 14, duurEenheid: "kalenderdagen" }),
    act("schilderen", { duur: 4 }),
    act("vloer", { duur: 2 }),
    act("verhuizing", { soort: "mijlpaal", duur: 0, duurEenheid: "kalenderdagen", rol: "verhuizing" }),
    act("tuin", { duur: 3 }),
  ];
  const i = geplaatst(
    invoer(basis, [
      na("elektra", "stucwerk"),
      na("stucwerk", "droogtijd"),
      na("droogtijd", "schilderen"),
      na("schilderen", "vloer"),
      na("vloer", "verhuizing"),
    ]),
  );
  return { ...i, activiteiten: i.activiteiten.map((a) => ({ ...a, ...aanpassen[a.id] })) };
}

describe("eerste plaatsing", () => {
  it("rekent werkdagen, kalenderdagen en momenten goed door", () => {
    const { activiteiten: a } = stukadoorProject();
    expect(datums(a, "elektra")).toEqual(["2027-01-04", "2027-01-05"]);
    expect(datums(a, "stucwerk")).toEqual(["2027-01-06", "2027-01-08"]);
    // Drogen gaat door in het weekend: 14 kalenderdagen.
    expect(datums(a, "droogtijd")).toEqual(["2027-01-09", "2027-01-22"]);
    // Zaterdag 23-01 → eerstvolgende werkdag.
    expect(datums(a, "schilderen")).toEqual(["2027-01-25", "2027-01-28"]);
    expect(datums(a, "vloer")).toEqual(["2027-01-29", "2027-02-01"]);
    expect(datums(a, "verhuizing")).toEqual(["2027-02-02", "2027-02-02"]);
    expect(datums(a, "tuin")).toEqual(["2027-01-04", "2027-01-06"]);
  });
});

describe("stukadoorvoorbeeld: stucwerk loopt 3 werkdagen uit", () => {
  it("verschuift precies de keten en laat Tuin bestraten staan", () => {
    const r = ok(
      simuleerWijziging(stukadoorProject(), [{ soort: "vertraging", activiteitId: "stucwerk", dagen: 3 }]),
    );
    expect(r.verschuivingen.map((v) => v.id)).toEqual([
      "stucwerk",
      "droogtijd",
      "schilderen",
      "vloer",
      "verhuizing",
    ]);
    const a = r.uitkomst.activiteiten;
    expect(datums(a, "stucwerk")).toEqual(["2027-01-11", "2027-01-13"]);
    expect(datums(a, "droogtijd")).toEqual(["2027-01-14", "2027-01-27"]);
    expect(datums(a, "schilderen")).toEqual(["2027-01-28", "2027-02-02"]);
    expect(datums(a, "vloer")).toEqual(["2027-02-03", "2027-02-04"]);
    expect(datums(a, "verhuizing")).toEqual(["2027-02-05", "2027-02-05"]);
    expect(datums(a, "tuin")).toEqual(["2027-01-04", "2027-01-06"]);
    expect(datums(a, "elektra")).toEqual(["2027-01-04", "2027-01-05"]);
    expect(r.ongewijzigdAantal).toBe(2);
  });

  it("legt de oorzaakketen en de nieuwe verhuisdatum vast", () => {
    const r = ok(
      simuleerWijziging(stukadoorProject(), [{ soort: "vertraging", activiteitId: "stucwerk", dagen: 3 }]),
    );
    const verhuizing = r.verschuivingen.find((v) => v.id === "verhuizing")!;
    expect(verhuizing.oorzaak).toEqual(["stucwerk", "droogtijd", "schilderen", "vloer", "verhuizing"]);
    expect(verhuizing.dagen).toBe(3);
    expect(r.mijlpalen).toEqual([{ id: "verhuizing", van: "2027-02-02", naar: "2027-02-05" }]);
  });

  it("verplaatst een vaste vloerlegger niet, maar meldt een conflict", () => {
    const i = stukadoorProject({ vloer: { planningswijze: "vast", datumZekerheid: "bevestigd" } });
    const r = ok(simuleerWijziging(i, [{ soort: "vertraging", activiteitId: "stucwerk", dagen: 3 }]));
    expect(r.verschuivingen.map((v) => v.id)).toEqual(["stucwerk", "droogtijd", "schilderen"]);
    expect(datums(r.uitkomst.activiteiten, "vloer")).toEqual(["2027-01-29", "2027-02-01"]);
    expect(r.conflicten.nieuw).toContainEqual({
      code: "VAST_VOOR_VOORGANGER",
      ernst: "fout",
      activiteitId: "vloer",
      gerelateerdId: "schilderen",
      dagen: 5,
    });
  });

  it("verplaatst handmatig alleen met 'ook verplaatsen', en vast nooit", () => {
    const i = stukadoorProject({ schilderen: { planningswijze: "handmatig" } });
    const wijziging = [{ soort: "vertraging", activiteitId: "stucwerk", dagen: 3 }] as const;
    const zonder = ok(simuleerWijziging(i, wijziging));
    expect(datums(zonder.uitkomst.activiteiten, "schilderen")).toEqual(["2027-01-25", "2027-01-28"]);
    expect(zonder.conflicten.nieuw.map((c) => c.code)).toContain("HANDMATIG_VOOR_VOORGANGER");

    const met = ok(simuleerWijziging(i, wijziging, { ookVerplaatsen: ["schilderen"] }));
    expect(datums(met.uitkomst.activiteiten, "schilderen")).toEqual(["2027-01-28", "2027-02-02"]);
    expect(met.conflicten.nieuw).toEqual([]);

    const vast = stukadoorProject({ schilderen: { planningswijze: "vast" } });
    const r = ok(simuleerWijziging(vast, wijziging, { ookVerplaatsen: ["schilderen"] }));
    expect(datums(r.uitkomst.activiteiten, "schilderen")).toEqual(["2027-01-25", "2027-01-28"]);
  });
});

describe("alleen vooruit", () => {
  it("haalt automatisch werk niet vanzelf naar voren, maar meldt 'kan eerder'", () => {
    // Stucwerk is twee dagen eerder klaar dan gepland.
    const i = stukadoorProject({ stucwerk: { status: "bezig", werkelijkeStart: "2027-01-06" } });
    const r = ok(
      simuleerWijziging(i, [{ soort: "afronden", activiteitId: "stucwerk", werkelijkeEind: "2027-01-06" }]),
    );
    expect(datums(r.uitkomst.activiteiten, "droogtijd")).toEqual(["2027-01-09", "2027-01-22"]);
    expect(r.kanEerder).toContainEqual({ id: "droogtijd", dagen: 2 });
    expect(r.verschuivingen.map((v) => v.id)).toEqual(["stucwerk"]);
  });

  it("haalt naar voren als de gebruiker daarvoor kiest", () => {
    const i = stukadoorProject({ stucwerk: { status: "bezig", werkelijkeStart: "2027-01-06" } });
    const r = ok(
      simuleerWijziging(i, [{ soort: "afronden", activiteitId: "stucwerk", werkelijkeEind: "2027-01-06" }], {
        naarVorenHalen: "alle",
      }),
    );
    expect(datums(r.uitkomst.activiteiten, "droogtijd")).toEqual(["2027-01-07", "2027-01-20"]);
    expect(datums(r.uitkomst.activiteiten, "schilderen")).toEqual(["2027-01-21", "2027-01-26"]);
    expect(datums(r.uitkomst.activiteiten, "tuin")).toEqual(["2027-01-04", "2027-01-06"]);
  });
});

describe("wijzigingen", () => {
  it("maakt een automatische activiteit handmatig als iemand zelf een datum kiest", () => {
    const r = ok(
      simuleerWijziging(stukadoorProject(), [{ soort: "datums", activiteitId: "tuin", start: "2027-03-01" }]),
    );
    const tuin = r.uitkomst.activiteiten.find((a) => a.id === "tuin")!;
    expect(tuin.planningswijze).toBe("handmatig");
    expect([tuin.geplandeStart, tuin.geplandeEind]).toEqual(["2027-03-01", "2027-03-03"]);
    expect(r.verschuivingen.map((v) => v.id)).toEqual(["tuin"]);
  });

  it("laat lopend werk uitlopen zonder de start te verzetten", () => {
    const i = stukadoorProject({ stucwerk: { status: "bezig", werkelijkeStart: "2027-01-06" } });
    const r = ok(simuleerWijziging(i, [{ soort: "vertraging", activiteitId: "stucwerk", dagen: 2 }]));
    expect(datums(r.uitkomst.activiteiten, "stucwerk")).toEqual(["2027-01-06", "2027-01-12"]);
    expect(datums(r.uitkomst.activiteiten, "droogtijd")).toEqual(["2027-01-13", "2027-01-26"]);
  });

  it("schuift opvolgers door bij een nieuwe afhankelijkheid", () => {
    const r = ok(
      simuleerWijziging(stukadoorProject(), [
        { soort: "afhankelijkheid_toevoegen", voorgangerId: "vloer", opvolgerId: "tuin" },
      ]),
    );
    expect(datums(r.uitkomst.activiteiten, "tuin")).toEqual(["2027-02-02", "2027-02-04"]);
    expect(r.verschuivingen.map((v) => v.id)).toEqual(["tuin"]);
  });

  it("weigert een afhankelijkheid die een cyclus maakt, met het pad", () => {
    const r = simuleerWijziging(stukadoorProject(), [
      { soort: "afhankelijkheid_toevoegen", voorgangerId: "vloer", opvolgerId: "stucwerk" },
    ]);
    expect(r).toEqual({
      ok: false,
      fout: "CYCLUS",
      pad: ["vloer", "stucwerk", "droogtijd", "schilderen", "vloer"],
    });
  });

  it("meldt 'kan eerder' na het verwijderen van een afhankelijkheid, zonder te verplaatsen", () => {
    const r = ok(
      simuleerWijziging(stukadoorProject(), [
        { soort: "afhankelijkheid_verwijderen", voorgangerId: "vloer", opvolgerId: "verhuizing" },
      ]),
    );
    expect(r.verschuivingen).toEqual([]);
    expect(r.kanEerder.map((k) => k.id)).toEqual(["verhuizing"]);
  });
});

describe("rekenregels", () => {
  it("neemt de laatste van meerdere voorgangers", () => {
    const i = geplaatst(
      invoer([act("a", { duur: 2 }), act("b", { duur: 5 }), act("c")], [na("a", "c"), na("b", "c")]),
    );
    expect(datums(i.activiteiten, "c")).toEqual(["2027-01-11", "2027-01-11"]);
  });

  it("negeert een geannuleerde voorganger", () => {
    const i = geplaatst(invoer([act("a", { duur: 10, status: "geannuleerd" }), act("b")], [na("a", "b")]));
    expect(datums(i.activiteiten, "b")).toEqual(["2027-01-04", "2027-01-04"]);
  });

  it("telt wachttijd in werkdagen vanaf de eerste werkdag na het eind", () => {
    // a eindigt vr 08-01; 1 werkdag wachten = ma 11-01; b start di 12-01.
    const i = geplaatst(
      invoer(
        [
          act("a", { geplandeStart: "2027-01-08", geplandeEind: "2027-01-08", planningswijze: "vast" }),
          act("b"),
        ],
        [na("a", "b", 1, "werkdagen")],
      ),
    );
    expect(datums(i.activiteiten, "b")).toEqual(["2027-01-12", "2027-01-12"]);
  });

  it("slaat feestdagen over: Koningsdag 2027 valt op dinsdag", () => {
    const i = geplaatst(invoer([act("a", { duur: 3 })], [], { projectstart: "2027-04-26" }));
    expect(datums(i.activiteiten, "a")).toEqual(["2027-04-26", "2027-04-29"]);
  });

  it("start na een levering pas de dag erna", () => {
    const i = geplaatst(
      invoer(
        [
          act("levering", {
            soort: "levering",
            duur: 0,
            planningswijze: "vast",
            geplandeStart: "2027-01-12",
            geplandeEind: "2027-01-12",
          }),
          act("plaatsen"),
        ],
        [na("levering", "plaatsen")],
      ),
    );
    expect(datums(i.activiteiten, "plaatsen")).toEqual(["2027-01-13", "2027-01-13"]);
  });

  it("weigert een bestaande cyclus in de data", () => {
    const r = berekenPlanning(invoer([act("a"), act("b")], [na("a", "b"), na("b", "a")]));
    expect(r).toMatchObject({ ok: false, fout: "CYCLUS" });
  });

  it("verandert niets bij alleen berekenen, ook niet als data inconsistent is", () => {
    const i = invoer(
      [
        act("a", { geplandeStart: "2027-01-04", geplandeEind: "2027-01-08", duur: 5 }),
        act("b", { geplandeStart: "2027-01-05", geplandeEind: "2027-01-05" }),
      ],
      [na("a", "b")],
    );
    const u = uitkomst(berekenPlanning(i));
    expect(u.activiteiten).toEqual(i.activiteiten);
    expect(u.vroegst.get("b")).toBe("2027-01-11");
    expect(u.conflicten.map((c) => c.code)).toContain("HANDMATIG_VOOR_VOORGANGER");
  });
});
