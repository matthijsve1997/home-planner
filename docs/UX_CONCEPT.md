# UX-concept

## 1. Ontwerpprincipes

1. **Rustig en praktisch.** Geen bouwsoftware-uitstraling: veel witruimte, één accentkleur, kleur alleen met betekenis (fase, status, conflict).
2. **Actie boven statistiek.** Elk blok op het Overzicht eindigt in iets wat je kunt doen.
3. **Eerlijk over zekerheid.** Datums tonen hun betrouwbaarheid met een klein symbool:
   `~` voorgesteld/geschat · `→` berekend uit afhankelijkheden · `✓` bevestigd · `🔒` vast (extern) · `●` werkelijk.
4. **Niets verandert ongezien.** Wijzigingen met gevolgen tonen eerst een voorbeeld; daarna "Ongedaan maken".
5. **Snel invoeren, later verrijken.** Alleen de titel is verplicht.
6. **Mobiel is geen kleine desktop.** Geen Gantt op de telefoon in staande stand; wel lijst per week, agenda en een compacte "keten"-weergave.
7. **Hergebruik Family Planner** waar het al werkt: maandraster met namen in de cellen, bottom sheets (vaul), formuliervolgorde met vaste Opslaan-knop, "niet opslaan?"-bescherming, plusknop, AI-sheet met voorstelkaarten, spraakknop.

## 2. Visuele taal

- Tailwind-tokens (CSS-variabelen), licht en donker thema, AA-contrast.
- Kleur per **fase** (8 tinten, uit het Family Planner-ledenpalet hergebruikt); status als icoon + tekst, nooit alleen kleur.
- Conflict = rode rand + icoon ⚠ + tekst; waarschuwing = oranje; geblokkeerd = streeppatroon op balk.
- Datumnotatie: "di 13-01" in lijsten, "dinsdag 13 januari 2027" in details; tijden 24-uurs.
- Typografie: systeemlettertype; cijfers tabular voor datums in lijsten.

## 3. Tekstuele wireframes

### 3.1 Overzicht — desktop

```
┌ Overzicht ───────────────────────────────────────────────────── [✨ Vraag AI] [+ Nieuw] ┐
│ Verhuizing  doel za 01-03   prognose → ma 17-03   ⚠ 16 dagen later        [Waarom?]   │
├───────────────────────────────┬───────────────────────────────┬────────────────────────┤
│ VANDAAG · di 13-01            │ AANDACHT NODIG                │ DEZE WEEK              │
│ 08:00 Elektricien 🔒 Woonkamer│ ⚠ 1 planningsconflict         │ ☐ Plinten bestellen    │
│ ☐ Stopcontacten afplakken     │   Vloerlegger vóór schilderen │ ☐ Kleur woonkamer kiezen│
│ ▸ Droogtijd hal (dag 6/14)    │ ⛔ 2 geblokkeerd              │ → Stucwerk overloop    │
│                               │ ? 1 keuze blokkeert werk      │ 📦 Levering vloer ~vr  │
│                               │   PVC-vloer — uiterlijk 15-01 │                        │
│                               │ ⏰ 3 achterstallig            │                        │
├───────────────────────────────┴───────────────────────────────┴────────────────────────┤
│ WACHTEN OP            │ KOMENDE 14 DAGEN (afspraken · leveringen · mijlpalen)          │
│ • Offerte schilder    │ do 15-01  Stukadoor start 🔒                                    │
│ • Levering vloer ~22-01│ wo 21-01  Keukenmeting 10:00                                   │
├───────────────────────┴────────────────────────────────────────────────────────────────┤
│ VOORTGANG PER FASE   Installaties ███████░░ 7/9 · Stucwerk ██░░░░ 2/6 · Vloeren ░░░ 0/4 │
│ RECENT  Lisa vinkte "Plinten meten" af · 10 min    Matthijs verzette Stucwerk +3 · 1 u │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Overzicht — mobiel

```
┌───────────────────────────┐
│ Ons huis        ⚙         │
│ Verhuizing → 17-03  ⚠ +16d│
├───────────────────────────┤
│ VANDAAG                   │
│ 08:00 Elektricien 🔒       │
│ ☐ Stopcontacten afplakken │
├───────────────────────────┤
│ ⚠ Aandacht nodig (6)    › │
│ Deze week (5)           › │
│ Wachten op (2)          › │
│ Komende afspraken (3)   › │
├───────────────────────────┤
│                      [✨] │
│[Overzicht][Planning][＋][Agenda][Meer]│
└───────────────────────────┘
```

### 3.3 Planning — Tijdlijn (desktop)

```
┌ Planning   [Lijst] [Tijdlijn]   Zoom: Dag [Week] Maand   Filter: Alle fasen ▾  [Basislijn ☐] ┐
│ Activiteit                 │ wk2        wk3        wk4        wk5        wk6               │
│ ▾ Installaties             │                                                              │
│   Stopcontacten verwijderen│ ■■🔒                                                          │
│ ▾ Stucwerk                 │   └──┐                                                       │
│   Stucwerk woonkamer       │      ███████→                                                │
│   Droogtijd woonkamer      │             ░░░░░░░░░░░░░~                                   │
│ ▾ Vloeren                  │                          └┐                                  │
│   📦 Levering vloer        │                   ◆~22-01  │                                  │
│   PVC-vloer leggen    ⚠    │                         🔒██████  ← conflict: vóór einde      │
│ ◆ Verhuizing               │                                                ◆ 17-03 (doel 01-03 ┊) │
└──────────────────────────────────────────────────────────────────────────────────────────┘
Klik balk = detailpaneel rechts. Slepen = impactvoorbeeld. Bolletje aan einde naar balk slepen = afhankelijkheid.
```

### 3.4 Planning — mobiel (lijst per week, keten op aanvraag)

```
┌───────────────────────────┐
│ Planning   Filter ▾   🔍   │
│ Week 3 · 12–18 jan        │
│ 🔒 Stukadoor woonkamer  ma│
│    → na: Stopcontacten  ✓ │
│ ☐ Plinten bestellen     wo│
│ Week 4 · 19–25 jan        │
│ 📦~ Levering vloer      do│
│ ⚠ PVC-vloer leggen 🔒   vr│
│ Nog te plannen (4)      › │
└───────────────────────────┘
Activiteit openen → "Keten" toont voorgangers en opvolgers als verticale lijst.
Liggende stand → compacte tijdlijn (alleen lezen).
```

### 3.5 Impactvoorbeeld (sheet/paneel)

```
┌ Stucwerk woonkamer: start 12-01 → 15-01 ───────────────┐
│ Verschuift (3)                                         │
│   Droogtijd woonkamer      26-01 → 29-01              │
│   Schilderen woonkamer     29-01 → 03-02              │
│   Verhuizing (prognose)    14-03 → 17-03              │
│ Conflict (1)                                           │
│   ⚠ PVC-vloer leggen 🔒 02-02 begint vóór einde        │
│     Schilderen (03-02). Wordt niet verplaatst.         │
│ Niet geraakt: 41 activiteiten                          │
│                                                        │
│ [Annuleren]              [Toepassen]                   │
└────────────────────────────────────────────────────────┘
```

### 3.6 Activiteit — detail

```
┌ Stucwerk woonkamer                          [⋯] [✕] ┐
│ Werkzaamheden · Fase Stucwerk · Woonkamer           │
│ Status  Niet gestart → (Kan starten zodra ✓)        │
│ Planning  Automatisch ▾   15-01 → 20-01  (4 werkdgn)│
│ Uitvoerder  Stukadoor Jansen  ☎                     │
│ Afhankelijk van  ✓ Stopcontacten verwijderen        │
│ Daarna          Droogtijd woonkamer (+0)            │
│ Keuzes nodig    —                                   │
│ Checklist  ☐ Vloer afdekken  ☐ Ruimte leeg          │
│ Notities  …                                         │
│ Gekoppeld  2 documenten · 1 afspraak · 3 foto's      │
│ Historie  ▸                                         │
│ [Datum wijzigen] [Vertraging melden] [Afronden]     │
└─────────────────────────────────────────────────────┘
```

### 3.7 Agenda — maand

Maandraster als in Family Planner (week begint maandag, namen in de cellen, meerdaagse balken). Afspraken met tijd als label met tijd; activiteiten als lichte balk in fasekleur; leveringen 📦; mijlpalen ◆; vrije dagen/feestdagen grijs met naam. Tik op dag → dagagenda-sheet.

### 3.8 AI-paneel met voorstellen

```
┌ ✨ Assistent ─────────────────────────────────────┐
│ Jij: De stukadoor begint drie dagen later. Ook   │
│ moeten we vooraf de stopcontacten laten verwijderen.│
│                                                   │
│ AI: Ik stel 3 wijzigingen voor. Door de vertraging│
│ verschuiven 3 activiteiten en ontstaat 1 conflict │
│ met de vloerlegger (vast 02-02).                  │
│ ┌ Voorstel ───────────────────────────────────┐  │
│ │☑ Stucwerk woonkamer start 12-01 → 15-01      │  │
│ │   bron: "begint drie dagen later"            │  │
│ │   ~ aangenomen: werkdagen         [Bewerken] │  │
│ │☑ Nieuw: Stopcontacten veilig laten verwijderen│ │
│ │   Voorbereiding · ruimte: ? · uitvoerder: ?  │  │
│ │☑ Stucwerk wacht op deze voorbereiding        │  │
│ │ Impact: +3 dagen op verhuisprognose  [Details]│ │
│ │ ⚠ Laat elektra afmonteren door een erkend    │  │
│ │   installateur.                               │  │
│ │ [Afwijzen]          [Toepassen (3)]           │  │
│ └───────────────────────────────────────────────┘ │
│ [🎤] [📎] Typ een bericht…                  [➤]   │
└───────────────────────────────────────────────────┘
```

### 3.9 Ruimte

```
┌ Woonkamer · Begane grond  · 32,4 m² (6,0 × 5,4) ──────────────┐
│ Voortgang 3/11 · 1 open keuze · 2 opleverpunten               │
│ [Planning] [Inkoop] [Keuzes] [Opleverpunten] [Archief] [Gegevens] │
│ ▸ Stopcontacten verwijderen ✓                                 │
│ ▸ Stucwerk woonkamer → 15-01                                  │
│ …                                                             │
└───────────────────────────────────────────────────────────────┘
```

## 4. Interactiepatronen

| Patroon | Gedrag |
|---|---|
| Snel toevoegen | Plusknop/`N`; formulier met alleen titel + soort; "Meer velden" klapt uit |
| Afvinken | Vinkje op lijstregel; bij activiteit met opvolgers: toast "2 activiteiten kunnen nu starten" |
| Slepen op tijdlijn | Tijdens slepen schaduwbalken van opvolgers; loslaten = impactvoorbeeld |
| Conflict | Altijd met uitleg "waarom" en 1–3 acties |
| Ongedaan maken | Toast 10 s + permanent in historie (planningswijzigingen) |
| Gelijktijdig bewerken | Bij versieconflict: verschil tonen, "Overnemen en opnieuw opslaan" |
| Leeg scherm | Uitleg + één knop ("Voeg je eerste ruimte toe") |
| Fouten | Nederlands, concreet, met vervolgstap; nooit technische codes |

## 5. Toegankelijkheid

Toetsenbordbediening voor tijdlijn (pijltjes verplaatsen per dag met dezelfde impactvoorbeeld-flow), schermlezerlabels voor balken ("Stucwerk woonkamer, 15 tot 20 januari, berekend"), focusvolgorde, `prefers-reduced-motion`.

## 6. Validatie in Fase 1

Het klikbare prototype toetst vooral: (1) is het Overzicht in 5 seconden te begrijpen, (2) is het impactvoorbeeld duidelijk, (3) werkt de mobiele planning zonder Gantt, (4) is "activiteit met soort" begrijpelijk of willen we aparte knoppen, (5) Ruimtes of Agenda in de tabbalk.
