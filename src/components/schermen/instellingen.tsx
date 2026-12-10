"use client";

import { RotateCcw } from "lucide-react";
import { useSyncExternalStore } from "react";
import { PaginaKop } from "@/components/shell/pagina-kop";
import { SectionCard } from "@/components/shell/section-card";
import { setTheme, type ThemeChoice } from "@/components/shell/theme";
import { showToast } from "@/components/shell/toast";
import { Button } from "@/components/ui/button";
import { datumKort } from "@/lib/datum";
import { herstelVoorbeeld, usePlanning } from "@/lib/project-store";
import * as t from "@/lib/teksten";
import { cn } from "@/lib/utils";

function leesThema(): ThemeChoice {
  try {
    return (localStorage.getItem("hp-thema") as ThemeChoice) || "system";
  } catch {
    return "system";
  }
}

export function Instellingen() {
  const stand = usePlanning();
  const thema = useSyncExternalStore(
    (cb) => {
      window.addEventListener("storage", cb);
      window.addEventListener("hp-thema", cb);
      return () => {
        window.removeEventListener("storage", cb);
        window.removeEventListener("hp-thema", cb);
      };
    },
    leesThema,
    () => "system" as ThemeChoice,
  );

  return (
    <>
      <PaginaKop titel={t.instellingen.titel} />
      <div className="flex flex-col gap-4">
        <SectionCard title={t.instellingen.thema}>
          <div
            className="flex rounded-lg bg-muted p-0.5 text-sm"
            role="group"
            aria-label={t.instellingen.thema}
          >
            {(["system", "light", "dark"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={thema === k}
                onClick={() => {
                  setTheme(k);
                  window.dispatchEvent(new Event("hp-thema"));
                }}
                className={cn(
                  "flex-1 rounded-md px-3 py-1.5",
                  thema === k ? "bg-background font-medium shadow-sm" : "text-muted-foreground",
                )}
              >
                {t.instellingen.themaKeuze[k]}
              </button>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Kalender">
          <dl className="grid gap-2 text-sm sm:grid-cols-[10rem_1fr]">
            <dt className="text-muted-foreground">{t.instellingen.werkdagen}</dt>
            <dd>{t.instellingen.werkdagenWaarde}</dd>
            <dt className="text-muted-foreground">{t.instellingen.feestdagen}</dt>
            <dd>{t.instellingen.feestdagenWaarde}</dd>
            <dt className="text-muted-foreground">{t.instellingen.vrijePeriodes}</dt>
            <dd>
              {stand?.data.project.vrijePeriodes.map((p) => (
                <span key={p.van} className="block">
                  {p.omschrijving}: {datumKort(p.van)} t/m {datumKort(p.tot)}
                </span>
              ))}
            </dd>
          </dl>
          <p className="mt-2 text-xs text-muted-foreground">Aanpassen kan vanaf Fase 3.</p>
        </SectionCard>

        <SectionCard title={t.instellingen.voorbeelddata}>
          <p className="mb-3 text-sm text-muted-foreground">{t.instellingen.voorbeelddataUitleg}</p>
          <Button
            variant="outline"
            size="lg"
            onClick={() => {
              herstelVoorbeeld();
              showToast(t.instellingen.hersteld);
            }}
          >
            <RotateCcw aria-hidden /> {t.instellingen.herstel}
          </Button>
        </SectionCard>
      </div>
    </>
  );
}
