import {
  plusDagen,
  plusWerkdagen,
  verschilInDagen,
  volgendeWerkdagVanaf,
  type IsoDatum,
  type Werkkalender,
} from "../kalender/werkkalender";
import type { DuurEenheid, PlanActiviteit, PlanAfhankelijkheid } from "./types";

export const laatste = (a: IsoDatum, b: IsoDatum) => (a >= b ? a : b);

/** Werk start op een werkdag; kalenderdagen (drogen, wachten) lopen door in het weekend. */
export function normaliseerStart(kalender: Werkkalender, start: IsoDatum, eenheid: DuurEenheid): IsoDatum {
  return eenheid === "werkdagen" ? volgendeWerkdagVanaf(kalender, start) : start;
}

/** SCHEDULING_ENGINE §4.2: start en eind zijn beide inclusief; duur 0 is een moment. */
export function eindUitStart(
  kalender: Werkkalender,
  start: IsoDatum,
  duur: number,
  eenheid: DuurEenheid,
): IsoDatum {
  if (duur <= 1) return start;
  return eenheid === "werkdagen" ? plusWerkdagen(kalender, start, duur - 1) : plusDagen(start, duur - 1);
}

/** Omgekeerde van eindUitStart, voor als iemand het eind zelf verzet. */
export function duurTussen(
  kalender: Werkkalender,
  start: IsoDatum,
  eind: IsoDatum,
  eenheid: DuurEenheid,
): number {
  if (eind < start) return 1;
  if (eenheid === "kalenderdagen") return verschilInDagen(start, eind) + 1;
  let n = 0;
  for (let d = start; d <= eind; d = plusDagen(d, 1)) if (kalender.isWerkdag(d)) n++;
  return Math.max(n, 1);
}

export function verschuif(
  kalender: Werkkalender,
  datum: IsoDatum,
  dagen: number,
  eenheid: DuurEenheid,
): IsoDatum {
  return eenheid === "werkdagen"
    ? plusWerkdagen(kalender, volgendeWerkdagVanaf(kalender, datum), dagen)
    : plusDagen(datum, dagen);
}

/** Het eind dat voor opvolgers telt: werkelijk als het werk af is. */
export function effectiefEind(a: PlanActiviteit): IsoDatum | null {
  if (a.status === "afgerond") return a.werkelijkeEind ?? a.geplandeEind;
  return a.geplandeEind ?? a.geplandeStart;
}

/**
 * SCHEDULING_ENGINE §4.3. Na een voorganger begint de opvolger de dag na het eind,
 * plus de wachttijd. Wachten in werkdagen telt vanaf de eerste werkdag na het eind,
 * zodat "1 werkdag wachten" na een vrijdag de maandag als wachtdag gebruikt.
 */
export function kandidaatNa(
  kalender: Werkkalender,
  voorgangerEind: IsoDatum,
  afhankelijkheid: Pick<PlanAfhankelijkheid, "wachttijd" | "wachttijdEenheid">,
  opvolgerEenheid: DuurEenheid,
): IsoDatum {
  const basis = plusDagen(voorgangerEind, 1);
  const naWacht =
    afhankelijkheid.wachttijdEenheid === "werkdagen"
      ? plusWerkdagen(kalender, volgendeWerkdagVanaf(kalender, basis), afhankelijkheid.wachttijd)
      : plusDagen(basis, afhankelijkheid.wachttijd);
  return normaliseerStart(kalender, naWacht, opvolgerEenheid);
}

export function isBeschermd(a: PlanActiviteit): boolean {
  return a.planningswijze !== "automatisch" || a.datumZekerheid === "bevestigd";
}

export function isMoment(a: PlanActiviteit): boolean {
  return a.duur === 0 || a.soort === "mijlpaal";
}
