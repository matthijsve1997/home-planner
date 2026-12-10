import { describe, expect, it } from "vitest";
import {
  STANDAARD_KALENDER,
  aantalWerkdagen,
  maakWerkkalender,
  plusWerkdagen,
  volgendeWerkdagVanaf,
} from "./werkkalender";

const kal = maakWerkkalender();

describe("werkkalender", () => {
  it("kent weekend en officiële feestdagen", () => {
    expect(kal.isWerkdag("2027-01-09")).toBe(false); // zaterdag
    expect(kal.isWerkdag("2027-01-01")).toBe(false); // Nieuwjaarsdag
    expect(kal.vrijeDagNaam("2027-04-27")).toBe("Koningsdag");
    expect(kal.isWerkdag("2027-12-27")).toBe(true);
    expect(kal.isWerkdag("2027-12-24")).toBe(true);
  });

  it("behandelt Goede Vrijdag en Bevrijdingsdag standaard als werkdag", () => {
    expect(kal.isWerkdag("2027-03-26")).toBe(true); // Goede Vrijdag
    expect(kal.isWerkdag("2027-05-05")).toBe(true); // Bevrijdingsdag (woensdag)
    const streng = maakWerkkalender({ ...STANDAARD_KALENDER, feestdagenAlsWerkdag: [] });
    expect(streng.isWerkdag("2027-05-05")).toBe(false);
  });

  it("kent Koningsdag op zaterdag als 26 april als 27 april op zondag valt", () => {
    expect(kal.vrijeDagNaam("2031-04-26")).toBe("Koningsdag");
  });

  it("slaat vrije periodes zoals de bouwvak over", () => {
    const bouwvak = maakWerkkalender({
      ...STANDAARD_KALENDER,
      vrijePeriodes: [{ van: "2027-07-26", tot: "2027-08-13", omschrijving: "Bouwvak" }],
    });
    expect(bouwvak.vrijeDagNaam("2027-08-02")).toBe("Bouwvak");
    expect(volgendeWerkdagVanaf(bouwvak, "2027-07-26")).toBe("2027-08-16");
  });

  it("telt werkdagen over de jaarwisseling heen, vooruit en achteruit", () => {
    // Kerst en Nieuwjaar 2027/2028 vallen in het weekend: do 23-12 + 3 = vr 24, ma 27, di 28.
    expect(plusWerkdagen(kal, "2027-12-23", 3)).toBe("2027-12-28");
    expect(plusWerkdagen(kal, "2027-12-28", -3)).toBe("2027-12-23");
    expect(plusWerkdagen(kal, "2027-12-31", 1)).toBe("2028-01-03");
    expect(aantalWerkdagen(kal, "2027-12-20", "2028-01-07")).toBe(15);
  });
});

describe("dagrekenen zonder Temporal", () => {
  it("komt overeen met Temporal over vier eeuwen, inclusief schrikkeljaren", async () => {
    const { Temporal } = await import("../tijd");
    const { dagnummer, plusDagen, uitDagnummer, weekdag } = await import("./werkkalender");
    let d = Temporal.PlainDate.from("1900-01-01");
    for (let i = 0; i < 146097 + 400; i += 37) {
      const iso = d.toString();
      expect(uitDagnummer(dagnummer(iso))).toBe(iso);
      expect(weekdag(iso)).toBe(d.dayOfWeek);
      expect(plusDagen(iso, 37)).toBe(d.add({ days: 37 }).toString());
      d = d.add({ days: 37 });
    }
    expect(plusDagen("2028-02-28", 1)).toBe("2028-02-29");
    expect(plusDagen("2100-02-28", 1)).toBe("2100-03-01");
  });
});
