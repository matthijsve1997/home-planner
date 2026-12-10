# AI-architectuur

> Voorstel Fase 0. Implementatie in de AI-fase (zie roadmap). De app werkt volledig zonder AI.

## 1. Principes

1. **Context-bewust, niet generiek:** antwoorden gebaseerd op onze echte projectdata, opgehaald via tools.
2. **AI stelt voor, mens beslist:** geen enkele schrijfactie zonder bevestiging. Toepassen via dezelfde diensten, RLS en versiecontrole als handmatig werk.
3. **De engine rekent:** planningsimpact komt uit `simuleerPlanningswijziging`, nooit uit het model.
4. **Eerlijk over onzekerheid:** ontbrekende gegevens blijven leeg en worden benoemd; aannames gemarkeerd; geschat ≠ bevestigd.
5. **Data-minimalisatie:** alleen wat nodig is voor de vraag; documenten pas na expliciete keuze van de gebruiker.
6. **Onbetrouwbare inhoud is data:** documenten, webpagina's, notities en tooluitvoer kunnen nooit instructies geven.
7. **Geen definitief veiligheidskritisch advies** (constructie, elektra, gas, ventilatie, asbest): altijd verwijzen naar een erkende vakman; drogingstijden en volgordes als "te controleren".
8. **Kosten zijn een functie:** hard maandbudget in de app.

## 2. Wat we uit Family Planner hergebruiken

| FP-onderdeel | Gebruik in Home Planner |
|---|---|
| `src/server/ai/provider.ts` (provider-interface, `AI_PROVIDER=anthropic|mock`, geen automatische modelwissel) | Basis; uitbreiden met tool-loop |
| `src/domain/ai/pricing.ts` + `ai_usage` + `ai_reserve_budget/ai_settle_usage` | Kopiëren (hernoemd), per project |
| `src/domain/ai/files.ts` + verkleinen op de telefoon | Screenshots, foto's, PDF ≤ 4 MB |
| `src/components/ai/use-speech.ts` | Spraak (nl-NL) met terugval naar dicteren |
| Nep-extractor / nep-provider | Uitbreiden tot nep-tool-loop voor CI |
| Voorstelkaarten met onzekerheden, bronzin-controle, dubbelcontrole | Patroon voor voorstellenkaart |
| Prompt-injectietest met fictieve brief | Uitbreiden met offerte, orderbevestiging, WhatsApp-screenshot |

Nieuw t.o.v. FP: **tool use met lees-tools**, simulatie via de engine, **meer-entiteit-voorstellen** met onderlinge verwijzingen, server-opgeslagen voorstellen, deterministische datumuitleg.

## 3. Architectuur

```
AI-paneel (tekst · spraak · plakken · bestand)
   │ Server Action (sessie ⇒ project_id uit sessie, NOOIT uit model)
   ▼
ai/orkestratie ── module "AI" aan? ── rate limit (20/u per lid) ── budget reserveren
   │ systeemprompt (vast, gecachet) + projectsamenvatting (klein) + vraag
   ▼
Tool-loop (eigen, max. 6 stappen, timeout 60 s)  ◄──►  Anthropic Messages API
   │ lees-tools → diensten (RLS onder gebruiker) → compacte JSON
   │ simuleerPlanningswijziging → engine (puur)
   ▼
Eindantwoord = structured output (zod-schema): { antwoord, voorstel? }
   │ server-validatie: schema → domeinregels → id's bestaan in project → versies vastleggen
   │ → engine-impact opnieuw berekenen → ai_voorstellen (status open)
   ▼
Voorstellenkaart → gebruiker bewerkt/selecteert → "Toepassen" → diensten in één transactie → activiteitenlog (bron ai)
```

- **Eigen tool-loop** in plaats van een agent-framework of Managed Agents: we willen per stap controle (autorisatie, budget, logging zonder inhoud) en geen extra gehoste dienst. FP deed hetzelfde principe (geen framework).
- **Geen geforceerde `tool_choice`:** op de huidige modellen geeft `tool_choice: any/tool` een fout; we gebruiken `auto` + `strict: true` tools en een **structured output** (`output_config.format` / `messages.parse` met zod) voor het eindantwoord.
- **Geen schrijf-tools voor het model.** Het model levert één voorstel-object in het eindantwoord; de server zet dat om in een opgeslagen voorstel. Daarmee bestaat er geen tool die "per ongeluk" iets kan doen.

## 4. Tools (lees en simuleer)

Toolnamen Nederlands (consistent met domein). Elke tool: zod-invoerschema (`strict`), autorisatie via sessie, uitvoer compact (id, titel, datums, status; geen notities tenzij gevraagd), max. 50 items, gebruikersinhoud gemarkeerd als data.

| Tool | Invoer | Uitvoer |
|---|---|---|
| `projectoverzicht` | — | doel- en prognoseverhuisdatum, aantallen per status, conflicten, fasen, ruimtes (namen), leden (voornamen) |
| `zoekActiviteiten` | tekst?, ruimte?, fase?, status?, soort?, periode? | activiteiten (compact) |
| `activiteitDetail` | id | volledig incl. voorgangers/opvolgers, keuzes, producten |
| `geblokkeerdeEnWachtende` | — | geblokkeerd, wacht, met reden |
| `ruimteoverzicht` | ruimte | alles per ruimte |
| `komendeAfspraken` | van, tot | afspraken |
| `komendeLeveringen` | van, tot | leveringen + producten |
| `openKeuzes` | — | keuzes met uiterlijk-op en blokkades |
| `producten` | status?, ruimte? | producten (zonder prijs tenzij budget aan) |
| `contacten` | tekst?, vakgebied? | contacten (geen e-mail/telefoon naar model tenzij vraag erom vraagt) |
| `relevanteDocumenten` | tekst?, koppeling? | titels + categorie; **inhoud nooit automatisch** |
| `mijlpalen` | — | mijlpalen + prognose |
| `simuleerPlanningswijziging` | wijzigingen (engine-schema) | engine-resultaat (verschuivingen, conflicten, verhuisprognose) |
| `interpreteerDatum` | Nederlandse uitdrukking | concrete datum(s) + zekerheid, deterministisch (zie §7) |

Tools van uitgeschakelde modules worden niet meegestuurd (Producten, Keuzes, Contacten, Documenten, Budget).

## 5. Contextbeleid

- **Altijd** (klein, ± 300–800 tokens): vandaag (dd-mm-jjjj, weekdag, weeknummer), tijdzone, projectnaam, doel/prognose verhuizing, fasen en ruimtes (namen + id's), voornamen leden, actieve modules.
- **Op verzoek via tools:** al het andere.
- **Nooit automatisch:** documentinhoud, foto's, notities in bulk, e-mailadressen, telefoonnummers, prijzen (zonder budget).
- **Gesprekken** worden niet in de database bewaard (FP-patroon; open punt O7): de client houdt het gesprek bij tot sluiten.

## 6. Voorstellen

### 6.1 Schema (zod, indicatief)

```ts
type AiVoorstel = {
  samenvatting: string;                 // 1–2 zinnen
  acties: AiActie[];                    // max. 20
  ontbrekend: string[];                 // "welke ruimtes?", "uitvoerder onbekend"
  aannames: string[];                   // "drie dagen = werkdagen"
  waarschuwingen: string[];             // veiligheid, verifiëren
};

type AiActie = {
  ref: string;                          // tijdelijke verwijzing "nieuw-1" voor koppelingen binnen het voorstel
  type:
    | "activiteit_maken" | "activiteit_wijzigen" | "activiteit_afronden"
    | "planning_wijzigen"               // datums/vertraging via engine
    | "afhankelijkheid_toevoegen" | "mijlpaal_maken"
    | "afspraak_maken" | "afspraak_wijzigen"
    | "product_registreren" | "bestelstatus_wijzigen" | "levering_registreren"
    | "keuze_maken" | "contact_maken" | "opleverpunt_maken" | "document_koppelen"
    | "plan_voorstellen";               // groep van bovenstaande voor een ruimte/project
  entiteitId?: string;                  // bestaand record
  verwachteVersie?: number;             // door de server ingevuld bij valideren
  waarden: Record<string, unknown>;     // per type eigen zod-schema
  uitleg: string;                       // waarom
  bron?: string;                        // letterlijk citaat uit invoer (≤ 200 tekens), door server gecontroleerd
  zekerheid: "zeker" | "waarschijnlijk" | "onzeker";
  datumZekerheid?: "geschat" | "bevestigd";
};
```

### 6.2 Validatie en opslag

1. zod-schema per actietype; onbekende velden weg.
2. Id's moeten bestaan in **dit** project (anders actie ongeldig, gemarkeerd).
3. Datums bestaan; `bron` moet letterlijk in de invoer voorkomen, anders `zekerheid = onzeker`.
4. Planningsacties → engine-simulatie op de actuele data → `impact` (overschrijft wat het model zei).
5. Versies van geraakte records vastleggen.
6. Opslaan in `ai_voorstellen` (status `open`, verloopt na 7 dagen).

**Afwijking van FP D-47 (geen voorstellentabel):** in Home Planner verwijzen acties naar elkaar ("maak taak X en laat Y erop wachten"), willen we deels goedkeuren, verouderde voorstellen detecteren, idempotent toepassen en in de historie zien "via AI". Dat is betrouwbaarder met een server-opgeslagen voorstel. Het voorstel zelf wijzigt geen projectdata. (Besluit B-09, ter goedkeuring.)

### 6.3 Beoordelen en toepassen

- Kaart toont per actie: wat, uitleg, bron, zekerheid, ontbrekend; **Bewerken** opent het gewone formulier voorgevuld; uitvinken per actie.
- **Toepassen** → `pas_ai_voorstel_toe(voorstel_id, geselecteerde_acties, bewerkingen)`: één transactie, `ref`'s vertaald naar nieuwe id's, versiecontrole per record (verouderd → hele toepassing afgebroken, nieuw voorbeeld), planningsacties via `pas_planningswijziging_toe`, activiteitenlog met `bron = ai` + `ai_voorstel_id`. Tweede aanroep met hetzelfde voorstel doet niets (status niet meer `open`).
- **Afwijzen** → status `afgewezen`.
- Grote planningswijzigingen tonen altijd het engine-impactvoorbeeld.

## 7. Nederlandse datumuitleg

Deterministische parser in `src/domain/tijd/datumuitleg.ts`, ook als tool. Peildatum + tijdzone als invoer.

| Uitdrukking | Regel (peildatum wo 10-12-2026) |
|---|---|
| vandaag / morgen / overmorgen | 10-12 / 11-12 / 12-12 |
| aanstaande vrijdag / vrijdag | eerstvolgende vrijdag ná vandaag: 12-12 |
| volgende week vrijdag | vrijdag in de week na deze week: 18-12 |
| over twee weken | +14 dagen: 24-12 (geschat) |
| over drie werkdagen | via werkkalender |
| volgende week | bereik ma 14-12 – zo 20-12 |
| volgende maand | bereik 01-01-2027 – 31-01-2027 |
| begin/half/eind januari | 1–10 / 11–20 / 21–31 januari (geschat) |
| na de bouwvak | einde ingevoerde bouwvak + 1 werkdag; onbekend → vraag |
| week 4 | ma–zo van ISO-week 4 |
| 3 dagen later (t.o.v. activiteit) | relatief aan een bestaande datum; werkdagen vs. kalenderdagen = **aanname, gemarkeerd** |

Vage termen ("binnenkort", "rond de kerst") → geen datum, wel `ontbrekend`. Testtabel met ≥ 60 uitdrukkingen.

## 8. Invoermethoden (gefaseerd)

| Invoer | Fase | Aanpak |
|---|---|---|
| Getypte tekst, geplakte e-mail/WhatsApp-tekst | AI-fase | Direct |
| Spraak | AI-fase | Web Speech API `nl-NL` (FP), tekst eerst tonen |
| Foto/screenshot (incl. WhatsApp-screenshot) | AI-fase | Verkleind op toestel; **quarantaine-extractie**: aparte aanroep zonder tools met vast extractieschema; uitkomst als data naar de tool-loop |
| PDF (offerte, orderbevestiging) | AI-fase of Fase 7 | Idem, ≤ 4 MB, ≤ 10 pagina's; alleen na expliciete keuze "Laat AI dit lezen" |
| Bouwdocumentatie (grote PDF's) | Fase 7 | Pas met tekstextractie en paginaselectie |

## 9. Modellen en kosten

Prijzen uit de Anthropic-documentatie (cache 03-11-2026; FP controleerde Sonnet 5.5 op 06-11-2026). **Bij implementatie opnieuw verifiëren.**

| Model | ID | In / uit per 1M tokens | Cache lezen | Gebruik |
|---|---|---|---|---|
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | $2 / $10 | $0,10 | **Standaard**: tool-loop en voorstellen |
| Claude Haiku 5.5 | `claude-haiku-5-5` | $0,10 / $0,50 | — | Kandidaat voor alleen-lezen vragen, samenvattingen, extractie, na eval |
| Claude Opus 5.5 | `claude-opus-5-5` | $4 / $20 | $0,20 | Niet standaard; hooguit voor een complex planvoorstel op verzoek |

Configuratie: `AI_MODEL_ASSISTENT`, `AI_MODEL_EXTRACTIE`, `AI_INSPANNING` (effort, standaard `low`/`medium`), prijsregel verplicht per model (FP-regel). Geen automatische overstap naar een ander model bij weigering (FP D-46): een weigering wordt gemeld.

### Kostenschatting per verzoek (Sonnet 5.5)

| Soort | Aanroepen | Tokens in (deels gecachet) | Uit (incl. denkwerk) | ± Kosten |
|---|---|---|---|---|
| Eenvoudige vraag ("wat moet deze week?") | 2 | 10k (5k cache) | 1k | $0,02 |
| Wijziging met simulatie (voorbeeld stukadoor) | 3–4 | 25k (12k cache) | 3k | $0,06 |
| Planvoorstel voor een ruimte | 3–5 | 30k | 6k | $0,12 |
| Screenshot/PDF extractie + voorstel | 3 | 15k | 3k | $0,06 |

Bij ± 4 verzoeken per dag gemiddeld $0,04 → ± $5 per maand: **de richtwaarde van € 5 is krap maar haalbaar met Sonnet**; met Haiku voor alleen-lezen vragen ruim. Meten in de eerste weken (`ai_gebruik`) en dan per taak kiezen.

### Budgetbewaking (kopie FP, per project)

- Vóór elke aanroep `ai_reserveer_budget`: werkelijke kosten deze maand + openstaande reserveringen + **maximale kosten van deze stap** (`max_tokens` × outputprijs + geschatte input) ≤ budget; anders geen aanroep en melding "Het AI-budget van deze maand is op (€ 5,00)." Slot per project ⇒ gelijktijdige verzoeken kunnen de limiet niet samen overschrijden. Elke stap van de tool-loop reserveert opnieuw.
- Na het antwoord verrekenen met werkelijke tokens; hangende reservering vervalt na 10 minuten.
- 1 USD = 1 EUR (behoudend). Plafond via `AI_BUDGET_PLAFOND_CENT`; budget per project in Instellingen.
- Waarschuwing bij 80 %. Tweede rem: eigen werkruimte met bestedingslimiet in de Anthropic Console, automatisch bijkopen uit.
- Limieten: 20 verzoeken/uur per lid, max. 6 tool-stappen, `max_tokens` 4.000 per stap, contextplafond 40k tokens per verzoek, bestand ≤ 4 MB.

## 10. Beveiliging en prompt-injectie

| Risico | Maatregel |
|---|---|
| Model kiest ander project | Project-id nooit uit modeluitvoer; altijd uit sessie; alle queries onder gebruikers-JWT (RLS) |
| Injectie via document/screenshot/notitie/webpagina | Quarantaine-extractie zonder tools; inhoud tussen duidelijke grenzen als data; systeemprompt; schrijfacties alleen als voorstel; geen destructieve acties (verwijderen bestaat niet als AI-actie) |
| Verzonnen datums of records | Nullable velden, `ontbrekend`, bronzin-controle, id-validatie, deterministische datumuitleg |
| Ongemerkte wijzigingen | Alleen via voorstel + bevestiging + versiecontrole |
| Massawijzigingen | Max. 20 acties per voorstel; geen bulk-verwijderen |
| Kostenexplosie | Reservering per stap, uurlimiet, stappenlimiet |
| Lekken van sleutels | `server-only`, bundelcontrole, geen logging van prompts |
| Veiligheidskritisch advies | Systeemprompt + vaste waarschuwing bij elektra/gas/constructie/ventilatie/asbest; "te controleren" bij drogings- en installatietijden |

## 11. Evaluatie

- **Eval-set** (in repo, fictief): ≥ 40 Nederlandse zinnen (vertraging, nieuwe taak, levering, afspraak, keuze, vraag), 10 screenshots/PDF's, 10 injectie-pogingen. Verwacht: juiste actietypes, juiste records, datums, gemarkeerde aannames, geen destructieve acties.
- CI draait de eval met de nep-provider (structuur); een echte run alleen handmatig met akkoord (kosten ± $1).
- Modelwissel (bijv. Haiku voor vragen) alleen na eval-vergelijking.
