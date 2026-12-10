# Conceptueel datamodel

> Voorstel Fase 0. Tabellen en kolommen in het Nederlands (snake_case); technische standaardkolommen in het Engels (`id`, `created_at`, `updated_at`, `deleted_at`, `version`). Definitief per migratie in Fase 2+.

## 1. Ontwerpkeuzes

1. **Eén `activiteiten`-tabel** voor alles op de planning, met `soort`. Taken, werkzaamheden, voorbereidingen, wachttijden, leveringen en mijlpalen delen datums, status, afhankelijkheden en weergave. Verschillen zitten in een paar optionele kolommen en in de UI. Afzonderlijke tabellen zouden afhankelijkheden polymorf maken (meer joins, zwakkere FK's) zonder voordeel voor ons.
2. **Afspraken apart:** ze hebben tijdstippen met tijdzone en zijn agenda-items; een afspraak kan een activiteit vastzetten maar is er geen.
3. **Keuzes, producten, opleverpunten, contacten, documenten apart:** eigen levenscyclus en velden.
4. **Geen bestellingentabel** in MVP: bestelvelden op `producten`; een levering (activiteit) groepeert producten.
5. **Projectscope overal:** elke tabel heeft `project_id`; elke tabel heeft `unique (project_id, id)`; elke koppeling verwijst met **samengestelde FK** `(project_id, x_id)`. Cross-project koppelingen zijn daardoor onmogelijk in de database.
6. **Soft delete** (`deleted_at`) voor gebruikersdata; harde verwijdering alleen bij project verwijderen (cascade).
7. **`version integer`** op bewerkbare records voor optimistische concurrency.
8. **Datums:** planning `date`; afspraken met tijd `timestamptz` + `tijdzone text` (IANA); hele-dag-afspraken `date`-bereik met exclusief einde (FP-patroon).
9. **Geld** (alleen bij budget): `bigint` in eurocenten, nullable. Geen float.

## 2. ER-overzicht

```
projecten 1─* projectleden *─1 auth.users
projecten 1─* ruimtes (ouder_id → ruimtes)        projecten 1─* fasen
projecten 1─* vrije_dagen
projecten 1─* activiteiten *─* ruimtes   (activiteit_ruimtes)
activiteiten 1─* afhankelijkheden *─1 activiteiten   (voorganger → opvolger)
activiteiten 0..1─* afspraken
contacten 1─* activiteiten (uitvoerder) · afspraken · producten (leverancier) · opleverpunten
producten *─0..1 activiteiten (levering)    producten *─* activiteiten (product_activiteiten: "nodig voor")
keuzes 1─* keuze_opties    keuzes *─* activiteiten (keuze_activiteiten: "nodig vóór")
keuze_opties 0..1─* producten (komt_uit_optie)
opleverpunten *─0..1 activiteiten (herstel)
documenten 1─* document_koppelingen → (activiteit | ruimte | product | contact | keuze | keuze_optie | opleverpunt | afspraak)
projecten 1─* activiteitenlog · planningswijzigingen · basislijnen · ai_voorstellen · ai_gebruik
```

## 3. Enums

| Enum | Waarden |
|---|---|
| `activiteit_soort` | `taak`, `werkzaamheden`, `voorbereiding`, `wachttijd`, `levering`, `mijlpaal` |
| `activiteit_status` | `niet_gestart`, `bezig`, `wacht`, `afgerond`, `geannuleerd` (opgeslagen) — `kan_starten` en `geblokkeerd` worden **afgeleid**, niet opgeslagen |
| `planningswijze` | `automatisch`, `handmatig`, `vast` |
| `datum_zekerheid` | `voorgesteld`, `geschat`, `bevestigd` (vast en werkelijk volgen uit planningswijze/werkelijke datums) |
| `duur_eenheid` | `werkdagen`, `kalenderdagen` |
| `product_status` | `overwegen`, `gekozen`, `te_bestellen`, `besteld`, `deels_geleverd`, `geleverd`, `geplaatst` |
| `keuze_status` | `open`, `besloten`, `vervallen` |
| `opleverpunt_status` | `open`, `gemeld`, `in_behandeling`, `opgelost`, `akkoord`, `afgewezen` |
| `prioriteit` | `laag`, `normaal`, `hoog` |
| `contact_soort` | `uitvoerder`, `leverancier`, `overig` |
| `ruimte_soort` | `verdieping`, `ruimte`, `buitenruimte` |
| `document_soort` | `document`, `foto` |

> Statuslabels in de UI: Niet gestart · Kan starten · Bezig · Wacht · Geblokkeerd · Afgerond · Geannuleerd.

## 4. Tabellen

Standaardkolommen weggelaten: `id uuid pk default gen_random_uuid()`, `project_id uuid not null` (behalve `projecten`), `created_at`, `updated_at`, `created_by uuid`, en waar zinvol `deleted_at`, `version`.

### 4.1 Project en toegang

**projecten** — `naam`, `adres` null, `tijdzone` default `'Europe/Amsterdam'`, `startdatum date`, `doel_verhuisdatum date` null, `werkdagen smallint[]` default `{1,2,3,4,5}` (ISO), `feestdagen_nl boolean` default true, `modules jsonb` (zod-schema, zie IA §5), `ai_maandbudget_cent int` default 500.

**projectleden** — `user_id → auth.users`, `rol` (`beheerder`|`lid`), `weergavenaam`, `kleur`. Unique `(project_id, user_id)`. Altijd ≥ 1 beheerder (trigger, FP-patroon).

**aanmelding_toegestaan** (privé schema, geen policies) — e-mail allowlist (FP `signup_allowlist`).

**vrije_dagen** — `van date`, `tot date` (inclusief), `omschrijving`, `soort` (`bouwvak`|`eigen`|`uitvoerder_afwezig`). NL-feestdagen worden **berekend** (niet opgeslagen); `feestdagen_uitzonderingen` als kleine jsonb op project indien een feestdag toch werkdag is (bijv. 5 mei).

### 4.2 Structuur

**ruimtes** — `ouder_id` (zelfde project, samengestelde FK, `on delete set null`), `naam`, `soort`, `volgorde`, `lengte_m numeric(6,2)`, `breedte_m`, `hoogte_m`, `notities`. Check: geen cyclus (trigger) en max. diepte 3.

**fasen** — `naam`, `volgorde`, `kleur` (token-naam).

### 4.3 Planning

**activiteiten**

| Kolom | Type | Opmerking |
|---|---|---|
| `soort` | `activiteit_soort` | |
| `titel` | text not null | |
| `omschrijving`, `notities` | text | |
| `status` | `activiteit_status` default `niet_gestart` | |
| `prioriteit` | `prioriteit` default `normaal` | |
| `fase_id` | FK fasen null | `on delete set null` |
| `uitvoerder_id` | FK contacten null | |
| `verantwoordelijke_id` | FK projectleden null | wie van ons regelt het |
| `planningswijze` | `planningswijze` default `automatisch` | |
| `datum_zekerheid` | `datum_zekerheid` default `voorgesteld` | |
| `duur` | int ≥ 0 | 0 alleen voor mijlpaal |
| `duur_eenheid` | `duur_eenheid` default `werkdagen` | wachttijd standaard kalenderdagen |
| `geplande_start`, `geplande_eind` | date null | eind inclusief; check eind ≥ start |
| `niet_eerder_dan` | date null | ondergrens voor automatisch |
| `uiterlijk_op` | date null | deadline; los van geplande datums (verhuistaken, bestellen) |
| `relatief_aan_verhuizing` | int null | dagen vóór (negatief) de doelverhuisdatum waarmee `uiterlijk_op` is aangemaakt; voor meeschuiven bij wijziging doeldatum |
| `werkelijke_start`, `werkelijke_eind` | date null | |
| `voortgang` | smallint 0–100 null | |
| `checklist` | jsonb default `[]` | `[{tekst, klaar}]`, zod-gevalideerd; geen subtaken-tabel |
| `bron` | text default `handmatig` | `handmatig`, `ai`, `startset`, `opleverpunt` |
| `volgorde` | numeric | voor lijstsortering |

Checks: `soort = 'mijlpaal' ⇒ duur = 0`; `planningswijze = 'vast' ⇒ geplande_start not null`; `status = 'afgerond' ⇒ werkelijke_eind not null` (UI vult vandaag in).
Indexen: `(project_id, geplande_start)`, `(project_id, status) where deleted_at is null`, `(project_id, fase_id)`.

**activiteit_ruimtes** — `activiteit_id`, `ruimte_id` (beide samengestelde FK, cascade). Geen rij = hele woning.

**afhankelijkheden** — `voorganger_id`, `opvolger_id` (samengestelde FK's, `on delete cascade`), `wachttijd int default 0` (mag negatief = overlap? **Nee in MVP**, check ≥ 0), `wachttijd_eenheid`. Unique `(voorganger_id, opvolger_id)`; check `voorganger_id <> opvolger_id`; cyclus wordt in de dienst én in een databasefunctie gecontroleerd (recursieve CTE in `voeg_afhankelijkheid_toe`). Alleen einde-begin; kolom `type` bewust weggelaten (toe te voegen zonder migratiepijn met default `'eb'`).

**basislijnen** (P1) — `naam`, `vastgelegd_op`, `data jsonb` (`{activiteit_id: [start, eind]}`). Max. 1 actief (`is_actief`).

**planningswijzigingen** (P1, vastleggen vanaf Fase 3) — `omschrijving`, `oorzaak` (`handmatig`|`ai`|`afspraak`|`levering`), `voor jsonb`, `na jsonb` (alleen gewijzigde activiteiten: datums + version), `toegepast_door`, `teruggedraaid_op` null, `ai_voorstel_id` null. Ongedaan maken = `na` vergelijken met huidig; als er intussen iets anders veranderde, eerst voorbeeld.

### 4.4 Agenda

**afspraken** — `titel`, `hele_dag boolean`, `start_op timestamptz` / `eind_op` (getimed), `start_datum date` / `eind_datum` (hele dag, eind exclusief), `tijdzone`, `locatie`, `notities`, `categorie`, `activiteit_id` null (`on delete set null`), `contact_id` null, `ruimte_id` null, `zet_activiteit_vast boolean` default false. Deelnemers: `afspraak_leden (afspraak_id, lid_id)`. Check: precies één van beide tijdsvormen gevuld.

Weergave: agenda leest via SQL-functie `agenda_venster(project, van, tot)` die afspraken + activiteiten + leveringen + mijlpalen + vrije dagen samenvoegt (één leespad, FP-patroon `calendar_window`, zonder maskering).

### 4.5 Contacten, producten, keuzes

**contacten** — `bedrijfsnaam`, `contactpersoon`, `telefoon`, `email`, `vakgebied`, `soort`, `website`, `notities`.

**producten** — `naam`, `categorie`, `ruimte_id`, `leverancier_id → contacten`, `url` (alleen http(s), max. 2048), `afbeelding_document_id` null, `merk`, `kleur`, `materiaal`, `afmetingen text`, `aantal numeric(10,2)`, `eenheid` (`stuks`, `m²`, `m`, `liter`, `pak`…), `aantal_geleverd`, `status`, `al_in_bezit boolean`, `besteldatum`, `verwachte_leverdatum`, `leverdatum_zekerheid`, `werkelijke_leverdatum`, `nodig_op`, `levering_id → activiteiten` (soort levering; check in trigger), `komt_uit_optie_id → keuze_opties`, `garantie_tot date`, `notities`, `prijs_cent bigint` null (alleen zichtbaar met budget).

**product_activiteiten** — product nodig voor activiteit (zonder leverplanning; bijv. "verf nodig voor schilderen") → conflict als product niet `geleverd`/`al_in_bezit` bij start.

**keuzes** — `titel`, `omschrijving`, `eigenaar_id → projectleden`, `uiterlijk_op date`, `ruimte_id`, `status`, `gekozen_optie_id → keuze_opties` (deferrable FK), `besloten_op`, `toelichting`.
**keuze_opties** — `keuze_id` (cascade), `titel`, `omschrijving`, `url`, `prijs_cent` null, `voordelen text`, `nadelen text`, `volgorde`.
**keuze_activiteiten** — keuze nodig vóór activiteit.

### 4.6 Documenten en oplevering

**documenten** — `soort` (`document`|`foto`), `categorie`, `titel`, `opslagpad` (uniek; `project/{project_id}/{uuid}.{ext}`), `mime_type`, `bytes`, `genomen_op date` (foto's, uit EXIF of uploaddatum), `notities`.
**document_koppelingen** — `document_id` + precies één van: `activiteit_id`, `ruimte_id`, `product_id`, `contact_id`, `keuze_id`, `keuze_optie_id`, `opleverpunt_id`, `afspraak_id` (alle samengestelde FK's, cascade). Check `num_nonnulls(...) = 1`. Geen koppeling = projectniveau. Bewust geen polymorfe `(type, id)` omdat dat FK-integriteit verliest.

**opleverpunten** — `titel`, `omschrijving`, `ruimte_id`, `prioriteit`, `verantwoordelijke_id → contacten`, `gemeld_op date`, `streefdatum`, `status`, `opgelost_op`, `toelichting_herstel`, `activiteit_id` null.

### 4.7 Historie en AI

**activiteitenlog** — `actor_user_id`, `bron` (`handmatig`|`ai`|`systeem`), `entiteit` (tabelnaam), `entiteit_id`, `actie` (`aangemaakt`|`gewijzigd`|`verwijderd`|`hersteld`|`afgerond`), `velden text[]` (welke velden; **geen inhoud** van notities), `samenvatting text` (korte, door de app gegenereerde tekst zoals "Startdatum 12-01 → 15-01"), `ai_voorstel_id` null. Gevuld door triggers (generiek) + diensten (samenvatting). Alleen insert; geen update/delete-policy. Bewaartermijn: onbeperkt (klein).

**ai_voorstellen** — `gesprek_id`, `aangevraagd_door`, `status` (`open`|`toegepast`|`deels_toegepast`|`afgewezen`|`verlopen`), `acties jsonb` (zod-schema, zie AI_ARCHITECTURE §6), `impact jsonb` (engine-uitkomst), `bron_samenvatting`, `verloopt_op` (+7 dagen), `toegepast_op`, `toegepaste_acties int[]`. Bevat projectdata die al in de database staat; geen documentinhoud.

**ai_gesprekken / ai_berichten** (P1, optioneel) — alleen als we gesprekken willen bewaren; standaard **niet**: gesprekken leven in de client, bewaartermijn 0 (FP-patroon). Open punt in DECISIONS.

**ai_gebruik** — kopie van FP `ai_usage`: soort, model, tokens in/uit/cache, kosten in micro-eurocent, status (`gereserveerd`|`klaar`|`mislukt`|`vrijgegeven`). Functies `ai_reserveer_budget`, `ai_verreken_gebruik` (security definer, slot per project).

## 5. Verwijderingsgedrag

| Verwijderd | Gevolg |
|---|---|
| Project | Alles cascade (incl. storage via opruimtaak) |
| Ruimte | Soft delete; koppelingen in `activiteit_ruimtes` vervallen → hele woning; kinderen naar ouder |
| Fase | `set null` op activiteiten |
| Activiteit | Soft delete; afhankelijkheden worden mee "verborgen" (engine negeert verwijderde); bij herstel terug. Hard delete cascadet afhankelijkheden. Opvolgers krijgen bij verwijderen een **impactvoorbeeld** (keten breekt). |
| Contact | `set null` op uitvoerder/leverancier; naam blijft in log |
| Keuze | Opties cascade; `komt_uit_optie_id` op producten `set null` |
| Document | Rij soft delete; bestand na 30 dagen definitief weg (opruimtaak) |

## 6. Row Level Security

- Helpers (security definer, `search_path` vast, `stable`): `private.is_projectlid(pid)`, `private.is_projectbeheerder(pid)`.
- Elke projecttabel: `select/insert/update/delete using (private.is_projectlid(project_id))` (+ `with check`). `deleted_at`-rijen blijven leesbaar (prullenbak), standaardqueries filteren.
- `projectleden`: lezen door leden; wijzigen alleen door beheerders; eigen weergavenaam/kleur door jezelf.
- `activiteitenlog`: alleen select voor leden; insert alleen via triggers/functies.
- `ai_gebruik`, `aanmelding_toegestaan`: geen client-schrijfrechten.
- Storage-bucket `projectbestanden` (privé): `storage.objects` policies op eerste padsegment = project-id waarvan je lid bent; max. bestandsgrootte 10 MB; MIME-allowlist.
- pgTAP per tabel: lid mag, niet-lid niet, anoniem niet, cross-project FK geweigerd.

## 7. Toekomstige financiële entiteiten (alleen ontwerp-uitbreidingspunten)

Niet bouwen. Wel vrijhouden: `prijs_cent` op producten en keuze-opties; documentcategorie `offerte`/`factuur`. Een budgetmodule zou toevoegen: `budgetposten` (optioneel per ruimte/fase), `financiele_posten` met één `stadium` (`raming` → `offerte` → `toegezegd` → `gefactureerd` → `betaald`) in plaats van losse tabellen per stadium, zodat **dubbel tellen structureel onmogelijk** is (één post doorloopt stadia, met verwijzing naar het document). Bouwdepot = filter/label op posten (P3).
