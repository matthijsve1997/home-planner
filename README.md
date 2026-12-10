# Home Planner

Privé webapplicatie waarmee wij (twee bewoners) de afbouw, verbouwing, inrichting en tuinaanleg van onze nieuwbouwwoning plannen en coördineren. Eén plek voor werkzaamheden, planning, afspraken, ruimtes, producten, leveringen, keuzes, documenten en opleverpunten, met een AI-assistent die voorstellen doet en nooit zelf iets wijzigt.

**Status:** Fase 1 (klikbaar prototype met fictieve voorbeelddata) opgeleverd; wacht op test en akkoord. Zie [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md).

## Kern in één alinea

De planning is de ruggengraat: alles wat op een tijdlijn hoort (werkzaamheden, eigen klussen, voorbereidingen, wachttijden, droogtijden, leveringen en mijlpalen) is één soort record, een **activiteit**, met afhankelijkheden. Een deterministische planningsengine in TypeScript berekent wat er verschuift als iets uitloopt, toont dat vooraf en verplaatst nooit stilzwijgend een vaste of bevestigde afspraak. Afspraken met een tijdstip, producten, keuzes en opleverpunten zijn eigen entiteiten die aan activiteiten en ruimtes gekoppeld worden. Financiën zijn optioneel en staan standaard uit.

## Techniek

Next.js 16 · React 19 · TypeScript · Tailwind 4 + shadcn/ui · Supabase (Postgres, Auth met e-mailcode, RLS, Storage, Realtime als invalidatiesignaal) · Vercel · Anthropic API · PWA. Patronen hergebruikt uit Family Planner (alleen als referentie, geen koppeling). Zie [docs/TECHNICAL_ARCHITECTURE.md](docs/TECHNICAL_ARCHITECTURE.md).

## Documentatie

| Document | Inhoud |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Werkafspraken en conventies voor Claude Code |
| [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md) | Huidige fase, besluiten, open punten, volgende stap |
| [docs/COMPETITOR_ANALYSIS.md](docs/COMPETITOR_ANALYSIS.md) | Concurrentieonderzoek en vergelijkingsmatrix |
| [docs/PRODUCT_REQUIREMENTS.md](docs/PRODUCT_REQUIREMENTS.md) | Productspecificatie, prioriteiten, MVP, buiten scope |
| [docs/USER_JOURNEYS.md](docs/USER_JOURNEYS.md) | Belangrijkste gebruikersreizen |
| [docs/INFORMATION_ARCHITECTURE.md](docs/INFORMATION_ARCHITECTURE.md) | Navigatie, schermen, modules |
| [docs/UX_CONCEPT.md](docs/UX_CONCEPT.md) | Ontwerpprincipes en tekstuele wireframes |
| [docs/TECHNICAL_ARCHITECTURE.md](docs/TECHNICAL_ARCHITECTURE.md) | Stack, lagen, repo-structuur, deployment, back-up, tests |
| [docs/DATA_MODEL.md](docs/DATA_MODEL.md) | Conceptueel datamodel en RLS |
| [docs/SCHEDULING_ENGINE.md](docs/SCHEDULING_ENGINE.md) | Planningsengine en Gantt-strategie |
| [docs/AI_ARCHITECTURE.md](docs/AI_ARCHITECTURE.md) | AI-assistent, tools, voorstellen, kosten |
| [docs/SECURITY.md](docs/SECURITY.md) | Beveiliging en privacy |
| [docs/MVP_BACKLOG.md](docs/MVP_BACKLOG.md) | Backlog met acceptatiecriteria |
| [docs/DEVELOPMENT_ROADMAP.md](docs/DEVELOPMENT_ROADMAP.md) | Fasering en volgorde |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Besluiten, aannames en open beslissingen |

## Starten

Vereist Node.js 24 (22 werkt ook).

```
npm install
npm run dev          # http://localhost:3000 — fictief voorbeeldproject, opgeslagen in de browser
npm run check        # lint + typecheck + unit-tests
npm run test:e2e     # Playwright, mobiel (390 px) en desktop
```

Het prototype heeft geen database, accounts of AI nodig en praat met geen enkele externe dienst. "Voorbeeld opnieuw beginnen" staat onder Instellingen.

Testen op de telefoon kan via een Vercel-preview: importeer de repo in Vercel (Hobby, gratis), zonder omgevingsvariabelen. Elke push naar een branch krijgt een eigen preview-URL.
