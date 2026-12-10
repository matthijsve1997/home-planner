"use client";

import { ArrowRight, Home } from "lucide-react";
import { useMemo, useState } from "react";
import { showToast } from "@/components/shell/toast";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import type { Conflict, Id } from "@/domain/planning/types";
import { bereikLabel, datumLabel } from "@/lib/datum";
import { maakOngedaan, pasToe, simuleer, usePlanning, type Planningsstand } from "@/lib/project-store";
import * as t from "@/lib/teksten";
import { useIsDesktop } from "@/lib/use-media";
import { ErnstIcoon } from "./labels";
import { sluitImpact, usePaneel, type Impactverzoek } from "./paneel-store";

const BESCHERMD: Conflict["code"][] = [
  "HANDMATIG_VOOR_VOORGANGER",
  "VAST_VOOR_VOORGANGER",
  "LEVERING_TE_LAAT",
];

export function ImpactVoorbeeldPaneel() {
  const { impact } = usePaneel();
  const stand = usePlanning();
  const desktop = useIsDesktop();
  return (
    <Drawer
      open={impact !== null && stand !== null}
      onOpenChange={(open) => !open && sluitImpact()}
      direction={desktop ? "right" : "bottom"}
    >
      <DrawerContent className="lg:w-[28rem]! lg:max-w-none!" data-testid="impactvoorbeeld">
        {impact && stand && (
          // Nieuwe sleutel per verzoek: aangevinkte opties horen bij één voorbeeld.
          <Inhoud key={JSON.stringify(impact)} stand={stand} verzoek={impact} />
        )}
      </DrawerContent>
    </Drawer>
  );
}

function Inhoud({ stand, verzoek }: { stand: Planningsstand; verzoek: Impactverzoek }) {
  const [ookVerplaatsen, zetOokVerplaatsen] = useState<Id[]>(verzoek.opties?.ookVerplaatsen?.slice() ?? []);
  const [naarVoren, zetNaarVoren] = useState<Id[]>(
    Array.isArray(verzoek.opties?.naarVorenHalen) ? [...verzoek.opties.naarVorenHalen] : [],
  );

  const resultaat = useMemo(
    () => simuleer(stand, verzoek.wijzigingen, { ookVerplaatsen, naarVorenHalen: naarVoren }),
    [stand, verzoek.wijzigingen, ookVerplaatsen, naarVoren],
  );
  const titel = (id: Id) => stand.perId.get(id)?.titel ?? id;
  const jaar = Number(stand.vandaag.slice(0, 4));

  if (!resultaat.ok) {
    return (
      <>
        <DrawerHeader>
          <DrawerTitle>{verzoek.titel}</DrawerTitle>
          <DrawerDescription className="text-destructive">
            {t.impact.cyclus(resultaat.pad.map(titel).join(" → "))}
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <Button variant="outline" size="lg" onClick={sluitImpact}>
            {t.impact.annuleren}
          </Button>
        </DrawerFooter>
      </>
    );
  }

  const verhuizing = resultaat.mijlpalen.find((m) => stand.perId.get(m.id)?.rol === "verhuizing");
  const alleConflicten = [...resultaat.conflicten.nieuw, ...resultaat.conflicten.ongewijzigd];
  const beschermd = [
    ...new Set([
      ...alleConflicten.filter((c) => BESCHERMD.includes(c.code)).map((c) => c.activiteitId),
      ...ookVerplaatsen,
    ]),
  ];
  const overigeNieuw = resultaat.conflicten.nieuw.filter((c) => !BESCHERMD.includes(c.code));
  const kanEerder = [...new Set([...resultaat.kanEerder.map((k) => k.id), ...naarVoren])];
  const wissel = (lijst: Id[], zet: (l: Id[]) => void, id: Id) =>
    zet(lijst.includes(id) ? lijst.filter((x) => x !== id) : [...lijst, id]);

  function toepassen() {
    if (!resultaat.ok) return;
    pasToe(resultaat);
    sluitImpact();
    showToast(t.impact.toegepast, {
      label: t.impact.ongedaanMaken,
      onClick: () => {
        maakOngedaan();
        showToast(t.impact.teruggedraaid);
      },
    });
  }

  return (
    <>
      <DrawerHeader className="text-left!">
        <DrawerTitle>{verzoek.titel}</DrawerTitle>
        <DrawerDescription>{t.impact.uitleg}</DrawerDescription>
      </DrawerHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pb-2">
        {verhuizing && verhuizing.van && verhuizing.naar && (
          <div className="flex items-center gap-3 rounded-xl border border-warning bg-warning-soft p-3 text-warning-ink">
            <Home className="size-5 shrink-0" aria-hidden />
            <div className="min-w-0">
              <p className="font-medium">{t.impact.verhuizing}</p>
              <p className="tabular">
                {datumLabel(verhuizing.van, jaar)}{" "}
                <ArrowRight className="inline size-3.5" aria-label="wordt" />{" "}
                <strong>{datumLabel(verhuizing.naar, jaar)}</strong>
              </p>
            </div>
          </div>
        )}

        <section>
          <h3 className="mb-1 font-semibold">{t.impact.verschuift(resultaat.verschuivingen.length)}</h3>
          {resultaat.verschuivingen.length === 0 && (
            <p className="text-muted-foreground">{t.impact.geenGevolgen}</p>
          )}
          <ul className="divide-y">
            {resultaat.verschuivingen.map((v) => (
              <li key={v.id} className="py-2" data-testid="verschuiving">
                <p className="font-medium">{titel(v.id)}</p>
                <p className="text-muted-foreground tabular">
                  {bereikLabel(v.van.start, v.van.eind, jaar)}{" "}
                  <ArrowRight className="inline size-3.5" aria-label="wordt" />{" "}
                  <span className="text-foreground">{bereikLabel(v.naar.start, v.naar.eind, jaar)}</span>
                </p>
                {v.oorzaak.length > 1 && (
                  <p className="text-xs text-muted-foreground">
                    {t.impact.door} {v.oorzaak.slice(0, -1).map(titel).join(" → ")}
                  </p>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs text-muted-foreground">
            {t.impact.ongewijzigd(resultaat.ongewijzigdAantal)}
          </p>
        </section>

        {beschermd.length > 0 && (
          <section>
            <h3 className="font-semibold">{t.impact.beschermd}</h3>
            <p className="mb-2 text-xs text-muted-foreground">{t.impact.beschermdUitleg}</p>
            <ul className="flex flex-col gap-2">
              {beschermd.map((id) => {
                const a = stand.perId.get(id);
                const c = alleConflicten.find((x) => x.activiteitId === id && BESCHERMD.includes(x.code));
                const vast = a?.planningswijze === "vast";
                return (
                  <li key={id} className="flex items-start gap-2 rounded-lg border p-2">
                    {c ? <ErnstIcoon ernst={c.ernst} /> : <span className="size-4" />}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{titel(id)}</p>
                      {c && <p className="text-xs text-muted-foreground">{t.conflict[c.code]}</p>}
                    </div>
                    {!vast && (
                      <label className="flex items-center gap-1.5 text-xs">
                        <input
                          type="checkbox"
                          className="size-4 accent-primary"
                          checked={ookVerplaatsen.includes(id)}
                          onChange={() => wissel(ookVerplaatsen, zetOokVerplaatsen, id)}
                        />
                        {t.impact.ookVerplaatsen}
                      </label>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {kanEerder.length > 0 && (
          <section>
            <h3 className="font-semibold">{t.impact.kanEerder}</h3>
            <p className="mb-2 text-xs text-muted-foreground">{t.impact.kanEerderUitleg}</p>
            <ul className="flex flex-col gap-2">
              {kanEerder.map((id) => {
                const k = resultaat.kanEerder.find((x) => x.id === id);
                return (
                  <li key={id}>
                    <label className="flex items-center gap-2 rounded-lg border p-2">
                      <input
                        type="checkbox"
                        className="size-4 accent-primary"
                        checked={naarVoren.includes(id)}
                        onChange={() => wissel(naarVoren, zetNaarVoren, id)}
                      />
                      <span className="flex-1">{titel(id)}</span>
                      {k && (
                        <span className="text-xs text-muted-foreground">{t.detail.kanEerder(k.dagen)}</span>
                      )}
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {overigeNieuw.length > 0 && (
          <section>
            <h3 className="mb-1 font-semibold">{t.impact.nieuweConflicten}</h3>
            <ul className="flex flex-col gap-1">
              {overigeNieuw.map((c, i) => (
                <li key={i} className="flex items-center gap-2">
                  <ErnstIcoon ernst={c.ernst} />
                  <span>
                    {titel(c.activiteitId)}: {t.conflict[c.code]}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {resultaat.conflicten.opgelost.length > 0 && (
          <section>
            <h3 className="mb-1 font-semibold">{t.impact.opgelost}</h3>
            <ul className="flex flex-col gap-1 text-muted-foreground">
              {resultaat.conflicten.opgelost.map((c, i) => (
                <li key={i}>
                  {titel(c.activiteitId)}: {t.conflict[c.code]}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <DrawerFooter className="flex-row gap-2 border-t pb-safe">
        <Button variant="outline" size="lg" className="h-11 flex-1" onClick={sluitImpact}>
          {t.impact.annuleren}
        </Button>
        <Button size="lg" className="h-11 flex-1" onClick={toepassen}>
          {t.impact.toepassen}
        </Button>
      </DrawerFooter>
    </>
  );
}
