import { describe, expect, it } from "vitest";
import { Temporal } from "./index";
import { weekDays, weekLabel, weekStart } from "./week";

const d = (s: string) => Temporal.PlainDate.from(s);

describe("weeks", () => {
  it("start on Monday", () => {
    expect(weekStart(d("2026-11-11")).toString()).toBe("2026-11-09");
    expect(weekStart(d("2026-11-15")).toString()).toBe("2026-11-09");
    expect(weekStart(d("2026-11-16")).toString()).toBe("2026-11-16");
  });

  it("have seven days", () => {
    expect(weekDays(d("2026-11-16")).map(String)).toEqual([
      "2026-11-16",
      "2026-11-17",
      "2026-11-18",
      "2026-11-19",
      "2026-11-20",
      "2026-11-21",
      "2026-11-22",
    ]);
  });

  it("are named with their ISO number and dates", () => {
    expect(weekLabel(d("2026-11-16"))).toBe("Week 47 · 16 – 22 november");
    expect(weekLabel(d("2026-11-30"))).toBe("Week 49 · 30 november – 6 december");
    // Around new year: ISO week 53 of 2026, ending in 2027.
    expect(weekLabel(d("2026-12-28"))).toBe("Week 53 · 28 december – 3 januari 2027");
  });
});
