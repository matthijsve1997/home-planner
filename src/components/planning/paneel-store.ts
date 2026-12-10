"use client";

import { useSyncExternalStore } from "react";
import type { Simulatieopties, Wijziging } from "@/domain/planning/types";

/*
 * Welk detailpaneel en welk impactvoorbeeld open staan. Eén plek per record
 * (IA §1): elk scherm opent hetzelfde paneel.
 */
export type Impactverzoek = { titel: string; wijzigingen: Wijziging[]; opties?: Simulatieopties };

type Stand = { activiteitId: string | null; impact: Impactverzoek | null };
let stand: Stand = { activiteitId: null, impact: null };
const luisteraars = new Set<() => void>();

function zet(nieuw: Partial<Stand>) {
  stand = { ...stand, ...nieuw };
  luisteraars.forEach((l) => l());
}

export const openActiviteit = (activiteitId: string) => zet({ activiteitId });
export const sluitActiviteit = () => zet({ activiteitId: null });
// Het voorbeeld vervangt het detailpaneel: twee sheets op elkaar is op mobiel onoverzichtelijk.
export const openImpact = (impact: Impactverzoek) => zet({ impact, activiteitId: null });
export const sluitImpact = () => zet({ impact: null });

const leeg: Stand = { activiteitId: null, impact: null };

export function usePaneel(): Stand {
  return useSyncExternalStore(
    (l) => {
      luisteraars.add(l);
      return () => luisteraars.delete(l);
    },
    () => stand,
    () => leeg,
  );
}
