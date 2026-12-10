# Technische architectuur

> Voorstel Fase 0 (10-12-2026). Gebaseerd op inspectie van Family Planner (commit `0d95f9a`, 11-11-2026), alleen gelezen.

## 1. Inspectie Family Planner (FP)

Repository `matthijsve1997/family-planner` (privé). In productie sinds 03-11-2026; ± 340 bestanden, 29 migraties, 26 pgTAP-testbestanden, Vitest- en Playwright-tests, CI in GitHub Actions.

### 1.1 Wat er echt is (geverifieerd in de code)

| Onderwerp | Bevinding | Waar |
|---|---|---|
| Stack | Next.js 16.4 (App Router, `cacheComponents`), React 19.3, TS strict, Tailwind 4, shadcn/radix, vaul, TanStack Query 5, zod 4, `temporal-polyfill`, `rrule-temporal`, `@anthropic-ai/sdk`, `web-push` | `package.json` |
| Auth | Supabase e-mail OTP (6 cijfers), **alleen op uitnodiging afgedwongen in de database** (trigger op `auth.users` + `admin_allow_signup`) | `supabase/migrations/20261102180000_invite_only_signups.sql` |
| Huishouden | `households`, `household_members`, `profiles`, `audit_log`; helpers `private.is_member/is_admin/my_member_id`; `bootstrap_household` | `20261102120000_households.sql` |
| RLS | Op elke tabel, getest met pgTAP; security-hardening-migratie | `supabase/tests/*` |
| Optimistische concurrency | `version`-kolom, `update_event(p_expected_version)`, aparte foutcode voor verouderde bewerking | `20261102160000_event_editing.sql`, `20261103140000_stale_edit_error_code.sql` |
| Realtime | Broadcast van invalidatiesignalen zonder inhoud; clients halen opnieuw op | `20261102140000_realtime.sql`, `src/data/realtime-sync.tsx` |
| Datalaag | `PlannerRepository`-interface met mock- en Supabase-implementatie + TanStack Query-hooks | `src/data/*` |
| Tijd | `src/domain/time` (Temporal), week begint maandag, DST-getest | `src/domain/time/*` |
| Feestdagen | NL-feestdagen berekend (Pasen-algoritme), groepen officieel/bekend | `src/domain/holidays/nl.ts` |
| Agenda-UI | Eigen maandraster met labels in dagcellen, dagagenda, formulier, "niet opslaan?"-bewaker | `src/components/calendar/*`, `src/domain/events/month-layout.ts` |
| Shell | Tabbalk, plusknop (quick-add), toast, thema, service worker | `src/components/shell/*`, `public/sw.js` |
| AI | **Alleen extractie met structured output** (`messages.parse` + zod), geen tool use; voorstellen leven in de client (geen `ai_proposals`-tabel, D-47); bestanden: foto's verkleind op de telefoon, PDF ≤ 4 MB, bytecontrole; spraak via Web Speech API met terugval naar dicteren; nep-provider voor tests | `src/server/ai/*`, `src/domain/ai/*`, `src/components/ai/*` |
| AI-budget | `ai_usage` met **reservering vóór elke aanroep** (`ai_reserve_budget`/`ai_settle_usage`), slot per huishouden, 1 USD = 1 EUR, hard plafond via env, 20 verzoeken/uur | `20261107100000_ai_usage.sql`, `src/domain/ai/pricing.ts` |
| Export/verwijderen | JSON + ICS export, account/huishouden verwijderen | `20261103130000_export_and_delete.sql`, `src/domain/export` |
| Back-up | Nachtelijke GitHub Action: `pg_dump` → `age`-versleuteling → artefact (30 dagen); hersteltest-script | `.github/workflows/backup.yml`, `scripts/backup*.{sh,mjs}` |
| Security-headers | Strikte CSP, HSTS, `frame-ancestors 'none'`, noindex, Permissions-Policy microfoon alleen self | `next.config.ts` |
| Bundelcontrole | Script dat controleert dat geen server-secrets in de clientbundel staan | `scripts/check-client-bundle.mjs` |
| Push | Web Push met VAPID, `notifications`-tabel als idempotentiesleutel | `src/server/push/*` |
| Omgevingen | Twee Supabase-projecten (productie + test) op Free; Vercel Production ↔ productie, Preview ↔ test | `OPERATIONS.md §6` |

### 1.2 Wat níet (of anders) bestaat

- **Geen AI-tool use / tool-loop** en geen deterministische `resolve_date`-functie: de datumuitleg zit in het systeemprompt. Voor Home Planner moet de tool-loop nieuw gebouwd worden.
- **Geen `ai_proposals`-tabel** (bewust, D-47). Home Planner heeft meer-entiteit-voorstellen met onderlinge verwijzingen; zie [AI_ARCHITECTURE.md §6](AI_ARCHITECTURE.md) voor de afweging.
- **Geen Gantt/tijdlijn, geen afhankelijkheden, geen planningsengine.** Volledig nieuw.
- **Geen Storage voor documenten** buiten receptfoto's (bucket + policies bestaan als patroon).
- **Geen iCal-feed** (ontworpen, niet gebouwd).
- **pg_cron-tick**: ontworpen; deels gebruikt voor opruimtaken.
- FP-documentatie schrijft code en commits in het **Engels**; Home Planner wijkt hier bewust af (Nederlands).

### 1.3 Hergebruik: aanpak per onderdeel

"Kopiëren" = bewust overnemen en aanpassen in de nieuwe repo (met vermelding in de commit). Geen gedeeld package, geen gedeelde database.

| Onderdeel | Besluit | Toelichting |
|---|---|---|
| Projectopzet (Next 16-config, CSP, ESLint/Prettier, Vitest/Playwright-config, CI-workflow) | **Kopiëren** | Bewezen; CSP-origins aanpassen |
| Inlogflow (OTP, `safe-next-path`, sessie-proxy) | **Kopiëren** | Teksten aanpassen |
| Alleen-op-uitnodiging (trigger + allowlist) | **Kopiëren**, hernoemen naar project | Kernbeveiliging |
| Huishouden → **project + projectleden** | **Patroon kopiëren** | Geen kinderen, wand, agenda-zichtbaarheid; daardoor veel eenvoudiger |
| RLS-helpers + pgTAP-opzet | **Kopiëren** (`private.is_projectlid`) | |
| Optimistische concurrency (`version`, foutcode) | **Kopiëren** als generiek patroon | Voor activiteiten, afspraken, producten, keuzes |
| Realtime-invalidatie | **Kopiëren** | Kanaal `project:{id}` |
| `PlannerRepository` + mock + TanStack Query | **Patroon kopiëren** | Mock-implementatie maakt Fase 1 direct herbruikbaar |
| `src/domain/time`, `nl.ts`-feestdagen | **Kopiëren** | Uitbreiden met werkdagkalender |
| Maandraster, dagagenda, event-formulier, draft-guard | **Kopiëren en aanpassen** | Maandweergave is expliciet gewenst |
| Shell (tabbalk, quick-add, toast, thema, SW) | **Kopiëren en aanpassen** | Plus zijbalk voor desktop (nieuw) |
| AI-provider, prijs-/budgetmodule, `ai_usage`-functies | **Kopiëren** | Uitbreiden met tool-loop |
| AI-bestanden (verkleinen, bytecontrole), spraak (`use-speech.ts`) | **Kopiëren** | Daardoor spraak en screenshots al in de eerste AI-fase |
| AI-voorstelkaarten, dubbelcontrole | **Patroon** | Generaliseren naar acties |
| Export, back-up-workflow, hersteltest | **Kopiëren** | Tabellenlijst aanpassen |
| Push/meldingen | **Later** (P2) | Patroon klaar |
| Wandscherm, maaltijden, AH, verjaardagen, kinderen, zichtbaarheid | **Niet** | Niet relevant |

**Koppeling met FP (P2):** alleen via een iCal-feed die FP als extern abonnement leest, of andersom. Nooit gedeelde tabellen. Zo ontstaan geen synchronisatielussen.

## 2. Stack (besluit-voorstel)

| Laag | Keuze | Alternatief overwogen | Waarom |
|---|---|---|---|
| Framework | Next.js 16 (App Router) + React 19 + TS strict | Vite SPA + API | Zelfde als FP; één codebase; server actions houden secrets server-side |
| UI | Tailwind 4 + shadcn/ui (Radix) + vaul + lucide | MUI | Lichtgewicht, aanpasbaar, bekend |
| Servercache | TanStack Query 5 | SWR | FP-patroon, optimistic updates |
| Validatie | zod 4 | valibot | FP, AI-schema's |
| Tijd | `temporal-polyfill` | date-fns-tz | FP D-19; PlainDate is precies wat planning nodig heeft |
| Database/Auth/Storage/Realtime | Supabase (Postgres 17, Frankfurt) | Neon + Auth.js + S3 | Eén dienst, RLS, FP-ervaring |
| Hosting | Vercel Hobby, regio fra1 | Netlify, Cloudflare | FP-ervaring; niet-commercieel gebruik toegestaan |
| AI | Anthropic API, `@anthropic-ai/sdk` | OpenAI | Voorkeur PO; FP-ervaring; tool use + structured output |
| Gantt | Zie [SCHEDULING_ENGINE.md §8](SCHEDULING_ENGINE.md): SVAR React Gantt (MIT) als weergave, na spike; terugval eigen tijdlijn | DHTMLX (GPL/commercieel), Bryntum (commercieel), frappe-gantt, gantt-task-react (onderhouden tot 2022) | Gratis, onderhouden (2.8.5, 04-12-2026); onze engine rekent, de component toont |
| Tests | Vitest, Playwright, pgTAP | Jest | FP |

Versies worden bij de start van Fase 1 opnieuw gecontroleerd (`npm view`), niet nu vastgezet.

## 3. Applicatiearchitectuur

**Modulaire monoliet** met strikte lagen:

```
UI (src/app, src/components)            React; geen businesslogica
   │  Server Actions / Route Handlers    invoer valideren (zod), actor bepalen
   ▼
Diensten (src/server/<module>)          autorisatie, transacties, orkestratie, activiteitenlog
   │                    │
   ▼                    ▼
Domein (src/domain)     Data-toegang (src/data/supabase, SQL-functies)
puur TS, geen I/O       Supabase-client met gebruikers-JWT ⇒ RLS
   ▲
AI (src/server/ai)      tools roepen dezelfde diensten aan; provider achter interface
```

- **Planningsengine** `src/domain/planning`: pure functies (`berekenPlanning`, `simuleerWijziging`, `vindCycli`, `detecteerConflicten`). Input = activiteiten + afhankelijkheden + werkdagkalender; output = datums, conflicten, diff. Geen database, klok of AI.
- **Toepassen van planningswijzigingen** gebeurt server-side: dienst laadt de projectplanning, roept de engine aan, vergelijkt versies, schrijft alle gewijzigde activiteiten in **één databasefunctie/transactie** (`pas_planningswijziging_toe`) en legt een terugdraaibare `planningswijziging` vast.
- **Client** berekent hetzelfde voorbeeld lokaal (zelfde pure engine) voor directe feedback; de server rekent bij opslaan opnieuw en is leidend.

## 4. Repositorystructuur

```
home-planner/
├─ CLAUDE.md · README.md · docs/
├─ src/
│  ├─ app/
│  │  ├─ (app)/overzicht · planning · agenda · ruimtes · inkoop · keuzes ·
│  │  │        opleverpunten · archief · contacten · assistent · instellingen
│  │  ├─ inloggen/ · welkom/
│  │  └─ api/ical/[token]/route.ts   (P2)
│  ├─ components/ui · shell · planning · agenda · ruimtes · ai · …
│  ├─ domain/
│  │  ├─ tijd/           (Temporal-helpers, uit FP)
│  │  ├─ kalender/       (werkdagen, feestdagen nl.ts)
│  │  ├─ planning/       (engine: graaf, berekening, conflicten, diff)
│  │  ├─ activiteiten/ · afspraken/ · producten/ · keuzes/ · opleverpunten/
│  │  ├─ modules/        (moduleActief)
│  │  └─ ai/             (schema's voorstellen, datum-uitleg, prijzen)
│  ├─ server/            (diensten per module, auth-context, ai-orkestratie)
│  ├─ data/              (repository-interface, mock, supabase, hooks, realtime)
│  └─ lib/               (supabase-clients, teksten.ts, utils)
├─ supabase/migrations · tests · config.toml
├─ tests/e2e · tests/e2e-supabase
├─ scripts/              (back-up, bundelcontrole)
└─ .github/workflows/ci.yml · backup.yml
```

## 5. Authenticatie en autorisatie

- **Authenticatie:** Supabase e-mail OTP, eigen SMTP (Gmail zoals FP, of Resend met domein). Sessie via `@supabase/ssr`-cookies; proxy beschermt alle routes behalve `/inloggen`.
- **Registratie:** alleen vooraf toegestane adressen (trigger), toegevoegd door een beheerder (`admin_allow_signup`) of via de uitnodigingsdienst.
- **Autorisatie:** `projectleden(project_id, user_id, rol)`. Alle leden lezen/schrijven alle projectdata (aanname A1). RLS: `private.is_projectlid(project_id)` op elke tabel; ledenbeheer alleen voor `rol = 'beheerder'`.
- **Integriteit tussen projecten:** elke koppeling gebruikt een samengestelde FK `(project_id, x_id) → x(project_id, id)`; daarmee kan een rij nooit naar een record van een ander project verwijzen, ook niet via een fout in de app of de AI.
- **AI** werkt altijd namens de ingelogde gebruiker (zelfde RLS); project-id's uit het model worden genegeerd: de server gebruikt het project uit de sessie.
- **Service-role/secret key** alleen voor: uitnodigen (auth-admin), back-up, iCal-feed (token-gebaseerd) en AI-budgetboekhouding via `security definer`-functies.

## 6. Realtime en gelijktijdig bewerken

- Triggers sturen `realtime.send()` naar privékanaal `project:{id}` met `{ entiteit, ids }`; clients invalideren queries. Geen inhoud over realtime.
- Bewerken met `version`; verouderd → foutcode → UI toont verschil.
- Planningswijzigingen nemen een `pg_advisory_xact_lock` per project, zodat twee gelijktijdige herplanningen elkaar niet halverwege overschrijven.

## 7. Omgevingen en deployment

| Omgeving | App | Database |
|---|---|---|
| Lokaal | `npm run dev` | Lokale Supabase (Docker) met fictieve seed |
| Preview (per PR) | Vercel Preview | **Zie open beslissing O2** |
| Productie | Vercel Production (`main`) | Supabase-project `home-planner` (Frankfurt) |

**Knelpunt (geverifieerd op supabase.com/pricing, 10-12-2026):** het Free-plan staat **2 actieve projecten** toe; FP gebruikt er al twee (productie + test). Home Planner heeft er minstens één nodig. Opties (open beslissing O2 in [DECISIONS.md](DECISIONS.md)):

1. FP-testproject pauzeren en FP voortaan lokaal testen; Home Planner krijgt die plek. Gratis; raakt de FP-omgeving (alleen na akkoord PO).
2. Home Planner in een aparte Supabase-organisatie van de partner. Gratis; voorwaarden van Supabase controleren.
3. Supabase Pro: $25/maand incl. $10 compute-tegoed; elk extra project ≥ $10/maand. Geen pauze bij inactiviteit, dagelijkse back-ups.

**Besluit PO (10-12-2026):** de PO regelt het Supabase-project zelf vóór Fase 2. Advies blijft: **één productieproject; Preview-deploys met mock-data**, database-tests lokaal en in CI.

Free-projecten pauzeren na 1 week inactiviteit; dagelijks gebruik voorkomt dat, de nachtelijke back-up ook.

## 8. Back-up, herstel en export

- Nachtelijke GitHub Action (kopie FP): `pg_dump` → versleuteld met `age` (publieke sleutel in repo, privésleutel offline) → artefact 30 dagen.
- **Storage (documenten, foto's) wél back-uppen** (anders dan FP, waar het tijdelijk was): wekelijkse versleutelde export van de bucket (`scripts/backup-storage.mjs` bestaat in FP). Let op opslaglimiet 1 GB Free → foto's op de telefoon verkleinen (max. 2000 px JPEG, zoals FP).
- Hersteltest vóór echte gegevens en elk kwartaal.
- Export in de app: JSON van alle projecttabellen + ZIP met bestanden (P1), ICS van afspraken (P2).
- Ongedaan maken van planningswijzigingen en soft delete dekken de meeste "oeps"-momenten zonder back-up.

## 9. Teststrategie

| Laag | Wat | Hoe |
|---|---|---|
| Planningsengine | Werkdagen, feestdagen, wachttijd, vaste/handmatige/automatische planning, cycli, conflicten, minimale verschuiving, diff, prestaties (500 activiteiten < 50 ms) | Vitest, tabelgedreven + property-based voor "ongerelateerde activiteiten bewegen niet" |
| Domein overig | Datum-uitleg NL ("aanstaande vrijdag"), statusafleiding, moduleregels | Vitest |
| Database | RLS per tabel (lid/niet-lid/anoniem), cross-project FK's, `pas_planningswijziging_toe` (versieconflict, rollback), AI-budget onder gelijktijdigheid | pgTAP |
| Diensten/AI | Voorstel-validatie, verouderde voorstellen, idempotentie, prompt-injectie-fixtures | Vitest met nep-provider |
| End-to-end | Kernreizen R3, R5, R6, R7, R12, R13 op mobiel (Pixel 7) en desktop | Playwright (mock + lokale Supabase) |
| Handmatig | Telefoon (iPhone + Android), PWA-installatie | Checklist per fase |

CI: lint, typecheck, unit, format, e2e (mock), database (migraties + pgTAP + types-drift), bundelcontrole.

## 10. Kosten (schatting, verifiëren bij inrichting)

| Post | Per maand |
|---|---|
| Vercel Hobby | € 0 |
| Supabase Free (als er een plek is, zie O2) | € 0 — anders Pro ± € 24 (+ ± € 10 per extra project) |
| Anthropic API | Richtwaarde € 5, hard begrensd in de app (zie AI_ARCHITECTURE §9) |
| GitHub (privé repo, Actions) | € 0 binnen gratis minuten |
| E-mail (Gmail SMTP of Resend free) | € 0 |
| Domeinnaam (optioneel) | ± € 1 (€ 10–15/jaar) |
| **Totaal** | **± € 5** (zonder Pro) of **± € 30–40** (met Pro) |
