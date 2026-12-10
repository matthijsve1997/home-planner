"use client";

import { Bot, Send, Sparkles, User } from "lucide-react";
import { useState } from "react";
import { openActiviteit, openImpact } from "@/components/planning/paneel-store";
import { PaginaKop } from "@/components/shell/pagina-kop";
import { LoadingScreen } from "@/components/shell/section-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { interpreteer, type Interpretatie } from "@/domain/assistent/nagebootst";
import { bepalendeKeten, verhuismijlpaal } from "@/domain/planning";
import { datumLabel } from "@/lib/datum";
import { simuleer, usePlanning, type Planningsstand } from "@/lib/project-store";
import * as t from "@/lib/teksten";

type Bericht = {
  id: number;
  van: "jij" | "assistent";
  tekst: string;
  voorstel?: Extract<Interpretatie, { soort: "voorstel" }>;
  status?: "open" | "afgewezen";
};

/** Trefwoorden per activiteit, afgeleid uit titel en vakgebied van de uitvoerder. */
function kandidaten(stand: Planningsstand) {
  return stand.data.activiteiten
    .filter((a) => a.status !== "afgerond" && a.status !== "geannuleerd" && a.duur > 0)
    .map((a) => {
      const vak = stand.data.contacten.find((c) => c.id === a.uitvoerderId)?.vakgebied ?? "";
      const woorden = `${vak} ${a.titel}`
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 5);
      return { id: a.id, titel: a.titel, trefwoorden: woorden };
    });
}

export function Assistent() {
  const stand = usePlanning();
  const [invoer, zetInvoer] = useState("");
  const [berichten, zetBerichten] = useState<Bericht[]>([]);
  if (!stand) return <LoadingScreen />;
  const jaar = Number(stand.vandaag.slice(0, 4));

  function stuur(tekst: string) {
    if (!stand || !tekst.trim()) return;
    const r = interpreteer(tekst, kandidaten(stand));
    let antwoord: Bericht;
    const id = berichten.length + 2;
    if (r.soort === "voorstel") {
      const sim = simuleer(stand, [r.wijziging]);
      const verhuis = sim.ok
        ? sim.mijlpalen.find((m) => stand.perId.get(m.id)?.rol === "verhuizing")
        : undefined;
      const samenvatting = sim.ok
        ? `Dan verschuiven ${sim.verschuivingen.length} activiteiten${verhuis?.naar ? ` en wordt de verhuizing ${datumLabel(verhuis.naar, jaar)}` : ", de verhuisdatum blijft gelijk"}.`
        : "";
      antwoord = {
        id,
        van: "assistent",
        tekst: `Ik stel één wijziging voor. ${samenvatting}`,
        voorstel: r,
        status: "open",
      };
    } else if (r.soort === "vraag_verhuisdatum") {
      const v = verhuismijlpaal(stand.data.activiteiten);
      const keten = v
        ? bepalendeKeten(stand.uitkomst, v.id)
            .slice(0, -1)
            .map((x) => stand.perId.get(x)?.titel)
        : [];
      antwoord = {
        id,
        van: "assistent",
        tekst: v?.geplandeStart
          ? `Volgens de planning kunnen jullie op ${datumLabel(v.geplandeStart, jaar)} verhuizen. Dat hangt af van: ${keten.join(" → ")}.`
          : "Er staat nog geen verhuizing in de planning.",
      };
    } else {
      antwoord = { id, van: "assistent", tekst: t.assistent.nietBegrepen };
    }
    zetBerichten((b) => [...b, { id: id - 1, van: "jij", tekst }, antwoord]);
    zetInvoer("");
  }

  return (
    <div className="flex min-h-[calc(100dvh-9rem)] flex-col">
      <PaginaKop titel={t.assistent.titel} ondertitel={t.assistent.intro} />
      <p className="mb-4 rounded-lg bg-warning-soft p-2 text-xs text-warning-ink">{t.assistent.nagebootst}</p>

      <ol className="flex flex-1 flex-col gap-3" aria-live="polite">
        {berichten.map((b) => (
          <li key={b.id} className={`flex gap-2 ${b.van === "jij" ? "flex-row-reverse" : ""}`}>
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted"
              aria-hidden
            >
              {b.van === "jij" ? <User className="size-4" /> : <Bot className="size-4" />}
            </span>
            <div
              className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${b.van === "jij" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            >
              <p>{b.tekst}</p>
              {b.voorstel && (
                <div
                  className="mt-2 rounded-xl border bg-background p-3 text-foreground"
                  data-testid="ai-voorstel"
                >
                  <p className="text-xs font-medium text-muted-foreground">{t.assistent.voorstel}</p>
                  <button
                    type="button"
                    className="text-left font-medium hover:underline"
                    onClick={() => openActiviteit(b.voorstel!.activiteitId)}
                  >
                    {b.voorstel.uitleg}
                  </button>
                  <p className="mt-1 text-xs text-muted-foreground">~ {b.voorstel.aannames.join(" · ")}</p>
                  {b.status === "open" ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        onClick={() =>
                          openImpact({ titel: b.voorstel!.uitleg, wijzigingen: [b.voorstel!.wijziging] })
                        }
                      >
                        {t.assistent.bekijk}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          zetBerichten((lijst) =>
                            lijst.map((x) => (x.id === b.id ? { ...x, status: "afgewezen" } : x)),
                          )
                        }
                      >
                        {t.assistent.afwijzen}
                      </Button>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-muted-foreground">{t.assistent.afgewezen}</p>
                  )}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>

      {berichten.length === 0 && (
        <div className="mb-3">
          <p className="mb-2 text-sm text-muted-foreground">{t.assistent.voorbeelden}</p>
          <div className="flex flex-wrap gap-2">
            {t.assistent.voorbeeldVragen.map((v) => (
              <Button
                key={v}
                variant="outline"
                size="sm"
                className="h-auto py-1.5 whitespace-normal"
                onClick={() => stuur(v)}
              >
                <Sparkles aria-hidden /> {v}
              </Button>
            ))}
          </div>
        </div>
      )}

      <form
        className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] mt-4 flex gap-2 bg-background py-2 lg:bottom-0"
        onSubmit={(e) => {
          e.preventDefault();
          stuur(invoer);
        }}
      >
        <label htmlFor="bericht" className="sr-only">
          Bericht
        </label>
        <Input
          id="bericht"
          value={invoer}
          onChange={(e) => zetInvoer(e.target.value)}
          placeholder={t.assistent.plaatshouder}
          className="h-11 text-base"
          autoComplete="off"
        />
        <Button type="submit" size="icon-lg" className="size-11" aria-label={t.assistent.versturen}>
          <Send />
        </Button>
      </form>
    </div>
  );
}
