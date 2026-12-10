import { describe, expect, it } from "vitest";
import { maakWerkkalender, STANDAARD_KALENDER } from "@/domain/kalender/werkkalender";
import { berekenPlanning } from "@/domain/planning";
import { maakVoorbeeldproject } from "./voorbeeldproject";

describe("voorbeeldproject", () => {
  it.each(["2026-12-10", "2027-03-01", "2027-07-15"])("is consistent rond %s", (vandaag) => {
    const data = maakVoorbeeldproject(vandaag);
    const kalender = maakWerkkalender({ ...STANDAARD_KALENDER, vrijePeriodes: data.project.vrijePeriodes });
    const u = berekenPlanning({
      activiteiten: data.activiteiten,
      afhankelijkheden: data.afhankelijkheden,
      kalender,
      peildatum: vandaag,
      projectstart: data.project.startdatum,
      doelVerhuisdatum: data.project.doelVerhuisdatum,
    });
    if ("fout" in u) throw new Error("cyclus");
    // Een fris voorbeeld heeft geen fouten of achterstand; signalen over keuzes mogen wel.
    expect(u.conflicten.filter((c) => c.code !== "KEUZE_OPEN" && c.code !== "PRODUCT_NIET_BINNEN")).toEqual(
      [],
    );
    expect(data.activiteiten.every((a) => a.geplandeStart && a.geplandeEind)).toBe(true);
  });
});
