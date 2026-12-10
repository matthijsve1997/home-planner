# Besluiten, aannames en open beslissingen

> Status per besluit: **Voorgesteld**, **Besloten**, **Vervangen door B-xx**. Niet herschrijven; vervangen. Fase 0 is op 10-12-2026 door de PO goedgekeurd: alle besluiten hieronder met status "Voorgesteld" gelden sindsdien als **Besloten**.

## 1. Besluiten

| # | Besluit | Status | Reden |
|---|---|---|---|
| B-01 | **Modulaire monoliet**: één Next.js-app + Supabase per omgeving; geen microservices/queues | Voorgesteld | Eén ontwikkelaar, gratis tiers, bewezen in FP |
| B-02 | **Stack gelijk aan Family Planner** (Next 16, React 19, TS, Tailwind 4, shadcn, TanStack Query, zod, Temporal, Supabase, Vercel, Anthropic) | Voorgesteld | Kennis en code herbruikbaar; versies controleren bij start |
| B-03 | **Eigen repository, database en deployment**; FP alleen als alleen-lezen referentie; patronen kopiëren, geen gedeelde packages | Voorgesteld | Geen koppeling, geen risico voor FP |
| B-04 | **Nederlands in code-identifiers voor domeinbegrippen**, Engels voor technische laagnamen en framework-conventies (CLAUDE.md-tabel); commits in het Nederlands | Voorgesteld | Taaleis PO; wijkt bewust af van FP |
| B-05 | **Eén `activiteiten`-tabel met `soort`** (taak, werkzaamheden, voorbereiding, wachttijd, levering, mijlpaal); afspraken, keuzes, producten, opleverpunten apart | Voorgesteld | Eén planningsmodel, eenvoudige afhankelijkheden, levering kan werk blokkeren |
| B-06 | **Alleen einde-begin-afhankelijkheden met wachttijd** (werk- of kalenderdagen) | Voorgesteld | Dekt particuliere praktijk; SS/FF/SF later toe te voegen |
| B-07 | **Planningsengine puur TS, alleen vooruit schuiven, alleen impactgebied herberekenen, vaste en bevestigde datums nooit stil verplaatsen** | Voorgesteld | Voorspelbaar; voorkomt ongemerkte tijdnood |
| B-08 | **Opgeslagen datums zijn leidend**; de engine rekent bij wijzigingen, niet bij elk openen; achterstand wordt gesignaleerd en bewust bijgewerkt | Voorgesteld | "Niets verandert ongezien" |
| B-09 | **AI-voorstellen server-side opgeslagen** (`ai_voorstellen`), wijkt af van FP D-47 | Voorgesteld | Meer-entiteit-acties met verwijzingen, deels toepassen, verouderd-detectie, idempotentie, historie |
| B-10 | **AI zonder schrijf-tools**: lees-tools + simulatie; eindantwoord als structured output; eigen tool-loop, geen framework/Managed Agents | Voorgesteld | Controle, privacy, geen extra dienst; geforceerde tool_choice niet beschikbaar op huidige modellen |
| B-11 | **AI-model standaard Claude Sonnet 5.5** (`claude-sonnet-5-5`), configureerbaar per taak; Haiku 5.5 na eval voor goedkope vragen; geen automatische modelwissel | Voorgesteld | Kwaliteit/kosten; consistent met FP D-46 |
| B-12 | **AI-budget € 5/maand hard in de app** met reservering per stap (kopie FP), plus Console-limiet | Voorgesteld | Voorspelbare kosten, ook bij gelijktijdige verzoeken |
| B-13 | **Gantt: onze engine rekent, component toont.** Spike SVAR React Gantt (MIT) in Fase 1; terugval eigen tijdlijn. Geen betaalde licentie | Voorgesteld | Gratis, onderhouden; PRO-functies leveren we zelf |
| B-14 | **Mobiel geen Gantt in staande stand**; lijst per week + keten + agenda | Voorgesteld | Opdracht en UX-principe |
| B-15 | **Samengestelde FK's `(project_id, id)`** voor alle koppelingen | Voorgesteld | Cross-project koppelen onmogelijk, ook bij fouten |
| B-16 | **Geen bestellingentabel in MVP**; bestelvelden op product, levering groepeert | Voorgesteld | Minder entiteiten, zelfde nut |
| B-17 | **Alternatieven = keuze met opties**, geen aparte productvarianten | Voorgesteld | Eén mechanisme |
| B-18 | **Modules als `projecten.modules` jsonb + `moduleActief()`**; uitschakelen verbergt, verwijdert nooit; producten en keuzes beïnvloeden alleen signalen, nooit datums | Voorgesteld | Geen feature-flagframework; planning breekt niet |
| B-19 | **Financiën standaard uit, niet ontworpen tot verzoek**; geld als `bigint` centen; toekomstig één post met stadia tegen dubbel tellen | Voorgesteld | Opdracht |
| B-20 | **Prototype in de echte app-structuur met repository-interface + mock** (FP D-14/D-22) | Voorgesteld | Geen weggooiwerk |
| B-21 | **Roadmap: engine-kern in Fase 1, afhankelijkheden in Release 1; inkoop/keuzes vóór AI** (zie O4) | Voorgesteld | Snellere echte waarde |
| B-22 | **Preview-deploys met mock-data**; databasetests lokaal en in CI; één Supabase-productieproject | Voorgesteld | Free-limiet van 2 projecten (zie O2) |
| B-23 | **Back-up van database én bestanden** (FP-workflow + storage-export) | Voorgesteld | Documenten zijn hier blijvend, anders dan in FP |
| B-25 | **Verhuisplanning als vaste fase "Verhuizing" in hetzelfde project** met verhuis-startset en deadlines relatief aan de doelverhuisdatum; geen apart project of aparte module | Besloten (PO, 10-12-2026) | Afbouwketen en verhuistaken bepalen samen de verhuisdatum; geen extra navigatie |
| B-24 | **Geen opgeslagen AI-gesprekken** standaard (zie O7) | Voorgesteld | Privacy, eenvoud |
| B-26 | **Eigen tijdlijn i.p.v. SVAR React Gantt** (vervangt de spike-keuze in B-13; "engine rekent, component toont" blijft) | Besloten (PO, 10-12-2026) | Spike 10-12-2026: SVAR werkt met React 19/Next 16 en slepen is te onderscheppen, maar heeft geen Nederlandse vertaling, laadt lettertypen van `cdn.svar.dev` (botst met onze CSP), rekent in JS-`Date`, toont duur in kalenderdagen, is op 390 px onbruikbaar en voegt ± 37 kB gzip + 16 pakketten toe. De eigen tijdlijn (± 350 regels) doet slepen → impactvoorbeeld, toetsenbord, fasekleuren, vrije dagen, doelverhuisdatum en mobiel horizontaal scrollen zonder extra dependency |
| B-27 | **Engine-details:** vertraging op automatische activiteit = `niet_eerder_dan`; zelf een datum kiezen maakt een automatische activiteit handmatig; wachten in werkdagen telt vanaf de eerste werkdag na het eind; "Kan starten" niet voor levering, mijlpaal en wachttijd | Voorgesteld (Fase 1) | Uitvoering van SCHEDULING_ENGINE §4 |
| B-28 | **Next.js 16.5.1** i.p.v. 16.4.4 | Uitgevoerd (Fase 1) | `npm audit`: 7 beveiligingsadviezen voor 16.0.0–16.4.4 |

## 2. Aannames

Zie [PRODUCT_REQUIREMENTS.md §2](PRODUCT_REQUIREMENTS.md) (A1–A8). Kort: twee gelijke beheerders, één project, ma–vr + NL-feestdagen, planning op dagniveau, geen werkkalender per uitvoerder, geen offline bewerken, bestaande accounts bij Supabase/Vercel/Anthropic/GitHub.

## 3. Open beslissingen (alleen wat het ontwerp wezenlijk raakt)

### O1 — Is de oplevering van de woning al geweest? ✅ Beantwoord (PO, 10-12-2026)
- **Waarom het uitmaakt:** opleverpunten (met foto) zijn rond de oplevering tijdkritisch.
- **Advies was:** als de oplevering nog moet komen: opleverpunten naar Release 1. Anders Fase 6.
- **Antwoord PO:** de oplevering is al geweest. **Opleverpunten blijven P1 in Fase 6** (vastleggen en opvolgen van nog openstaande punten).

### O2 — Waar draait de Home Planner-database? ✅ Beantwoord (PO, 10-12-2026)
- **Feit:** Supabase Free staat 2 actieve projecten toe; FP gebruikt er 2.
- **Opties:** (a) FP-testproject pauzeren en FP lokaal testen (gratis, raakt FP-omgeving); (b) aparte Supabase-organisatie op naam van de partner (gratis, voorwaarden checken); (c) Supabase Pro ($25/mnd, extra project ± $10).
- **Antwoord PO:** "Supabase regel ik wel." De PO zorgt vóór Fase 2 voor een Supabase-project (regio Frankfurt) voor Home Planner. Claude raakt de Family Planner-projecten niet aan. Fase 1 heeft geen database nodig.

### O3 — Repository aanmaken ✅ (PO akkoord 10-12-2026)
- **Advies:** privé repo `matthijsve1997/home-planner`; Fase 0-documenten als eerste commit. Tot dan staan de documenten in de projectbestanden.

### O4 — Volgorde: inkoop/keuzes vóór of na de AI? ✅ Beantwoord (PO, 10-12-2026)
- **Advies:** inkoop en keuzes eerst (deterministisch, snel nuttig, meer context voor de AI).
- **Antwoord PO:** akkoord: Fase 4 inkoop en keuzes, Fase 5 AI (B-21).

### O5 — Ruimtes of Agenda in de mobiele tabbalk?
- **Advies:** Agenda (dagelijks gebruik); beslissen na het prototype.

### O6 — Inlogmail
- **Advies:** dezelfde Gmail-SMTP als FP (afzendernaam "Home Planner"); later Resend met eigen domein. Geen kosten.

### O7 — AI-gesprekken bewaren?
- **Advies:** nee (zoals FP); voorstellen en hun toepassing worden wel vastgelegd.

## 4. Externe configuratie die de PO zelf regelt (geen secrets in de chat)

Vanaf Fase 2: Supabase-project (Frankfurt) volgens O2; Vercel-project gekoppeld aan de repo; SMTP-instellingen; omgevingsvariabelen in Vercel; back-upsleutel (`age`) en GitHub-secrets. Vanaf Fase 5: Anthropic-werkruimte "Home Planner" met bestedingslimiet en eigen API-sleutel. Draaiboek per fase volgt (FP OPERATIONS §6 als voorbeeld).

## 5. Log

- 10-12-2026 — Fase 0 opgeleverd (Claude): onderzoek, ontwerp en 16 documenten. Wacht op review PO.
- 10-12-2026 — **PO keurt Fase 0 goed** ("Verder prima"), met toevoeging verhuisplanning (B-25). Alle besluiten B-01 t/m B-24 gelden als Besloten tenzij later vervangen. O3: privé repo `home-planner` akkoord; aangemaakt door de PO.
- 10-12-2026 — PO akkoord op O4 (inkoop/keuzes vóór AI). Verhuisketen (wat bepaalt de verhuisprognose) toegevoegd aan Release 1 (C12).
- 10-12-2026 — **PO keurt Fase 1 goed** ("Akkoord"). Plan Fase 2 voorgelegd in [fase-2/PLAN.md](fase-2/PLAN.md).
- 10-12-2026 — PO akkoord op B-26: eigen tijdlijn houden. DHTMLX Gantt (Standard, MIT) eventueel later als spike van maximaal een halve dag, als balken verbinden of eind uitrekken op desktop nodig blijkt.
- 10-12-2026 — Fase 1 (klikbaar prototype) opgeleverd op branch `feat/fase-1-prototype`; wacht op test en akkoord PO. Gantt-spike afgerond (B-26).
- 10-12-2026 — PO beantwoordt O1 (oplevering al geweest → opleverpunten in Fase 6) en O2 (PO regelt Supabase zelf).
