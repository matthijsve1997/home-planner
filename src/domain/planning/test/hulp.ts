import { maakWerkkalender } from "../../kalender/werkkalender";
import type { PlanActiviteit, PlanAfhankelijkheid, Planningsinvoer } from "../types";

export const kalender = maakWerkkalender();

export function act(id: string, velden: Partial<PlanActiviteit> = {}): PlanActiviteit {
  return {
    id,
    titel: id,
    soort: "werkzaamheden",
    status: "niet_gestart",
    planningswijze: "automatisch",
    datumZekerheid: "voorgesteld",
    duur: 1,
    duurEenheid: "werkdagen",
    geplandeStart: null,
    geplandeEind: null,
    ...velden,
  };
}

export function na(
  voorgangerId: string,
  opvolgerId: string,
  wachttijd = 0,
  wachttijdEenheid: PlanAfhankelijkheid["wachttijdEenheid"] = "kalenderdagen",
): PlanAfhankelijkheid {
  return { voorgangerId, opvolgerId, wachttijd, wachttijdEenheid };
}

export function invoer(
  activiteiten: PlanActiviteit[],
  afhankelijkheden: PlanAfhankelijkheid[],
  extra: Partial<Planningsinvoer> = {},
): Planningsinvoer {
  return {
    activiteiten,
    afhankelijkheden,
    kalender,
    peildatum: "2027-01-04",
    projectstart: "2027-01-04",
    ...extra,
  };
}
