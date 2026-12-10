# Ontwikkelroadmap

> Voorstel Fase 0. Elke fase eindigt met samenvatting, testresultaten en **wachten op akkoord**. Schattingen zijn in werkdagen met Claude Code, ruwe orde van grootte.

## 1. Wat ik aan de oorspronkelijke roadmap verander

| Origineel | Voorstel | Waarom |
|---|---|---|
| Fase 1 prototype met mock-data, Fase 2 backend | Prototype **in de echte app-structuur** met een repository-interface (FP D-14/D-22) | Geen weggooiwerk; Fase 2 vervangt alleen de mock door Supabase |
| Planningsengine pas in Fase 3 | **Kern van de engine al in Fase 1** (puur TS, met tests) en persistente afhankelijkheden in Fase 2 | De planning is de ruggengraat; een "bruikbare" Fase 2 zonder afhankelijkheden vervangt onze spreadsheet niet. De engine heeft geen database nodig, dus kan vroeg |
| Fase 4 AI, Fase 5 inkoop en keuzes | **Fase 4 inkoop, leveringen en keuzes; Fase 5 AI** | Deterministisch, snel te bouwen en direct nuttig tijdens de afbouw; de AI wordt daarna slimmer omdat er meer data is. (Alternatief: AI eerst — zie open beslissing O4) |
| Spraak, screenshots in Fase 7 | **In de AI-fase** | Werkende code in FP; weinig extra werk |
| Opleverpunten in Fase 6 | Ongewijzigd: Fase 6 | Oplevering is al geweest (O1) |
| Fase 8 financiën | Ongewijzigd: alleen op expliciet verzoek | |

## 2. Fasen

### Fase 0 — Discovery en ontwerp ✅ (goedgekeurd 10-12-2026)

### Fase 1 — Klikbaar prototype in de echte app-structuur (± 4–6 dagen)

- Repo opzetten (kopie FP-basis: Next 16, Tailwind, shadcn, lint/test/CI, CSP), Nederlandse teksten centraal.
- App-shell: zijbalk desktop, tabbalk + plusknop + AI-knop mobiel.
- Schermen met **duidelijk gelabelde fictieve data** ("Voorbeeldproject — fictief"): Overzicht, Planning (lijst + tijdlijn), Agenda (maand/week/lijst, uit FP), Ruimtes + ruimtepagina, activiteit-detail, impactvoorbeeld, AI-paneel met nagebootste voorstellen.
- `src/domain/planning` v1: kalender, rekenregels, automatisch/handmatig/vast, cycli, conflicten, simulatie, met unit-tests (voorbeeld uit de opdracht).
- Gantt-spike (max. 1 dag): SVAR MIT vs. eigen tijdlijn → besluit.
- Repository-interface + mock (localStorage) zodat alles klikbaar en "persistent" in de browser is.
- **Toetsen met PO en partner** op telefoon en laptop (UX_CONCEPT §6).

### Fase 2 — Eerste bruikbare versie (Release 1) (± 6–8 dagen)

- Supabase-project (geregeld door PO, O2), migraties: projecten, projectleden, allowlist, ruimtes, fasen, vrije dagen, activiteiten, activiteit_ruimtes, afhankelijkheden, afspraken, contacten, activiteitenlog; RLS + pgTAP.
- Inloggen op uitnodiging, partner uitnodigen, welkomstflow met nieuwbouw-startset.
- Persistente activiteiten met afhankelijkheden en de engine (voorbeeld + toepassen in één transactie, versiecontrole).
- Agenda met afspraken + activiteiten; contacten (licht).
- Overzicht met echte data en verhuisprognose.
- **Verhuisplanning** (B-25): fase Verhuizing, verhuis-startset met deadlines, `uiterlijk op`-conflict, verhuisketen bij "Waarom?".
- Realtime-invalidatie; JSON-export; back-up-workflow + hersteltest.
- Securitycheck (SECURITY §7) → **productie, echte gegevens**.

### Fase 3 — Planning verdiept (± 4–5 dagen)

- Tijdlijn-interactie compleet: slepen/uitrekken/verbinden met impactvoorbeeld, zoom, toetsenbord.
- Planningswijzigingen ongedaan maken; basislijn; "kan eerder"-voorstellen; "achterstand bijwerken".
- Mobiele liggende tijdlijn (alleen lezen), keten-weergave.
- Mijlpalen-overzicht; conflictafhandeling op Overzicht.
- Uitgebreide engine-tests (property-based, prestaties).

### Fase 4 — Inkoop, leveringen en keuzes (± 4–5 dagen)

- Producten (levenscyclus, link, afbeelding, al in bezit), leveringen als activiteit met producten, "nodig op", leverconflicten.
- Keuzes met opties, "nodig vóór", besluiten → product/activiteit.
- Moduleconfiguratie in Instellingen (aan/uit met regels uit IA §5).
- Contacten uitgebreid (koppelingen).

### Fase 5 — AI-assistent (± 6–8 dagen)

- Provider + budget (kopie FP), tool-loop, lees-tools, `simuleerPlanningswijziging`, `interpreteerDatum`.
- Voorstellen (tabel, validatie, kaart, deels toepassen, idempotent, verouderd).
- Invoer: tekst, plakken, spraak, screenshots/foto's (quarantaine-extractie).
- AI-planvoorstel voor een ruimte/het project.
- Eval-set, injectietests, kostenmeting; echte proefvragen na akkoord.

### Fase 6 — Documenten, foto's en oplevering (± 4–5 dagen)

- Storage-bucket, uploaden, camera, koppelingen, archief, voortgangsfoto's per ruimte.
- Opleverpunten (als nog niet gedaan) met afdrukweergave voor de aannemer.
- Historie-weergave (activiteitenlog) per record en project.
- Bestanden-back-up en ZIP-export.

### Fase 7 — AI uitgebreid (op behoefte)

PDF-offertes en orderbevestigingen uitlezen naar product/levering-voorstellen, documentanalyse, weekoverzicht, betere planvoorstellen, eventueel Haiku voor goedkope vragen.

### Fase 8 — Financiën (alleen op verzoek)

Ontwerp eerst; zie DATA_MODEL §7.

### Fase 9 — Integraties en verfijning

iCal-feed (en daarmee FP-koppeling), meldingen/herinneringen (Web Push, FP-patroon), productgegevens uit URL, kritiek pad, PWA-verbeteringen, prestaties, digitaal huisdossier (garanties, handleidingen, onderhoud).

## 3. Indicatieve tijdlijn

| Week | Fase |
|---|---|
| 1 | Fase 1 prototype + engine v1 |
| 2–3 | Fase 2 → **Release 1 in gebruik** |
| 3–4 | Fase 3 |
| 4–5 | Fase 4 |
| 5–7 | Fase 5 (AI) |
| daarna | Fase 6, 7, 9 naar behoefte |

De echte doorlooptijd hangt af van de reviewmomenten; de schattingen gaan uit van snelle feedback.
