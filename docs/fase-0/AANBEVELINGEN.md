# Fase 0 — Aanbevelingen Home Planner

> 10-12-2026. Samenvatting van de 16 documenten in deze map; details staan daar. Wacht op jullie review en akkoord vóór Fase 1.

## 1. Concurrentieonderzoek in het kort

- Alle zes opgegeven producten bestaan nog. **PLOTT** (gratis bèta, sinds juni 2026) komt het dichtst bij onze visie: tijdlijn, afhankelijkheden, wachttijd, ruimtes, producten met link, AI via Claude/ChatGPT. **MijnVerbouwPlanner** heeft als enige een kritiek pad en een AI-coach. **RenoTasker** is sterk in ruimtes, partner en opleverlijst, maar heeft (vermoedelijk) geen echte afhankelijkheden. **Bouwctrl** is vooral budget. **RenovMate** (alleen iOS) heeft het beste vertragingspatroon: eerst laten zien wat verschuift. **Tynko** is een klein Pools Android-product met goede nieuwbouwsjablonen.
- Bijna alle apps zijn **budget-eerst**. Planning met echte afhankelijkheden is zeldzaam.
- **Niemand** koppelt leveringen of open keuzes aan de planning, en **geen** AI vraagt bevestiging vóór het wijzigen.
- Ik heb geen enkele app zelf gebruikt (geen accounts); alles komt uit openbare bronnen en is per bevinding gelabeld.

## 2. Beste ideeën om over te nemen

Wachttijd en droogtijd zichtbaar op de tijdlijn (PLOTT) · vertraging eerst als voorbeeld (RenovMate) · "wat mag meeschuiven?" (MijnVerbouwPlanner) · "nu en straks" · snel toevoegen vanaf elke pagina · kleur per fase · opleverpunt = foto + ruimte + verantwoordelijke · partner gelijkwaardig · herstelbare wijzigingen · later: productlink plakken.

## 3. Aanbevolen concept

**Plannings-eerst, administratie-licht.** Eén begrip "activiteit" voor alles op de planning (taak, werkzaamheden, voorbereiding, wachttijd/droogtijd, levering, mijlpaal), met afhankelijkheden. Afspraken met tijd, keuzes, producten en opleverpunten hangen eraan. Datums tonen hun zekerheid (geschat, berekend, bevestigd, vast, werkelijk). Financiën standaard uit.

## 4. Aanbevolen gebruikerservaring

- Desktop-zijbalk met 4 kernitems (Overzicht, Planning, Agenda, Ruimtes) plus modules; mobiel een tabbalk met Overzicht, Planning, plusknop, Agenda, Meer, en een zwevende AI-knop.
- **Taken en Planning samengevoegd** (Lijst en Tijdlijn zijn weergaven van dezelfde data).
- Overzicht is actiegericht, met doel- en prognoseverhuisdatum bovenaan.
- Elke wijziging met gevolgen toont eerst een impactvoorbeeld; daarna "Ongedaan maken".
- Op de telefoon geen Gantt in staande stand, wel een lijst per week, een keten-weergave en de agenda.

## 5. Voorgestelde MVP (Release 1, na Fase 2)

Inloggen met twee accounts · project met doelverhuisdatum, werkdagen en feestdagen · ruimtes en fasen · activiteiten van alle soorten met afhankelijkheden en wachttijd · automatische, handmatige en vaste planning · impactvoorbeeld en conflicten · lijst en eenvoudige tijdlijn · agenda met afspraken · contacten · overzicht · realtime · export · back-up · installeerbaar. Daarmee kunnen de spreadsheet en de WhatsApp-lijstjes weg.

## 6. Technische architectuur

Dezelfde stack als Family Planner (Next.js 16, React 19, TS, Tailwind, Supabase, Vercel, Anthropic), in een **eigen repo en eigen database**. Modulaire monoliet met strikte lagen (UI → diensten → pure domeinlogica). RLS op elke tabel en samengestelde foreign keys, zodat data nooit tussen projecten kan lekken. Realtime alleen als signaal. Nachtelijke versleutelde back-up van database en bestanden.

## 7. Planningsaanpak

Een pure TypeScript-engine met einde-begin-afhankelijkheden, wachttijd in werk- of kalenderdagen, NL-feestdagen en vrije periodes. Ze rekent **alleen de keten van wat je wijzigt** opnieuw uit, schuift standaard **alleen vooruit** en verplaatst vaste of bevestigde datums nooit stil: daar komt een conflict met uitleg voor in de plaats. Toepassen gebeurt in één transactie met versiecontrole en is terug te draaien. Basislijn komt in Fase 3, kritiek pad later. Voor de Gantt doe ik in Fase 1 een spike van 1 dag met SVAR React Gantt (MIT), alleen voor de weergave; valt die tegen, dan bouwen we een eigen tijdlijn. Betaalde componenten zijn niet nodig.

## 8. AI-aanpak

Een eigen tool-loop met **alleen lees-tools** plus `simuleerPlanningswijziging` (de engine rekent) en een deterministische uitleg van Nederlandse datums. Het eindantwoord is een schema-gevalideerd voorstel met bron, aannames, ontbrekende info en impact. Dat voorstel wordt opgeslagen en kan per actie worden goedgekeurd of bewerkt; toepassen gebeurt idempotent en met detectie van verouderde voorstellen. Het standaardmodel is Claude Sonnet 5.5, met een hard budget van € 5 per maand dat in de app wordt afgedwongen (reservering per stap, zoals in Family Planner). Spraak en screenshots zitten direct in de eerste AI-fase, omdat die code al bestaat. Er komt geen definitief advies over elektra, gas, constructie of ventilatie.

## 9. Hergebruik uit Family Planner (geverifieerd in de code)

Direct overnemen: inloggen met code en registratie alleen op uitnodiging, RLS-helpers en pgTAP-opzet, versiecontrole bij gelijktijdig bewerken, realtime-invalidatie, de repository-interface met mock, de tijdmodule en NL-feestdagen, het maandraster en het afspraakformulier, de shell (tabbalk, plusknop, toast), de AI-provider en budgetreservering, bestandscontrole, spraak, export, de back-upworkflow, de CSP-headers en de bundelcontrole. **Niet aanwezig in FP:** AI-tool use, een datumparser, een tijdlijn, afhankelijkheden en documentopslag. Die zijn nieuw.

## 10. Verwachte kosten

Hosting € 0 (Vercel Hobby, Supabase Free, GitHub) **als er een vrije Supabase-plek is**; anders Supabase Pro ± € 24–35 per maand. AI richtwaarde € 5 per maand, hard begrensd. Totaal ± € 5 per maand, of ± € 30–40 met Pro.

## 11. Grootste risico's

1. **Supabase Free-limiet**: Family Planner gebruikt beide gratis plekken; Matthijs regelt het project voor Home Planner (O2).
2. **Scope**: de wensenlijst is groot. De MVP moet klein blijven om snel in gebruik te gaan.
3. **Gantt-component**: geschiktheid voor React 19 is onbekend (spike), en drag-and-drop op tablets is lastig.
4. **AI-kosten**: met Sonnet is € 5 krap bij intensief gebruik. Meten, en goedkope vragen eventueel naar Haiku.
5. **Datakwaliteit**: de planning is alleen zo goed als de invoer. Daarom zijn invoeren en bijwerken heel licht gemaakt.
6. **Free-projecten pauzeren** na een week inactiviteit (bij dagelijks gebruik geen probleem).

## 12. Belangrijke afwegingen

Eén activiteitenmodel versus aparte entiteiten: eenvoud boven perfecte typering. Alleen vooruit schuiven versus automatisch naar voren halen: voorspelbaarheid boven optimalisatie. Een opgeslagen AI-voorstel (anders dan in FP) versus voorstellen alleen in de client: betrouwbaarheid boven minimalisme. Een eigen engine met een gratis component versus een betaalde Gantt: meer eigen code, maar geen licentie en volledige controle. Een prototype in de echte app versus een los prototype: iets trager starten, geen weggooiwerk.

## 13. Openstaande productbeslissingen

- ~~O1~~ Beantwoord: oplevering is al geweest → opleverpunten in Fase 6.
- ~~O2~~ Beantwoord: Matthijs regelt het Supabase-project vóór Fase 2.
- **O3** Mag ik de privé repo `home-planner` aanmaken?
- **O4** Komen inkoop en keuzes vóór of na de AI? Mijn advies: ervoor.
- **O5** Kleinere punten: tabbalk, inlogmail, AI-gesprekken bewaren. Mijn advies staat in DECISIONS.

## 14. Aanbevolen volgorde

Fase 1 prototype + engine-kern (± 1 week) → Fase 2 Release 1 in gebruik (± 1,5 week) → Fase 3 planning verdiept → Fase 4 inkoop en keuzes → Fase 5 AI → Fase 6 documenten, foto's en oplevering → Fase 7/9 naar behoefte → Fase 8 financiën alleen op verzoek.
