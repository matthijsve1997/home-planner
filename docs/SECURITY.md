# Beveiliging en privacy

> Proportioneel voor een privé-app met twee gebruikers, maar met echte persoonlijke en contractuele gegevens (adres, offertes, contracten, foto's van het huis). Bouwt voort op de securitycheck van Family Planner.

## 1. Dreigingen (wat we echt willen voorkomen)

| # | Dreiging | Maatregel |
|---|---|---|
| T1 | Iemand anders maakt een account en ziet onze data | Registratie alleen op allowlist, afgedwongen met trigger in de database; RLS op elke tabel |
| T2 | Fout in de app koppelt of toont data van een ander project | Samengestelde FK's `(project_id, id)`; RLS; pgTAP-tests per tabel |
| T3 | Uitgelekte API-sleutels | Secrets alleen in Vercel/Supabase-env; `server-only`; bundelcontrole in CI; nooit in chat, logs of Git |
| T4 | Bestanden publiek bereikbaar | Privé-bucket, storage-policies per project, signed URL's ≤ 10 min |
| T5 | AI voert ongewenste wijziging uit (fout of injectie) | Geen schrijf-tools; voorstel + bevestiging; versiecontrole; geen verwijderacties |
| T6 | Onverwachte AI-kosten | Reservering per stap, maandplafond, uurlimiet, Console-limiet |
| T7 | Dataverlies (fout, verwijderen, Supabase-incident) | Soft delete, ongedaan maken, nachtelijke versleutelde back-up (DB + bestanden), hersteltest |
| T8 | Gelijktijdige wijzigingen overschrijven elkaar | `version`-controle, advisory lock bij planningswijzigingen |
| T9 | Server-side ophalen van productlinks misbruikt (SSRF) | Alleen https, DNS-resolutie + blokkade privé-IP-reeksen, time-out 5 s, max. 1 MB, geen redirects naar andere hosts zonder controle, geen cookies; alleen openbare metadata (Open Graph/JSON-LD); robots/voorwaarden respecteren (P2) |
| T10 | XSS via gebruikersinvoer of geplakte HTML | React-escaping; geen `dangerouslySetInnerHTML`; URL's alleen http(s); strikte CSP (FP) |

## 2. Authenticatie

- E-mail + 6-cijferige code (Supabase OTP, 10 minuten geldig), eigen SMTP.
- Allowlist-trigger op `auth.users` (kopie FP D-31); anonieme aanmelding **uit** (geen wandscherm nodig).
- Sessies via HTTP-only cookies (`@supabase/ssr`); proxy beschermt alle app-routes.
- Rate limiting: Supabase Auth-limieten (mails per uur) + eigen teller op uitnodigen en AI.

## 3. Autorisatie

- Alle projectleden mogen alle projectdata lezen en schrijven (aanname A1). Beheerders: leden, modules, budget, project verwijderen.
- RLS op elke tabel in dezelfde migratie; `security definer`-functies met vaste `search_path` en eigen lidmaatschapscontrole.
- Moduleschakelaars zijn géén beveiliging; diensten controleren ze wel (AI-aanroep geweigerd als AI uit staat).
- Service-role/secret key alleen in: uitnodigen, back-up, iCal-feed, opruimtaken.

## 4. Gegevens en privacy

- Opslag in de EU: Supabase Frankfurt, Vercel-functies `fra1`.
- Data-inventaris: namen en e-mail van ons tweeën; contactgegevens van uitvoerders (zakelijk); adres van de woning; documenten (offertes, contracten, tekeningen); foto's. Geen bijzondere persoonsgegevens.
- Foto's: EXIF-locatie verwijderd bij verkleinen op het toestel (FP-patroon).
- Export (JSON + bestanden) en verwijderen van project/account in Instellingen.
- Logs: geen titels, notities, documentinhoud of prompts; alleen id's, aantallen, duur, kosten.
- AI-provider: Anthropic API, geen training op API-data; bewaarbeleid bij implementatie nalezen en in DECISIONS vastleggen. Documenten gaan alleen naar de AI na expliciete actie van de gebruiker.

## 5. Applicatie

- Headers: kopie FP (CSP met alleen Supabase-origin, HSTS, `frame-ancestors 'none'`, nosniff, Referrer-Policy, Permissions-Policy camera/microfoon alleen `self`, noindex).
- zod-validatie op alle grenzen: server actions, route handlers, AI-tools, AI-uitvoer, providerresponses.
- Uploads: MIME én magic bytes controleren (FP `files.ts`), max. 10 MB (AI: 4 MB), toegestaan: JPEG, PNG, WebP, HEIC (→ JPEG), PDF.
- Afhankelijkheden: alleen onderhouden, MIT/Apache/BSD (uitzonderingen vastleggen); Dependabot of `npm audit` in CI.

## 6. Bedrijfsvoering

- Twee omgevingen gescheiden (lokaal/Preview met mock of test, productie); productie alleen met akkoord.
- Back-up: nachtelijk DB, wekelijks bestanden, `age`-versleuteld, privésleutel offline bij de PO; hersteltest vóór echte gegevens en elk kwartaal.
- Geheimen roteren bij vermoeden van lek (Supabase-keys, Anthropic-key, VAPID).

## 7. Securitycheck vóór echte gegevens (gate einde Fase 2)

- [ ] RLS-tests groen voor alle tabellen (lid / niet-lid / anoniem / cross-project)
- [ ] Allowlist-trigger getest tegen de echte auth-API (niet-toegestaan adres geweigerd)
- [ ] Geen secrets in clientbundel (`npm run check:bundle`)
- [ ] CSP en headers actief op productie-URL
- [ ] Storage-policies getest (ander project, geen login)
- [ ] Export werkt; project verwijderen werkt (op test)
- [ ] Back-up draait; één back-up ontsleuteld en hersteld in lokale Supabase
- [ ] Supabase Security Advisor zonder fouten

Aanvullend vóór de AI live gaat: budgetreservering onder gelijktijdigheid getest (pgTAP), injectie-eval zonder destructieve voorstellen, Console-bestedingslimiet ingesteld, `ANTHROPIC_API_KEY` alleen server-side.
