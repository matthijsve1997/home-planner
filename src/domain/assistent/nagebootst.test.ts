import { describe, expect, it } from "vitest";
import { interpreteer, leesVertraging } from "./nagebootst";

const kandidaten = [
  { id: "stucwerk", titel: "Wanden en plafonds stucen", trefwoorden: ["stukadoor", "stuc"] },
  { id: "tegelen", titel: "Badkamer betegelen", trefwoorden: ["tegelzetter", "tegelen"] },
];

describe("nagebootste assistent", () => {
  it("leest Nederlandse aantallen", () => {
    expect(leesVertraging("drie dagen")?.werkdagen).toBe(3);
    expect(leesVertraging("een week")?.werkdagen).toBe(5);
    expect(leesVertraging("2 weken")?.werkdagen).toBe(10);
    expect(leesVertraging("4 werkdagen")?.werkdagen).toBe(4);
  });

  it("maakt een voorstel, geen wijziging", () => {
    const r = interpreteer("De stukadoor loopt drie dagen uit", kandidaten);
    expect(r).toMatchObject({
      soort: "voorstel",
      activiteitId: "stucwerk",
      wijziging: { soort: "vertraging", activiteitId: "stucwerk", dagen: 3, eenheid: "werkdagen" },
    });
  });

  it("herkent een week later bij de tegelzetter", () => {
    const r = interpreteer("De tegelzetter kan pas een week later beginnen", kandidaten);
    expect(r).toMatchObject({ soort: "voorstel", activiteitId: "tegelen", wijziging: { dagen: 5 } });
  });

  it("beantwoordt de vraag naar de verhuisdatum en weigert de rest", () => {
    expect(interpreteer("Wanneer kunnen we verhuizen?", kandidaten).soort).toBe("vraag_verhuisdatum");
    expect(interpreteer("Bestel de tegels", kandidaten).soort).toBe("onbekend");
  });
});
