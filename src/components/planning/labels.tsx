import { CircleAlert, CircleCheck, Clock, Hourglass, Lock, OctagonAlert, Play } from "lucide-react";
import type { AfgeleideStatus } from "@/domain/planning";
import type { PlanActiviteit } from "@/domain/planning/types";
import type { Fase } from "@/domain/project/types";
import { cn } from "@/lib/utils";
import * as t from "@/lib/teksten";
import { faseStijl } from "./fase-stijl";

const statusStijl: Record<AfgeleideStatus, string> = {
  niet_gestart: "bg-muted text-muted-foreground",
  kan_starten: "bg-[var(--fase-groen-soft)] text-[var(--fase-groen-ink)]",
  bezig: "bg-[var(--fase-blauw-soft)] text-[var(--fase-blauw-ink)]",
  wacht: "bg-muted text-muted-foreground",
  geblokkeerd: "bg-destructive/10 text-destructive",
  afgerond: "bg-muted text-muted-foreground line-through decoration-1",
  geannuleerd: "bg-muted text-muted-foreground line-through",
};

const statusIcoon: Partial<Record<AfgeleideStatus, typeof Clock>> = {
  kan_starten: Play,
  bezig: Clock,
  wacht: Hourglass,
  geblokkeerd: OctagonAlert,
  afgerond: CircleCheck,
};

export function StatusLabel({ status, className }: { status: AfgeleideStatus; className?: string }) {
  const Icoon = statusIcoon[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        statusStijl[status],
        className,
      )}
    >
      {Icoon && <Icoon className="size-3" aria-hidden />}
      {t.status[status]}
    </span>
  );
}

export function FaseLabel({ fase }: { fase: Fase | undefined }) {
  if (!fase) return null;
  return (
    <span
      style={faseStijl(fase.kleur)}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-f-soft px-2 py-0.5 text-xs font-medium text-f-ink"
    >
      <span className="size-2 rounded-full bg-f-solid" aria-hidden />
      {fase.naam}
    </span>
  );
}

/** Symbool voor de soort datum (SCHEDULING_ENGINE §3). */
export function datumsoortVan(a: PlanActiviteit, heeftVoorgangers: boolean): keyof typeof t.datumsoort {
  if (a.werkelijkeStart) return "werkelijk";
  if (a.planningswijze === "vast") return "vast";
  if (a.datumZekerheid === "bevestigd") return "bevestigd";
  if (a.planningswijze === "automatisch" && heeftVoorgangers) return "berekend";
  return "voorgesteld";
}

export function DatumSymbool({ soort }: { soort: keyof typeof t.datumsoort }) {
  const { symbool, uitleg } = t.datumsoort[soort];
  if (soort === "vast") return <Lock className="inline size-3.5 text-muted-foreground" aria-label={uitleg} />;
  return (
    <span title={uitleg} aria-label={uitleg} className="inline-block w-3 text-center text-muted-foreground">
      {symbool}
    </span>
  );
}

export function ErnstIcoon({ ernst }: { ernst: "fout" | "waarschuwing" | "info" }) {
  if (ernst === "fout")
    return <OctagonAlert className="size-4 shrink-0 text-destructive" aria-label="Fout" />;
  if (ernst === "waarschuwing")
    return <CircleAlert className="size-4 shrink-0 text-warning" aria-label="Waarschuwing" />;
  return <CircleAlert className="size-4 shrink-0 text-muted-foreground" aria-label="Info" />;
}
