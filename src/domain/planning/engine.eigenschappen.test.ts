import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { nakomelingen } from "./cyclus";
import { berekenVolledig, simuleerWijziging } from "./engine";
import { act, invoer, na } from "./test/hulp";
import type { PlanActiviteit, PlanAfhankelijkheid, Planningswijze } from "./types";

/** Willekeurige DAG: randen alleen van lager naar hoger nummer, dus nooit een cyclus. */
const grafen = fc.integer({ min: 2, max: 25 }).chain((n) =>
  fc.record({
    n: fc.constant(n),
    duren: fc.array(fc.integer({ min: 0, max: 6 }), { minLength: n, maxLength: n }),
    wijzen: fc.array(fc.constantFrom<Planningswijze>("automatisch", "automatisch", "handmatig", "vast"), {
      minLength: n,
      maxLength: n,
    }),
    randen: fc.uniqueArray(
      fc.tuple(fc.nat(n - 1), fc.nat(n - 1)).filter(([a, b]) => a < b),
      { maxLength: n * 2, selector: ([a, b]) => `${a}-${b}` },
    ),
    wachttijden: fc.array(fc.integer({ min: 0, max: 5 }), { minLength: n * 2, maxLength: n * 2 }),
    doel: fc.nat(n - 1),
    vertraging: fc.integer({ min: 1, max: 15 }),
  }),
);

describe("minimale verandering (SCHEDULING_ENGINE §4.5)", () => {
  it("verplaatst nooit iets buiten het impactgebied", () => {
    fc.assert(
      fc.property(grafen, ({ n, duren, wijzen, randen, wachttijden, doel, vertraging }) => {
        const afh: PlanAfhankelijkheid[] = randen.map(([a, b], i) => na(`a${a}`, `a${b}`, wachttijden[i]!));
        const basis: PlanActiviteit[] = Array.from({ length: n }, (_, i) =>
          act(`a${i}`, { duur: duren[i]!, duurEenheid: i % 3 === 0 ? "kalenderdagen" : "werkdagen" }),
        );
        const eerst = berekenVolledig(invoer(basis, afh));
        if ("fout" in eerst) throw new Error("cyclus in DAG");
        const geplaatst = eerst.activiteiten.map((a, i) => ({ ...a, planningswijze: wijzen[i]! }));

        const r = simuleerWijziging(invoer(geplaatst, afh), [
          { soort: "vertraging", activiteitId: `a${doel}`, dagen: vertraging },
        ]);
        if (!r.ok) throw new Error("onverwachte cyclus");

        const impact = nakomelingen([`a${doel}`], afh);
        for (const v of r.verschuivingen) expect(impact.has(v.id)).toBe(true);
        // Vaste activiteiten verschuiven alleen als de gebruiker ze zelf verzet.
        for (const v of r.verschuivingen) {
          const a = geplaatst.find((x) => x.id === v.id)!;
          if (a.planningswijze === "vast") expect(v.id).toBe(`a${doel}`);
          // Alleen vooruit.
          expect(v.dagen).toBeGreaterThanOrEqual(0);
        }
      }),
      { numRuns: 300 },
    );
  });
});

describe("prestaties", () => {
  it("rekent 500 activiteiten en 1.000 afhankelijkheden binnen 50 ms door", () => {
    const n = 500;
    const activiteiten = Array.from({ length: n }, (_, i) => act(`a${i}`, { duur: (i % 5) + 1 }));
    const afh: PlanAfhankelijkheid[] = [];
    for (let i = 1; i < n; i++) {
      afh.push(na(`a${i - 1}`, `a${i}`));
      if (i > 10) afh.push(na(`a${i - 1 - (i % 10)}`, `a${i}`, 2));
    }
    const eerst = berekenVolledig(invoer(activiteiten, afh.slice(0, 1000)));
    if ("fout" in eerst) throw new Error("cyclus");
    const i = invoer(eerst.activiteiten, afh.slice(0, 1000));
    const wijziging = [{ soort: "vertraging", activiteitId: "a0", dagen: 3 }] as const;

    simuleerWijziging(i, wijziging); // opwarmen (JIT, kalendercache)
    const t0 = performance.now();
    const r = simuleerWijziging(i, wijziging);
    const duur = performance.now() - t0;

    expect(r.ok && r.verschuivingen.length).toBeGreaterThan(0);
    expect(duur).toBeLessThan(50);
  });
});
