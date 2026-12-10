"use client";

import { ChevronRight } from "lucide-react";
import { ActiviteitRij } from "@/components/planning/activiteit-rij";
import { PaginaKop } from "@/components/shell/pagina-kop";
import { LoadingScreen } from "@/components/shell/section-card";
import type { Ruimte } from "@/domain/project/types";
import { datumKort } from "@/lib/datum";
import { usePlanning, type Planningsstand } from "@/lib/project-store";
import * as t from "@/lib/teksten";

export function Ruimtes() {
  const stand = usePlanning();
  if (!stand) return <LoadingScreen />;
  const hoofd = stand.data.ruimtes.filter((r) => !r.ouderId).sort((a, b) => a.volgorde - b.volgorde);
  return (
    <>
      <PaginaKop titel={t.ruimtes.titel} />
      <div className="flex flex-col gap-6">
        {hoofd.map((h) => {
          const kinderen = stand.data.ruimtes
            .filter((r) => r.ouderId === h.id)
            .sort((a, b) => a.volgorde - b.volgorde);
          return (
            <section key={h.id}>
              <h2 className="mb-2 text-sm font-semibold text-muted-foreground">{h.naam}</h2>
              <div className="flex flex-col gap-2">
                {(kinderen.length ? kinderen : [h]).map((r) => (
                  <RuimteKaart key={r.id} r={r} stand={stand} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

function RuimteKaart({ r, stand }: { r: Ruimte; stand: Planningsstand }) {
  const acts = stand.data.activiteiten
    .filter((a) => a.ruimteIds.includes(r.id) && a.status !== "geannuleerd")
    .sort((x, y) => (x.geplandeStart ?? "").localeCompare(y.geplandeStart ?? ""));
  const af = acts.filter((a) => a.status === "afgerond").length;
  const keuzes = stand.data.keuzes.filter((k) => k.ruimteId === r.id && k.status === "open");
  const producten = stand.data.producten.filter((p) => p.ruimteId === r.id);
  return (
    <details className="group rounded-xl border bg-card">
      <summary className="flex cursor-pointer list-none items-center gap-3 p-3 [&::-webkit-details-marker]:hidden">
        <ChevronRight
          className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
          aria-hidden
        />
        <span className="flex-1 font-medium">{r.naam}</span>
        <span className="text-sm text-muted-foreground tabular">
          {af}/{acts.length}
          {keuzes.length > 0 && ` · ${keuzes.length} open ${keuzes.length === 1 ? "keuze" : "keuzes"}`}
        </span>
      </summary>
      <div className="border-t px-3 pb-3">
        <h3 className="mt-2 text-xs font-medium text-muted-foreground">{t.ruimtes.activiteiten}</h3>
        {acts.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.ruimtes.geenActiviteiten}</p>
        ) : (
          <div className="divide-y">
            {acts.map((a) => (
              <ActiviteitRij key={a.id} a={a} stand={stand} />
            ))}
          </div>
        )}
        {keuzes.length > 0 && (
          <>
            <h3 className="mt-3 text-xs font-medium text-muted-foreground">{t.ruimtes.keuzes}</h3>
            <ul className="text-sm">
              {keuzes.map((k) => (
                <li key={k.id}>
                  {k.titel}
                  {k.uiterlijkOp && (
                    <span className="text-muted-foreground">
                      {" "}
                      · {t.overzicht.uiterlijk(datumKort(k.uiterlijkOp))}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
        {producten.length > 0 && (
          <>
            <h3 className="mt-3 text-xs font-medium text-muted-foreground">{t.ruimtes.producten}</h3>
            <ul className="text-sm">
              {producten.map((p) => (
                <li key={p.id}>
                  {p.naam} <span className="text-muted-foreground">· {t.productStatus[p.status]}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </details>
  );
}
