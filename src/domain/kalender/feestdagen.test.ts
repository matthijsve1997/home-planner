import { describe, expect, it } from "vitest";
import { easterSunday, holidaysBetween, holidaysOfYear } from "./feestdagen";

const on = (year: number, name: string) => holidaysOfYear(year).find((h) => h.name === name)?.date;

describe("Dutch holidays", () => {
  it.each([
    [2025, "2025-04-20"],
    [2026, "2026-04-05"],
    [2027, "2027-03-28"],
    [2028, "2028-04-16"],
    [2029, "2029-04-01"],
    [2030, "2030-04-21"],
    [2031, "2031-04-13"],
    [2032, "2032-03-28"],
    [2033, "2033-04-17"],
    [2034, "2034-04-09"],
    [2035, "2035-03-25"],
  ])("Easter %i is on %s", (year, date) => {
    expect(easterSunday(year).toString()).toBe(date);
  });

  it("follows Easter for Good Friday, Ascension and Pentecost", () => {
    expect(on(2026, "Goede Vrijdag")).toBe("2026-04-03");
    expect(on(2026, "2e Paasdag")).toBe("2026-04-06");
    expect(on(2026, "Hemelvaartsdag")).toBe("2026-05-14");
    expect(on(2026, "1e Pinksterdag")).toBe("2026-05-24");
    expect(on(2026, "2e Pinksterdag")).toBe("2026-05-25");
  });

  it("moves Koningsdag to Saturday when 27 April is a Sunday", () => {
    expect(on(2025, "Koningsdag")).toBe("2025-04-26");
    expect(on(2026, "Koningsdag")).toBe("2026-04-27");
    expect(on(2031, "Koningsdag")).toBe("2031-04-26");
  });

  it("finds Moederdag and Vaderdag on their Sundays", () => {
    expect(on(2026, "Moederdag")).toBe("2026-05-10");
    expect(on(2026, "Vaderdag")).toBe("2026-06-21");
    expect(on(2027, "Moederdag")).toBe("2027-05-09");
    expect(on(2027, "Vaderdag")).toBe("2027-06-20");
  });

  it("has eleven official days and six known ones a year", () => {
    const year = holidaysOfYear(2026);
    expect(year.filter((h) => h.group === "official")).toHaveLength(11);
    expect(year.filter((h) => h.group === "known")).toHaveLength(6);
  });

  it("gives the chosen groups in a range, across a new year", () => {
    expect(holidaysBetween("2026-12-01", "2027-01-02", ["official"]).map((h) => h.name)).toEqual([
      "1e Kerstdag",
      "2e Kerstdag",
      "Nieuwjaarsdag",
    ]);
    expect(holidaysBetween("2026-12-01", "2027-01-02", ["known"]).map((h) => h.name)).toEqual([
      "Sinterklaasavond",
      "Oudejaarsavond",
    ]);
    expect(holidaysBetween("2026-12-01", "2027-01-02", [])).toEqual([]);
  });
});
