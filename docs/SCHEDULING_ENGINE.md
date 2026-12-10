# Planningsengine

> De ruggengraat van Home Planner. Pure, deterministische TypeScript in `src/domain/planning`, zonder database, browser, klok of AI. De AI mag de engine aanroepen (via `simuleerPlanningswijziging`) maar rekent nooit zelf.

## 1. Doelen

1. Berekenen wat er verschuift als iets uitloopt, **en alleen dat**.
2. Vaste afspraken nooit stil verplaatsen; conflicten expliciet maken.
3. Elke wijziging eerst als voorbeeld; toepassen in één transactie; terugdraaien kan.
4. Begrijpelijk voor particulieren: einde-begin met wachttijd, werkdagen, feestdagen. Geen MS Project.

## 2. Begrippen

| Begrip | Betekenis |
|---|---|
| Dag | `Temporal.PlainDate` in de projecttijdzone; start en eind **inclusief** |
| Werkdag | Dag in `projecten.werkdagen`, geen berekende NL-feestdag (tenzij uitgezonderd) en niet in `vrije_dagen` |
| Duur | Aantal werkdagen of kalenderdagen dat een activiteit beslaat; 0 = moment (mijlpaal, levering) |
| Afhankelijkheid | Einde-begin: opvolger start na einde voorganger + wachttijd |
| Peildatum | "Vandaag", als **parameter** meegegeven (determinisme, testbaar) |
| Beschermd | Datum die de engine niet zelf verplaatst: planningswijze `vast` of `handmatig`, `datum_zekerheid = bevestigd`, of werkelijke datums |
| Impactgebied | De gewijzigde activiteiten plus al hun (indirecte) opvolgers |

## 3. Datumsoorten in de UI

| Symbool | Soort | Bron |
|---|---|---|
| `~` | Voorgesteld / geschat | `datum_zekerheid = voorgesteld/geschat`, automatisch |
| `→` | Berekend uit afhankelijkheden | automatisch, zonder bevestiging |
| `✓` | Bevestigd | `datum_zekerheid = bevestigd` |
| `🔒` | Vast (externe afspraak) | `planningswijze = vast` |
| `●` | Werkelijk | `werkelijke_start/eind` |

## 4. Rekenregels

### 4.1 Kalender

- `isWerkdag(d)`: weekdag in werkdagen ∧ ¬feestdag ∧ ¬vrije dag.
- `plusWerkdagen(d, n)`, `volgendeWerkdag(d)`, `aantalWerkdagen(van, tot)`.
- Feestdagen uit FP `nl.ts` (Nieuwjaar, Goede Vrijdag optioneel, Pasen, Koningsdag (27-04, of 26-04 als 27-04 op zondag valt), Bevrijdingsdag (standaard **werkdag** in de bouw, configureerbaar), Hemelvaart, Pinksteren, Kerst). Bouwvak: zelf invoeren als vrije periode.
- Wachttijden en droogtijden standaard in **kalenderdagen** (drogen gaat in het weekend door); werk standaard in werkdagen.

### 4.2 Eind uit start en duur

- Werkdagen: start wordt naar de eerstvolgende werkdag geschoven; eind = start + (duur − 1) werkdagen.
- Kalenderdagen: eind = start + (duur − 1) dagen.
- Duur 0 (mijlpaal, levering): start = eind = de datum.

### 4.3 Vroegste start uit voorgangers

Voor elke afhankelijkheid `V → O` met wachttijd `w`:

```
basis      = V.eind + 1 dag                 (moment-activiteit: V.datum + 1 dag)
na_wacht   = w in werkdagen ? plusWerkdagen(basis, w) : basis + w dagen
kandidaat  = O telt in werkdagen ? volgendeWerkdagVanaf(na_wacht) : na_wacht
vroegst(O) = max(kandidaat over alle voorgangers, O.niet_eerder_dan, projecten.startdatum)
```

- Geannuleerde of verwijderde voorgangers tellen niet.
- Afgeronde voorgangers tellen met `werkelijke_eind`.
- Een levering is pas "klaar" aan het einde van de leverdag: werk erna start de dag erna. (Bewust conservatief; zelf vervroegen kan met handmatige planning.)

### 4.4 Nieuwe datums per planningswijze (alleen binnen het impactgebied)

| Situatie | Regel |
|---|---|
| Werkelijke start bekend (`bezig`/`afgerond`) | Start = werkelijk. Afgerond: eind = werkelijk. Bezig: eind = max(start + duur, peildatum) **alleen bij expliciete "Achterstand bijwerken"**, anders opgeslagen eind |
| `vast` | Nooit verplaatsen. Conflict als `start < vroegst` |
| `handmatig` of `bevestigd` | Niet verplaatsen, tenzij de gebruiker in het voorbeeld "ook verplaatsen" aanvinkt. Conflict als `start < vroegst` |
| `automatisch` | **Alleen vooruit:** nieuwe start = max(vroegst, huidige opgeslagen start). Als `vroegst < huidige start` → geen verplaatsing, wel melding "kan N dagen eerder" met optie "naar voren halen" (per activiteit of alles) |
| Automatisch zonder opgeslagen datum | start = vroegst (eerste plaatsing) |

**Waarom alleen vooruit:** als de stukadoor eerder klaar is, willen we niet dat de geplande schilder (nog niet bevestigd) vanzelf naar voren springt; dat zou ons ongemerkt in tijdnood brengen. Naar voren halen is altijd een bewuste keuze.

### 4.5 Minimale verandering

De engine herberekent **alleen het impactgebied**. Activiteiten daarbuiten krijgen exact hun opgeslagen datums terug, ook als ze al inconsistent waren; zulke bestaande inconsistenties verschijnen als conflict, niet als verschuiving. Property-test: voor willekeurige grafen en wijzigingen verandert geen enkele activiteit buiten het impactgebied.

### 4.6 Cycli

- Bij `voegAfhankelijkheidToe` wordt eerst gecontroleerd of `opvolger` al een voorganger (direct of indirect) is van `voorganger` (DFS). Zo ja: weigeren met het pad ("Vloer → Plinten → Schilderen → Vloer").
- `berekenPlanning` gebruikt Kahn's algoritme; overgebleven knopen = cyclus (verdedigingslinie voor oude/geïmporteerde data); de engine geeft dan een fout met de cyclus en rekent niets.
- Database: `voeg_afhankelijkheid_toe()` doet dezelfde controle met een recursieve CTE (verdediging tegen gelijktijdige inserts, onder project-advisory-lock).

### 4.7 Conflicten en signalen

| Code | Wanneer | Ernst |
|---|---|---|
| `VAST_VOOR_VOORGANGER` | Vaste activiteit start vóór vroegste start | Fout |
| `HANDMATIG_VOOR_VOORGANGER` | Handmatige/bevestigde activiteit start vóór vroegste start | Waarschuwing |
| `LEVERING_TE_LAAT` | Levering na start van afhankelijk werk of na `nodig_op` van product | Fout |
| `PRODUCT_NIET_BINNEN` | Product gekoppeld als nodig, niet geleverd/in bezit bij start | Waarschuwing |
| `KEUZE_OPEN` | Open keuze "nodig vóór" een activiteit die binnen 7 dagen start, of na `uiterlijk_op` | Waarschuwing (module Keuzes aan) |
| `START_OP_VRIJE_DAG` | Vaste/handmatige activiteit (werkdagen) start op niet-werkdag | Info |
| `ACHTERSTALLIG` | Niet afgerond en eind < peildatum, of niet gestart en start < peildatum | Waarschuwing |
| `UITVOERDER_DUBBEL` (P1) | Zelfde uitvoerder op overlappende vaste activiteiten | Info |
| `DEADLINE_OVERSCHREDEN` | Geplande eind na `uiterlijk_op` | Waarschuwing (Fout als vast) |
| `NA_DOELDATUM` | Mijlpaal Verhuizing na `doel_verhuisdatum` | Waarschuwing |

Productkoppelingen en keuzes leveren **alleen signalen**; ze veranderen geen datums. Daardoor verandert de planning niet als een module uitgaat.

### 4.8 Afgeleide status

- **Kan starten:** niet gestart ∧ alle voorgangers afgerond (of geannuleerd) ∧ geen open blokkerende keuze ∧ benodigde producten binnen.
- **Geblokkeerd:** niet gestart/wacht ∧ geplande start ≤ peildatum + 0 ∧ ¬kan starten, of conflict met ernst Fout.

## 5. Interface (TypeScript, indicatief)

```ts
type Planningsinvoer = {
  activiteiten: PlanActiviteit[];       // alleen planningsvelden
  afhankelijkheden: PlanAfhankelijkheid[];
  kalender: Werkkalender;               // werkdagen, feestdagen, vrije dagen
  peildatum: Temporal.PlainDate;
};

type Wijziging =
  | { soort: "datums"; activiteitId: Id; start?: PlainDate; eind?: PlainDate; duur?: number }
  | { soort: "vertraging"; activiteitId: Id; dagen: number; eenheid: DuurEenheid }
  | { soort: "afhankelijkheid_toevoegen" | "afhankelijkheid_verwijderen"; voorgangerId: Id; opvolgerId: Id; wachttijd?: Wachttijd }
  | { soort: "planningswijze"; activiteitId: Id; wijze: Planningswijze }
  | { soort: "afronden"; activiteitId: Id; werkelijkeEind: PlainDate };

type Simulatieopties = { naarVorenHalen?: Id[] | "alle"; ookVerplaatsen?: Id[]; achterstandBijwerken?: boolean };

type Simulatieresultaat = {
  verschuivingen: { id: Id; van: Bereik; naar: Bereik; reden: Oorzaakketen }[];
  kanEerder: { id: Id; dagen: number }[];
  conflicten: Conflict[];               // nieuw, opgelost, ongewijzigd
  mijlpalen: { id: Id; van: PlainDate; naar: PlainDate }[];   // incl. verhuisprognose
  ongewijzigdAantal: number;
};

function berekenPlanning(invoer: Planningsinvoer): Planningsuitkomst;
function simuleerWijziging(invoer: Planningsinvoer, wijzigingen: Wijziging[], opties?: Simulatieopties): Simulatieresultaat | Cyclusfout;
function vindCyclus(afhankelijkheden: PlanAfhankelijkheid[], nieuw?: PlanAfhankelijkheid): Id[] | null;
```

`Oorzaakketen` maakt de uitleg "Schilderen verschuift door Stucwerk (+3) → Droogtijd" mogelijk, zowel in de UI als voor de AI.

## 6. Toepassen, gelijktijdigheid en ongedaan maken

1. Client simuleert lokaal → toont voorbeeld.
2. "Toepassen" stuurt `wijzigingen + opties + verwachte versies` naar de server.
3. Server: advisory lock op project → laad planning → simuleer opnieuw → vergelijk met de verwachte versies van alle te wijzigen activiteiten. Afwijking → `VEROUDERD` (client toont nieuw voorbeeld).
4. Databasefunctie `pas_planningswijziging_toe(project, wijzigingen jsonb)` schrijft alle datums, verhoogt versies, legt `planningswijzigingen` (voor/na) en `activiteitenlog` vast. Eén transactie.
5. Ongedaan maken: simuleer terugzetten naar `voor`; als intussen een van de activiteiten anders is gewijzigd → voorbeeld met verschillen; anders direct.

Idempotentie: elke toepassing heeft een client-gegenereerde `wijziging_id` (unique) zodat dubbel tikken niets dubbel doet.

## 7. Basislijn, kritiek pad en scenario's

- **Basislijn (P1):** "Leg huidige planning vast" → kopie van start/eind per activiteit. Tijdlijn toont grijze schaduwbalk; overzicht toont "+N dagen t.o.v. basislijn".
- **Kritiek pad en speling (P2):** achterwaartse pas vanaf Verhuizing (of doeldatum); speling in werkdagen; activiteiten met speling 0 gemarkeerd. Pas bouwen als de basis een paar weken in echt gebruik is.
- **Scenario's ("wat als"):** geen opgeslagen scenario's; elk voorbeeld is een scenario. De AI-tool `simuleerPlanningswijziging` beantwoordt "wat als de stukadoor een week later begint?" zonder op te slaan.

## 8. Gantt-componentstrategie

### 8.1 Vergelijking (gecontroleerd op npm-registry 10-12-2026)

| Bibliotheek | Licentie | Laatste versie | Onderhoud | Afhankelijkheden tonen/bewerken | Slepen | Werkdagkalender / auto-planning | Mobiel | Oordeel |
|---|---|---|---|---|---|---|---|---|
| **SVAR React Gantt** (`@svar-ui/react-gantt`) | MIT (kern); PRO commercieel vanaf $749 | 2.8.5 (04-12-2026) | Actief | Ja (MIT) | Ja | **Alleen PRO** (net als kritiek pad, basislijn, undo, export) | Matig | **Kandidaat**: MIT-deel volstaat, want onze engine rekent |
| Frappe Gantt | MIT | 1.2.2 (25-02-2026) | Matig | Pijlen; bewerken beperkt | Ja | Nee | Matig | Vanilla JS, minder passend in React |
| gantt-task-react | MIT | 0.3.9 (07-2022) | **Niet onderhouden** | Ja | Ja | Nee | Matig | Uitsluiten |
| react-modern-gantt | MIT | 0.9.0 (05-2026) | Jong, kleine gebruikersbasis | Beperkt | Ja | Nee | ? | Te jong |
| DHTMLX Gantt (`dhtmlx-gantt`) | **MIT** (Standard); PRO commercieel | 10.1.1 (02-12-2026) | Actief | Ja | Ja | Alleen PRO | Redelijk | Correctie 10-12-2026: Standard is MIT, niet GPL. Wel ± 278 kB gzip en eigen DOM buiten React |
| vis-timeline | Apache-2.0 of MIT | 8.6.0 (06-12-2026) | Actief | Nee (geen afhankelijkheidspijlen) | Ja | Nee | Redelijk | Tijdlijn, geen Gantt |
| Bryntum Gantt | Commercieel | 7.3.8 | Actief | Ja | Ja | Ja | Redelijk | Te duur |
| Eigen tijdlijn | n.v.t. | — | Wij | Zelf | Zelf | Onze engine | Zelf ontworpen | Terugval |

### 8.2 Advies

1. **Onze engine is altijd leidend.** De Gantt-component is alleen weergave + invoer (slepen, uitrekken, verbinden). Bij elke interactie: gebeurtenis onderscheppen → `simuleerWijziging` → impactvoorbeeld → pas na bevestigen de nieuwe datums aan de component geven. Auto-scheduling van de component staat uit.
2. **Spike van max. 1 dag in Fase 1** met SVAR React Gantt (MIT): werkt het met React 19 / Next 16, kunnen we drag-events onderscheppen en terugdraaien, kunnen we niet-werkdagen arceren, Nederlandse labels, eigen balkkleuren per fase, zoom dag/week/maand, toetsenbord. Lukt dat: SVAR voor desktop/tablet.
3. **Valt de spike tegen** → eigen tijdlijn (CSS-grid + SVG-pijlen, ± 600–900 regels), vergelijkbaar met hoe FP zijn eigen maandraster bouwde (D-33). Een alleen-lezen versie hiervan bouwen we sowieso voor mobiel liggend.
4. **Mobiel staand:** geen Gantt; lijst per week + keten-weergave (zie UX_CONCEPT §3.4).
5. Geen betaalde PRO-licentie; die features (kritiek pad, basislijn, undo, werkdagkalender) leveren wij zelf in de engine.

## 9. Tests (verplicht vóór Fase 3 af is)

- Kalender: weekend, feestdagen 2026–2028 (incl. Koningsdag op zondag), vrije periodes, jaarwisseling, zomertijd (n.v.t. voor PlainDate, maar test conversie bij afspraken).
- Rekenregels: werk- vs. kalenderdagen, wachttijd op afhankelijkheid vs. wachttijd-activiteit, moment-activiteiten, meerdere voorgangers (max), geannuleerde voorganger.
- Planningswijzen: vast nooit verplaatst; handmatig/bevestigd alleen met "ook verplaatsen"; automatisch alleen vooruit; "naar voren halen".
- Minimale verandering (property-based, `fast-check`, MIT).
- Cycli: directe, indirecte, zelfverwijzing; foutmelding met pad.
- Voorbeeld uit de opdracht: Elektra-voorbereiding → Stucwerk → Droogtijd → Schilderen → Vloer → Verhuizing; stucwerk +3 → precies deze keten verschuift, losse "Tuin bestraten" niet.
- Vaste vloerlegger in de keten → conflict, niet verplaatst.
- Prestaties: 500 activiteiten / 1.000 afhankelijkheden < 50 ms.
