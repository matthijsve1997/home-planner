# Fase 2 — Eerste bruikbare versie (Release 1): plan

> Status: **voorstel, wacht op akkoord PO.** Opgesteld 10-12-2026, na akkoord op Fase 1.
> Bron: DEVELOPMENT_ROADMAP §2, DATA_MODEL, SECURITY §7, TECHNICAL_ARCHITECTURE.

## 1. Doel

Jullie gebruiken de app met **echte gegevens** van ons huis: samen inloggen, activiteiten met afhankelijkheden vastleggen, uitloop melden met impactvoorbeeld, afspraken in de agenda en een betrouwbare verhuisprognose. Het prototype wordt niet weggegooid: Fase 2 vervangt de localStorage-mock door Supabase achter dezelfde schermen.

## 2. Scope

### In Fase 2

| # | Onderdeel | Toelichting |
|---|---|---|
| 1 | **Database en RLS** | Migraties voor: `projecten`, `projectleden`, `aanmelding_toegestaan`, `vrije_dagen`, `fasen`, `ruimtes`, `activiteiten`, `activiteit_ruimtes`, `afhankelijkheden`, `afspraken`, `contacten`, `activiteitenlog`. RLS in dezelfde migratie, samengestelde FK's `(project_id, id)`, pgTAP-tests per tabel (lid / niet-lid / anoniem / ander project). |
| 2 | **Inloggen op uitnodiging** | E-mail met 6-cijferige code (kopie FP), allowlist afgedwongen in de database, partner uitnodigen vanuit Instellingen. |
| 3 | **Welkom en startset** | Project aanmaken (naam, startdatum, gewenste verhuisdatum) met nieuwbouw-startset: fasen, ruimtes, veelvoorkomende activiteiten en de verhuis-startset met deadlines (B-25). Alles daarna aan te passen. |
| 4 | **Activiteiten bewerken** | Toevoegen, wijzigen, verwijderen (zacht), afhankelijkheden leggen (met cyclusweigering ook in de database), status. Plusknop werkt echt. |
| 5 | **Planning toepassen** | Impactvoorbeeld zoals nu; "Toepassen" in één databasetransactie met versiecontrole ("verouderd → nieuw voorbeeld") en idempotentie. Ongedaan maken binnen de sessie (blijvende historie volgt in Fase 3). |
| 6 | **Agenda en contacten** | Afspraken met tijd of hele dag, gekoppeld aan activiteit/contact; maandraster uit FP; contacten licht (naam, vakgebied, telefoon, e-mail). |
| 7 | **Overzicht met echte data** | Verhuisprognose, "Waarom?", aandacht nodig, deze en volgende week. |
| 8 | **Realtime** | Wijziging van de partner verschijnt zonder verversen (invalidatiesignaal zonder inhoud). |
| 9 | **Export en back-up** | JSON-export van het project; nachtelijke versleutelde back-up (kopie FP-workflow) en één keer herstel geoefend. |
| 10 | **Securitycheck en livegang** | SECURITY §7 doorlopen; daarna productie met echte gegevens, pas na jullie akkoord. |

### Niet in Fase 2 (bewust)

Inkoop, producten en keuzes (Fase 4), AI (Fase 5), documenten en foto's (Fase 6), basislijn en blijvende planningshistorie (Fase 3), tijdlijn verbinden/uitrekken (Fase 3), iCal-feed, meldingen.

## 3. Volgorde en stopmomenten

| Stap | Inhoud | Stopmoment |
|---|---|---|
| 2a | Datamodel-details vastzetten (DATA_MODEL bijwerken), migraties + RLS + pgTAP, inloggen, repository-implementatie op Supabase, welkomstflow | Demo op preview met testproject |
| 2b | Activiteiten bewerken, toepassen in één transactie, agenda, contacten, realtime | Jullie testen op preview |
| 2c | Export, back-up + hersteltest, securitycheck, productie | **Akkoord PO vóór livegang** |

Schatting: 6–8 werkdagen, afhankelijk van reviewmomenten.

## 4. Acceptatiecriteria (meetbaar)

1. Een niet-uitgenodigd e-mailadres kan geen account maken (getest tegen de echte auth-API).
2. pgTAP: voor elke tabel ziet een niet-lid 0 rijen en kan een lid van project A niets in project B lezen of koppelen.
3. Twee ingelogde partners: een wijziging bij de één is binnen 3 s zichtbaar bij de ander zonder verversen.
4. Stucwerk +3 dagen in de echte app geeft hetzelfde voorbeeld als de engine-test, en "Toepassen" schrijft alle datums in één transactie; als de partner intussen iets in die keten wijzigde, verschijnt "verouderd" en een nieuw voorbeeld.
5. Een afhankelijkheid die een cyclus maakt, wordt geweigerd in de UI én in de database (ook bij gelijktijdige inserts).
6. Vaste en bevestigde datums verschuiven nooit zonder expliciete keuze (e2e).
7. Export bevat alle projectdata; back-up ontsleuteld en hersteld in lokale Supabase met dezelfde aantallen rijen.
8. `npm run check`, `npm run db:test`, `npm run test:e2e` (mobiel 390 px en desktop) en `npm run check:bundle` groen.

## 5. Security- en architectuurgevolgen

- Secret key van Supabase alleen in modules met `import "server-only"` (uitnodigen, back-up).
- Geen titels, notities of namen in logs; `activiteitenlog` bevat alleen veldnamen en korte, door de app gemaakte samenvattingen.
- CSP krijgt alleen de Supabase-origin erbij.
- Productie alleen met `--remote=<PROJECT_REF>` en akkoord; migraties zijn niet-destructief.

## 6. Wat jij (PO) moet regelen — geen sleutels in de chat

| Wanneer | Wat |
|---|---|
| Vóór 2a | **Supabase-project** (regio Frankfurt) volgens O2. Let op: Supabase Free staat 2 actieve projecten toe en Family Planner gebruikt die al; opties zijn een tweede organisatie of Pro ($25/mnd). Jouw keuze. |
| Vóór 2a | **Vercel-project** gekoppeld aan `home-planner` (Hobby, gratis). |
| Vóór 2a | **Inlogmail (O6):** advies dezelfde Gmail-SMTP als FP, afzender "Home Planner". |
| 2a | Omgevingsvariabelen in Vercel en `.env.local` (ik lever `.env.example` en een stappenlijst). |
| 2c | Back-up: `age`-sleutelpaar (privésleutel offline) en GitHub-secrets. |

## 7. Open punten

- **O5** tabbalk: Agenda of Ruimtes (na jullie test).
- **O7** AI-gesprekken bewaren: pas relevant in Fase 5.
- **B-27** engine-details bevestigen.
