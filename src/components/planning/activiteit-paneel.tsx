"use client";

import { ArrowLeft, CalendarClock, Check, ChevronRight, TimerReset, Undo2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Activiteit } from "@/domain/project/types";
import { bereikLabel, datumKort } from "@/lib/datum";
import { usePlanning, type Planningsstand } from "@/lib/project-store";
import * as t from "@/lib/teksten";
import { useIsDesktop } from "@/lib/use-media";
import { DatumSymbool, datumsoortVan, ErnstIcoon, FaseLabel, StatusLabel } from "./labels";
import { openActiviteit, openImpact, sluitActiviteit, usePaneel } from "./paneel-store";

export function ActiviteitPaneel() {
  const { activiteitId } = usePaneel();
  const stand = usePlanning();
  const desktop = useIsDesktop();
  const a = activiteitId ? stand?.perId.get(activiteitId) : undefined;
  return (
    <Drawer
      open={Boolean(a)}
      onOpenChange={(open) => !open && sluitActiviteit()}
      direction={desktop ? "right" : "bottom"}
    >
      <DrawerContent className="lg:w-[28rem]! lg:max-w-none!" data-testid="activiteit-paneel">
        {a && stand && <Inhoud key={a.id} a={a} stand={stand} />}
      </DrawerContent>
    </Drawer>
  );
}

type Modus = "kijken" | "uitloop" | "datum";

function Inhoud({ a, stand }: { a: Activiteit; stand: Planningsstand }) {
  const [modus, zetModus] = useState<Modus>("kijken");
  const [dagen, zetDagen] = useState(3);
  const [datum, zetDatum] = useState(a.geplandeStart ?? stand.vandaag);

  const fase = stand.data.fases.find((f) => f.id === a.faseId);
  const status = stand.status.get(a.id) ?? "niet_gestart";
  const jaar = Number(stand.vandaag.slice(0, 4));
  const voorgangers = stand.data.afhankelijkheden.filter((x) => x.opvolgerId === a.id);
  const opvolgers = stand.data.afhankelijkheden.filter((x) => x.voorgangerId === a.id);
  const conflicten = stand.uitkomst.conflicten.filter((c) => c.activiteitId === a.id);
  const kanEerder = stand.uitkomst.kanEerder.find((k) => k.id === a.id);
  const uitvoerder = stand.data.contacten.find((c) => c.id === a.uitvoerderId);
  const ruimtes = stand.data.ruimtes.filter((r) => a.ruimteIds.includes(r.id));
  const klaar = a.status === "afgerond" || a.status === "geannuleerd";
  const naam = (id: string) => stand.perId.get(id)?.titel ?? id;

  return (
    <>
      <DrawerHeader className="text-left!">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusLabel status={status} />
          <FaseLabel fase={fase} />
        </div>
        <DrawerTitle className="text-lg">{a.titel}</DrawerTitle>
        <DrawerDescription>
          {t.soort[a.soort]}
          {ruimtes.length > 0 && ` · ${ruimtes.map((r) => r.naam).join(", ")}`}
        </DrawerDescription>
      </DrawerHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-safe">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          <Rij label={a.duur === 0 ? "Datum" : `${t.detail.start} – ${t.detail.eind}`}>
            <span className="tabular">
              <DatumSymbool soort={datumsoortVan(a, voorgangers.length > 0)} />{" "}
              {bereikLabel(a.geplandeStart, a.geplandeEind, jaar)}
            </span>
          </Rij>
          <Rij label={t.detail.duur}>{t.duurTekst(a.duur, a.duurEenheid)}</Rij>
          <Rij label={t.detail.planningswijze}>
            {t.planningswijze[a.planningswijze]}
            {a.datumZekerheid === "bevestigd" && a.planningswijze !== "vast" && " · bevestigd"}
          </Rij>
          {uitvoerder && <Rij label={t.detail.uitvoerder}>{uitvoerder.bedrijfsnaam}</Rij>}
          {a.uiterlijkOp && <Rij label={t.detail.uiterlijkOp}>{datumKort(a.uiterlijkOp)}</Rij>}
        </dl>

        {(conflicten.length > 0 || kanEerder) && (
          <section aria-label={t.detail.signalen} className="flex flex-col gap-1.5">
            {conflicten.map((c, i) => (
              <p key={i} className="flex items-start gap-2 rounded-lg bg-muted p-2">
                <ErnstIcoon ernst={c.ernst} />
                <span>
                  {t.conflict[c.code]}
                  {c.gerelateerdId && stand.perId.has(c.gerelateerdId) && ` (${naam(c.gerelateerdId)})`}
                </span>
              </p>
            ))}
            {kanEerder && (
              <div className="flex items-center gap-2 rounded-lg bg-muted p-2">
                <Undo2 className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="flex-1">{t.detail.kanEerder(kanEerder.dagen)}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    openImpact({
                      titel: `${a.titel}: ${t.detail.naarVoren.toLowerCase()}`,
                      wijzigingen: [],
                      opties: { naarVorenHalen: [a.id] },
                    })
                  }
                >
                  {t.detail.naarVoren}
                </Button>
              </div>
            )}
          </section>
        )}

        <Keten
          titel={t.detail.voorgangers}
          ids={voorgangers.map((v) => ({
            id: v.voorgangerId,
            wacht: v.wachttijd > 0 ? t.duurTekst(v.wachttijd, v.wachttijdEenheid) : null,
          }))}
          stand={stand}
        />
        <Keten
          titel={t.detail.opvolgers}
          ids={opvolgers.map((v) => ({
            id: v.opvolgerId,
            wacht: v.wachttijd > 0 ? t.duurTekst(v.wachttijd, v.wachttijdEenheid) : null,
          }))}
          stand={stand}
        />

        {a.notities && (
          <section>
            <h3 className="text-xs font-medium text-muted-foreground">{t.detail.notities}</h3>
            <p>{a.notities}</p>
          </section>
        )}

        {!klaar && (
          <section className="border-t pt-3">
            <h3 className="mb-2 font-semibold">{t.detail.acties}</h3>
            {modus === "kijken" && (
              <div className="grid grid-cols-3 gap-2">
                <Actie icoon={<TimerReset />} label={t.detail.loopUit} onClick={() => zetModus("uitloop")} />
                <Actie
                  icoon={<CalendarClock />}
                  label={t.detail.verzetten}
                  onClick={() => zetModus("datum")}
                />
                <Actie
                  icoon={<Check />}
                  label={t.detail.afronden}
                  onClick={() =>
                    openImpact({
                      titel: `${a.titel}: ${t.detail.afronden.toLowerCase()}`,
                      wijzigingen: [{ soort: "afronden", activiteitId: a.id, werkelijkeEind: stand.vandaag }],
                    })
                  }
                />
              </div>
            )}
            {modus === "uitloop" && (
              <form
                className="flex flex-col gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  openImpact({
                    titel: `${a.titel}: ${t.duurTekst(dagen, "werkdagen")} later`,
                    wijzigingen: [{ soort: "vertraging", activiteitId: a.id, dagen, eenheid: "werkdagen" }],
                  });
                }}
              >
                <Label htmlFor="uitloop-dagen">{t.detail.loopUitVraag}</Label>
                <Input
                  id="uitloop-dagen"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={60}
                  value={dagen}
                  onChange={(e) => zetDagen(Math.max(1, Math.min(60, Number(e.target.value) || 1)))}
                  className="h-11 text-base"
                />
                <Formknoppen terug={() => zetModus("kijken")} />
              </form>
            )}
            {modus === "datum" && (
              <form
                className="flex flex-col gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!datum) return;
                  openImpact({
                    titel: `${a.titel}: ${t.detail.nieuweStart.toLowerCase()} ${datumKort(datum)}`,
                    wijzigingen: [{ soort: "datums", activiteitId: a.id, start: datum }],
                  });
                }}
              >
                <Label htmlFor="nieuwe-start">{t.detail.nieuweStart}</Label>
                <Input
                  id="nieuwe-start"
                  type="date"
                  value={datum}
                  onChange={(e) => zetDatum(e.target.value)}
                  className="h-11 text-base"
                  required
                />
                <Formknoppen terug={() => zetModus("kijken")} />
              </form>
            )}
          </section>
        )}
      </div>
    </>
  );
}

function Rij({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </>
  );
}

function Keten({
  titel,
  ids,
  stand,
}: {
  titel: string;
  ids: { id: string; wacht: string | null }[];
  stand: Planningsstand;
}) {
  if (ids.length === 0) return null;
  return (
    <section>
      <h3 className="mb-1 text-xs font-medium text-muted-foreground">{titel}</h3>
      <ul className="divide-y rounded-lg border">
        {ids.map(({ id, wacht }) => {
          const x = stand.perId.get(id);
          if (!x) return null;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => openActiviteit(id)}
                className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-muted"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{x.titel}</span>
                  {wacht && (
                    <span className="text-xs text-muted-foreground">{t.detail.wachttijd(wacht)}</span>
                  )}
                </span>
                <StatusLabel status={stand.status.get(id) ?? "niet_gestart"} />
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Actie({ icoon, label, onClick }: { icoon: ReactNode; label: string; onClick: () => void }) {
  return (
    <Button variant="outline" className="h-auto flex-col gap-1 py-3 [&_svg]:size-5" onClick={onClick}>
      {icoon}
      <span className="text-xs">{label}</span>
    </Button>
  );
}

function Formknoppen({ terug }: { terug: () => void }) {
  return (
    <div className="flex gap-2">
      <Button type="button" variant="ghost" size="lg" className="h-11" onClick={terug} aria-label="Terug">
        <ArrowLeft />
      </Button>
      <Button type="submit" size="lg" className="h-11 flex-1">
        {t.detail.bekijkGevolgen}
      </Button>
    </div>
  );
}
