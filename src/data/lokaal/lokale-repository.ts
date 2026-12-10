import type { Projectdata } from "@/domain/project/types";
import type { ProjectRepository } from "../repository";

const SLEUTEL = "hp-prototype-v1";

/** Fase 1: alles in localStorage van deze browser. */
export const lokaleRepository: ProjectRepository = {
  laad() {
    try {
      const ruw = localStorage.getItem(SLEUTEL);
      if (!ruw) return null;
      const data = JSON.parse(ruw) as Projectdata;
      // Oud of beschadigd formaat: opnieuw beginnen met het voorbeeld.
      return data?.schemaversie === 1 && Array.isArray(data.activiteiten) ? data : null;
    } catch {
      return null;
    }
  },
  bewaar(data) {
    try {
      localStorage.setItem(SLEUTEL, JSON.stringify(data));
    } catch {
      // Opslag vol of uitgeschakeld (privévenster): het prototype werkt dan alleen in het geheugen.
    }
  },
  wis() {
    try {
      localStorage.removeItem(SLEUTEL);
    } catch {
      // zie bewaar()
    }
  },
};
