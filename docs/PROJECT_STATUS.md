# Projectstatus

**Bijgewerkt:** 10-12-2026
**Huidige fase:** Fase 1 — Klikbaar prototype: **opgeleverd, wacht op test en akkoord van de PO.** Branch `feat/fase-1-prototype`.
**Vorige fase:** Fase 0 — Discovery en ontwerp, goedgekeurd 10-12-2026 (met verhuisplanning, B-25).

## Fase 1 — wat er staat

- **Repo-basis** overgenomen uit Family Planner (alleen gekopieerd): Next.js 16.5.1, React 19, Tailwind 4, shadcn/ui, ESLint, Prettier, Vitest, Playwright, CSP en beveiligingsheaders, PWA-basis, CI-workflow. Alle UI-teksten in `src/lib/teksten.ts`.
- **Planningsengine** (`src/domain/planning`, puur TypeScript): werkkalender met NL-feestdagen en vrije periodes, einde-begin-afhankelijkheden met wachttijd, planningswijzen (automatisch/handmatig/vast), alleen vooruit schuiven, "kan eerder" + naar voren halen, "ook verplaatsen", cycli met pad, conflicten (alle codes uit §4.7), afgeleide status, oorzaakketen en verhuisketen ("Waarom?"). Rekent alleen het impactgebied door.
- **Schermen** met fictief voorbeeldproject (datums rond vandaag, opgeslagen in de browser): Overzicht (verhuisblok met "Waarom?"), Planning (lijst per week of fase), Tijdlijn (eigen, met slepen), Agenda (lijst), Ruimtes, Assistent (nagebootst, geen AI), Meer, Instellingen (thema, voorbeeld herstellen). Activiteitdetail en impactvoorbeeld als paneel (mobiel: sheet).
- **Gantt-spike:** SVAR React Gantt getest en afgevallen ten gunste van de eigen tijdlijn (B-26).

## Testresultaten (10-12-2026)

- `npm run check`: lint, typecheck en 60 unit-tests groen, waaronder het stukadoorvoorbeeld (precies de keten verschuift, "Tuin bestraten" niet), vaste vloerlegger → conflict, property-test (300 willekeurige grafen: niets buiten het impactgebied verschuift, nooit naar voren, vast nooit), en prestatie: 500 activiteiten / 1.000 afhankelijkheden in ± 5 ms (eis < 50 ms; CI-runner haalde met Temporal 74 ms, daarom rekent de werkkalender nu met dagnummers).
- `npm run test:e2e`: 22 tests groen op mobiel (390 × 844) en desktop (1440 × 900): alle schermen zonder horizontaal scrollen en zonder consolefouten; uitloop → impactvoorbeeld → annuleren/toepassen; assistent-voorstel afwijzen wijzigt niets; "Waarom?"-keten.
- Niet getest: echte telefoons (iOS Safari), schermlezer, donker thema in detail.

## Afwijkingen van het plan

- Detail en impactvoorbeeld openen als paneel zonder eigen URL (IA §3 vraagt `/planning/[id]`). Komt in Fase 3 met de echte data.
- Agenda is in het prototype een lijst; het maandraster uit FP volgt in Fase 3.
- Nieuwe records toevoegen (plusknop) kan nog niet; de plusknop opent "Wat is er veranderd?".

## Open punten

O5 tabbalk (Ruimtes of Agenda; na de test) · O6 inlogmail · O7 AI-gesprekken bewaren · B-27 bevestigen. Details in [DECISIONS.md](DECISIONS.md).

## Aanbevolen volgende acties

1. PO en partner testen het prototype op telefoon en laptop (zie README "Starten"), met de vragen uit UX_CONCEPT §6.
2. PO besluit over O5 (B-26 eigen tijdlijn is besloten).
3. Daarna Fase 2-plan: Supabase-project (PO, O2), accounts, RLS en de eerste echte tabellen.

## Locatie documenten

Privé repository `matthijsve1997/home-planner`.
