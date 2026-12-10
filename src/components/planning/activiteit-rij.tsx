"use client";

import { Diamond, Package } from "lucide-react";
import type { Activiteit } from "@/domain/project/types";
import { bereikLabel } from "@/lib/datum";
import type { Planningsstand } from "@/lib/project-store";
import { cn } from "@/lib/utils";
import { faseStijl } from "./fase-stijl";
import { DatumSymbool, datumsoortVan, ErnstIcoon, StatusLabel } from "./labels";
import { openActiviteit } from "./paneel-store";

export function ActiviteitRij({
  a,
  stand,
  toelichting,
}: {
  a: Activiteit;
  stand: Planningsstand;
  toelichting?: string;
}) {
  const fase = stand.data.fases.find((f) => f.id === a.faseId);
  const status = stand.status.get(a.id) ?? "niet_gestart";
  const ergste = stand.uitkomst.conflicten
    .filter((c) => c.activiteitId === a.id && c.ernst !== "info")
    .sort((x, y) => (x.ernst === "fout" ? -1 : y.ernst === "fout" ? 1 : 0))[0];
  const heeftVoorgangers = stand.data.afhankelijkheden.some((x) => x.opvolgerId === a.id);
  const jaar = Number(stand.vandaag.slice(0, 4));
  const klaar = a.status === "afgerond" || a.status === "geannuleerd";

  return (
    <button
      type="button"
      onClick={() => openActiviteit(a.id)}
      style={faseStijl(fase?.kleur)}
      className="flex w-full min-w-0 items-center gap-3 py-2.5 text-left hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none"
      data-testid="activiteit-rij"
    >
      <span aria-hidden className="h-9 w-1 shrink-0 rounded-full bg-f-solid" />
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "flex items-center gap-1.5 font-medium",
            klaar && "text-muted-foreground line-through",
          )}
        >
          {a.soort === "levering" && (
            <Package className="size-4 shrink-0 text-muted-foreground" aria-label="Levering" />
          )}
          {a.soort === "mijlpaal" && (
            <Diamond className="size-4 shrink-0 text-muted-foreground" aria-label="Mijlpaal" />
          )}
          <span className="truncate">{a.titel}</span>
        </span>
        <span className="flex items-center gap-1 text-xs text-muted-foreground tabular">
          <DatumSymbool soort={datumsoortVan(a, heeftVoorgangers)} />
          <span className="truncate">
            {toelichting ?? bereikLabel(a.geplandeStart, a.geplandeEind, jaar)}
          </span>
        </span>
      </span>
      {ergste && <ErnstIcoon ernst={ergste.ernst} />}
      {status !== "niet_gestart" && status !== "afgerond" && <StatusLabel status={status} />}
    </button>
  );
}
