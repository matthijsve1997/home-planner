import type { CSSProperties } from "react";
import type { Fasekleur } from "@/domain/project/types";

/** Zet de fasekleur als CSS-variabelen; gebruik daarna bg-f-soft, text-f-ink, bg-f-solid. */
export function faseStijl(kleur: Fasekleur | undefined): CSSProperties {
  const k = kleur ?? "blauw";
  return {
    "--f-solid": `var(--fase-${k}-solid)`,
    "--f-soft": `var(--fase-${k}-soft)`,
    "--f-ink": `var(--fase-${k}-ink)`,
  } as CSSProperties;
}
