# Productrequirements — Home Planner

> Versie 0.1 (Fase 0, 10-12-2026). Ter goedkeuring door de PO.

## 1. Visie

Home Planner is de centrale bron van waarheid voor ons huisproject. Het vervangt notities, losse agenda's, WhatsApp, e-mail, spreadsheets en geheugen. De app beantwoordt vooral: **wat moet er gebeuren, wanneer, door wie, waar wachten we op, wat hangt van elkaar af, wat moet geregeld zijn vóór de uitvoerder komt, wat moet besteld worden, welke keuzes zijn nog open, halen we onze verhuisdatum en wat gebeurt er als iets uitloopt.**

Ontwerpprincipe: **plannings-eerst, administratie-licht.** Elke functie moet in minder dan een minuut per dag bij te houden zijn.

## 2. Gebruikers en context

| | |
|---|---|
| Gebruikers | Twee bewoners, gelijkwaardig (beide beheerder). Geen andere accounts. |
| Project | Eén woning: nieuwbouw, oplevering, afbouw, inrichting, tuin. |
| Apparaten | Telefoon (vaak, kort), laptop (planning maken, overzicht), tablet. Installeerbare PWA. |
| Derden | Uitvoerders en leveranciers hebben geen account; alleen contactgegevens. |

### Aannames (te bevestigen of te corrigeren)

| # | Aanname | Gevolg als het anders is |
|---|---|---|
| A1 | Twee bewoners, beide beheerder; geen leesrechten-only rol nodig | Rol "meekijker" toevoegen (klein) |
| A2 | Eén project; datamodel staat meerdere projecten toe zonder UI daarvoor | Projectkiezer toevoegen (klein) |
| A3 | Werkdagen standaard ma–vr; NL-feestdagen standaard vrij; bouwvak niet automatisch (regionaal, zelf invoeren) | Configuratie aanpassen |
| A4 | Planning op dagniveau volstaat (geen uren per taak); afspraken hebben wel tijden | Halve dagen later mogelijk via duur in dagdelen |
| A5 | Eén uitvoerdersagenda voor alles; geen aparte werkkalender per uitvoerder in MVP | Kalender per contact later |
| A6 | Geen echte offline-bewerking; wel offline lezen van laatst geladen gegevens | — |
| A7 | Matthijs heeft de Anthropic-, Supabase-, Vercel- en GitHub-accounts al (van Family Planner) | Accounts aanmaken kost een extra stap |
| A8 | ~~Aanname~~ Bevestigd door PO: de oplevering is al geweest | Opleverpunten blijven P1 (Fase 6) |

## 3. Productpijlers en herziene prioriteiten

De oorspronkelijke indeling is grotendeels goed. Mijn wijzigingen:

| Onderdeel | Was | Wordt | Waarom |
|---|---|---|---|
| Taken en Planning | twee modules | **één module "Planning"** met weergaven Lijst, Tijdlijn | Het zijn dezelfde records; twee modules dwingen tot dubbel onderhoud |
| Leveringen als voorwaarde voor werk | P1 | **P0** (als soort activiteit) | Kost bijna niets in het verenigde model; is de meest gemiste functie bij concurrenten |
| Productregister | P1 | P1 | Ongewijzigd |
| Keuzes | P1 | **P1, vroeg** (vóór de AI) | Open keuzes blokkeren afbouw het meest |
| Opleverpunten | P1 | **P1** (oplevering is al geweest, O1) | Nog openstaande punten opvolgen; niet tijdkritisch |
| Basislijn (gepland vs. huidig) | P0 | **P1** | Nuttig, maar niet nodig om morgen te plannen |
| Kritiek pad en speling | — | **P2** | Pas na betrouwbare basis (zoals gevraagd) |
| Activiteitenhistorie | P1 | **Technisch P0** (vastleggen vanaf dag 1), weergave P1 | Achteraf vastleggen kan niet |
| Data-export | P2 | **P0** (eenvoudige JSON-export) | Vóór echte gegevens, net als in Family Planner |
| iCal-feed | P2 | P2 | Ongewijzigd; eenvoudig (Family Planner-ontwerp) |
| Spraak en screenshots voor AI | P2/Fase 7 | **Mee in de eerste AI-fase** | Bestaande, werkende code in Family Planner |
| Sjablonen | — | **Eén nieuwbouw-startset** + AI-planvoorstel | Geen sjabloonbibliotheek bouwen |

### Overzicht na herprioritering

- **P0 — Kern:** inloggen op uitnodiging, twee leden, gedeelde realtime data, overzicht, planning (lijst + tijdlijn), activiteiten van alle soorten inclusief levering en wachttijd, afhankelijkheden einde-begin met wachttijd, werkdagen en feestdagen, vaste en bevestigde datums, conflicten, voorbeeld bij wijziging, mijlpalen en verhuisprognose, agenda met afspraken, ruimtes en fasen, contacten (licht), export, back-up, PWA-basis. Context-bewuste AI-assistent is P0 voor het product maar komt na de eerste bruikbare versie.
- **P1 — Ondersteunend:** producten en materialen, bestel- en leverstatus, keuzes met opties, documenten en foto's, opleverpunten, voortgangsfoto's, historie-weergave, basislijn, ongedaan maken van planningswijzigingen.
- **P2 — Uitbreidingen:** iCal-feed, meldingen en herinneringen, productgegevens uit URL, geavanceerde documentanalyse, kritiek pad en speling, scenario's, Family Planner-koppeling, digitaal huisdossier, optioneel budget.
- **P3 — Laag:** gedetailleerde financiën, facturen, betaaltermijnen, bouwdepot, financiële rapportage.

## 4. Functionele requirements per module

Notatie: `FR-<module>-<nr>`. Acceptatiecriteria per item staan in [MVP_BACKLOG.md](MVP_BACKLOG.md).

### 4.1 Toegang en samenwerking (P0)

- FR-TOE-1 Inloggen met e-mail en 6-cijferige code (geen wachtwoord); alleen vooraf toegestane adressen.
- FR-TOE-2 Beheerder nodigt partner uit; beide zijn gelijkwaardig.
- FR-TOE-3 Wijzigingen verschijnen binnen enkele seconden op andere apparaten zonder verversen.
- FR-TOE-4 Gelijktijdig bewerken van hetzelfde record wordt gedetecteerd ("is intussen gewijzigd door …") in plaats van stil overschreven.
- FR-TOE-5 Export van alle projectgegevens als JSON (en later ICS); account en project verwijderen.

### 4.2 Overzicht (P0)

Actiegericht, niet statistisch. Toont: vandaag, komende afspraken, deze week, achterstallig, geblokkeerd, waar we op wachten, komende deadlines, komende leveringen, open keuzes die werk blokkeren, planningsconflicten, mijlpalen, **doel- en prognose-verhuisdatum**, voortgang per fase/ruimte, recente wijzigingen, AI-ingang. Snelle acties: activiteit, afspraak, keuze, product, foto, document, vraag AI. Financiële widgets alleen als budget aan staat. Widgets van uitgeschakelde modules verdwijnen.

### 4.3 Planning (P0)

- FR-PLA-1 Activiteit met: soort, titel, status, fase, ruimte(s) of "hele woning", uitvoerder (contact) en/of verantwoordelijke (lid), prioriteit, duur in werk- of kalenderdagen, planningswijze, geplande en werkelijke datums, voortgang, checklist, notities.
- FR-PLA-2 **Soorten:** Taak (zelf doen) · Werkzaamheden (door uitvoerder) · Voorbereiding · Wachttijd/droogtijd · Levering · Mijlpaal. Keuzes en afspraken zijn eigen entiteiten.
- FR-PLA-3 **Statussen:** Niet gestart · Kan starten · Bezig · Wacht · Geblokkeerd · Afgerond · Geannuleerd. "Kan starten" en "Geblokkeerd" worden **afgeleid** (voorgangers klaar/niet klaar, open keuze, levering niet binnen) en hoeven niet met de hand gezet te worden; "Wacht" is handmatig (bijv. wacht op offerte).
- FR-PLA-4 Afhankelijkheden einde-begin, met optionele wachttijd in werk- of kalenderdagen.
- FR-PLA-5 Planningswijzen: **Automatisch** (volgt voorgangers), **Handmatig** (eigen datums, conflict als voorganger later klaar is), **Vast** (externe afspraak; wordt nooit verplaatst).
- FR-PLA-6 Datumbetrouwbaarheid zichtbaar: voorgesteld · berekend · bevestigd · vast · werkelijk.
- FR-PLA-7 Bij elke datumwijziging met gevolgen: **voorbeeld van de impact** (welke activiteiten verschuiven, welke conflicten ontstaan, effect op verhuisprognose) vóór opslaan. Ongerelateerde activiteiten bewegen niet.
- FR-PLA-8 Cyclusdetectie bij het maken van afhankelijkheden, met uitleg welke keten de cyclus vormt.
- FR-PLA-9 Conflicten: vaste/bevestigde datum vóór einde voorganger; handmatige datum in strijd met afhankelijkheid; levering later dan nodig; open keuze na start; activiteit op niet-werkdag; uitvoerder dubbel geboekt (P1).
- FR-PLA-10 Weergaven: Lijst (filter, groepeer per fase/ruimte/status), Tijdlijn (dag/week/maand-zoom, slepen en uitrekken op desktop), mobiel: lijst per week en agenda in plaats van Gantt.
- FR-PLA-11 Mijlpalen, waaronder "Verhuizing" met doeldatum; prognose = berekende datum.
- FR-PLA-12 (P1) Basislijn vastleggen en vergelijken; planningswijziging ongedaan maken.
- FR-PLA-13 (P2) Kritiek pad en speling.

### 4.3b Verhuisplanning (P0, toegevoegd op verzoek PO 10-12-2026)

De verhuizing is het einddoel van het project en heeft eigen voorbereidingen die niet van de afbouw afhangen maar wel van de verhuisdatum. Geen aparte module of apart project (PLOTT doet dat wel), maar **een vaste fase "Verhuizing" in hetzelfde project**, zodat de afbouwketen en de verhuistaken samen de verhuisdatum bepalen.

- FR-VER-1 Mijlpaal **Verhuizing** met doeldatum (projectinstelling) en prognose (engine); "Waarom?" toont de verhuisketen (zie C12).
- FR-VER-2 **Verhuis-startset** met voorgestelde activiteiten en een `uiterlijk op`-datum relatief aan de doelverhuisdatum, bijvoorbeeld: huur/hypotheek oude woning opzeggen (opzegtermijn), verhuizer of busje regelen, verhuisdag vrij vragen, energie/water/internet overzetten (internet vaak 3–6 weken levertijd), adreswijziging gemeente (BRP, binnen 5 dagen na verhuizing; vooraf mogelijk tot 4 weken), post doorsturen, verzekeringen aanpassen, dozen inpakken per ruimte, meterstanden noteren, oude woning opleveren/schoonmaken, sleutels inleveren. Alle teksten als *voorgesteld*; termijnen gemarkeerd "te controleren".
- FR-VER-3 **`Uiterlijk op` (deadline)** op elke activiteit: los van de geplande datums; conflict `DEADLINE_OVERSCHREDEN` als de geplande eind erna valt. (Deadlines stonden al in P0; nu expliciet in het datamodel.)
- FR-VER-4 Verandert de doelverhuisdatum, dan biedt de app (met voorbeeld) aan de deadlines van verhuistaken die relatief aan de verhuisdatum zijn aangemaakt mee te verschuiven.
- FR-VER-5 Vaste data van de verhuizing (einde huur, verhuizer geboekt) als **vaste** activiteiten; als de afbouwprognose daarna valt → conflict op het Overzicht.
- FR-VER-6 Overzicht-blok "Verhuizing": dagen tot doel, prognose, verhuistaken deze maand, verlopen deadlines.
- FR-VER-7 Inpakken per ruimte (P1): checklist per ruimte van de **oude** woning is buiten scope; inpakken is één activiteit met checklist.

### 4.4 Agenda (P0)

- FR-AGE-1 Maandraster met namen in de dagcellen (Family Planner-patroon), weekweergave, agendalijst.
- FR-AGE-2 Toont afspraken **én** activiteiten (als balken/labels), leveringen, deadlines en mijlpalen uit dezelfde records; geen dubbele invoer.
- FR-AGE-3 Afspraak: titel, hele dag of tijd, meerdaags, locatie, notities, toegewezen leden, gekoppelde activiteit, contact, ruimte, categoriekleur.
- FR-AGE-4 (P2) Alleen-lezen iCal-feed per lid (privé-URL, intrekbaar). Geen tweerichtingssync.

### 4.5 Ruimtes en fasen (P0)

- FR-RUI-1 Eigen hiërarchie: verdieping → ruimte; buitenruimtes (tuin, schuur, overkapping). Volgorde aanpasbaar.
- FR-RUI-2 Ruimtepagina met alles wat eraan gekoppeld is (activiteiten, afspraken, producten, keuzes, documenten, foto's, opleverpunten), afmetingen en notities, voortgang.
- FR-RUI-3 "Hele woning" voor activiteiten zonder ruimte; overzichten nooit alleen via ruimtes bereikbaar.
- FR-RUI-4 Fasen configureerbaar (bijv. Oplevering, Installaties, Stucwerk, Vloeren, Schilderwerk, Keuken & sanitair, Inrichting, Tuin, Verhuizing) met kleur.

### 4.6 Producten, bestellingen en leveringen (P1; levering-activiteit P0)

- FR-PRO-1 Product: naam, categorie, ruimte, leverancier, URL, afbeelding, afmetingen, kleur, materiaal, aantal, notities, optionele prijs, status, besteldatum, verwachte/werkelijke leverdatum, nodig-op, garantie, gekoppelde activiteiten, al in bezit.
- FR-PRO-2 Levenscyclus: Overwegen → Gekozen → Te bestellen → Besteld → Deels geleverd → Geleverd → Geplaatst.
- FR-PRO-3 Een product kan aan een **levering** (activiteit) hangen; een levering kan meerdere producten bevatten. Werk kan van de levering afhangen.
- FR-PRO-4 Waarschuwing als verwachte levering na "nodig op" of na de start van afhankelijk werk valt.
- FR-PRO-5 Alternatieven bijhouden: dat is een **keuze** met opties (zie 4.7), niet een apart productmechanisme.
- FR-PRO-6 (P2) Gegevens ophalen uit een productlink (server-side, veilig, zonder restricties te omzeilen).
- Vereenvoudiging: **geen aparte bestellingentabel** in MVP; bestelgegevens staan op het product, de levering groepeert.

### 4.7 Keuzes (P1, vroeg)

- FR-KEU-1 Keuze: titel, omschrijving, eigenaar, uiterlijk-op, ruimte, opties (met foto, URL, optionele prijs, voor- en nadelen), status (Open, Besloten, Vervallen), gekozen optie, besluitdatum.
- FR-KEU-2 "Nodig vóór": koppeling aan activiteiten; open keuze na de start van die activiteit = conflict en blokkade.
- FR-KEU-3 Gekozen optie omzetten in product en/of activiteit (één klik, vooraf ingevuld).

### 4.8 Contacten (P0 licht)

- FR-CON-1 Bedrijf, contactpersoon, telefoon (bellen-knop), e-mail, vakgebied, soort (uitvoerder/leverancier/overig), notities.
- FR-CON-2 Contactpagina toont gekoppelde activiteiten, afspraken, leveringen, documenten.

### 4.9 Documenten en foto's (P1)

- FR-DOC-1 Uploaden (PDF, afbeeldingen) en foto maken op de telefoon; categorie (offerte, factuur, contract, tekening, plattegrond, specificatie, handleiding, garantie, orderbevestiging, keuring, oplevering, overig).
- FR-DOC-2 Koppelen aan project, ruimte, activiteit, product, contact, keuze, opleverpunt (meerdere).
- FR-DOC-3 Voortgangsfoto's per ruimte op tijdlijn (datum genomen).
- FR-DOC-4 Privé-opslag, korte signed URL's; offertes en facturen uploaden kan zonder budgetmodule.

### 4.10 Opleverpunten (P1)

- FR-OPL-1 Titel, omschrijving, ruimte, foto's, prioriteit, verantwoordelijke (contact), gemeld op, streefdatum, status (Open, Gemeld, In behandeling, Opgelost, Akkoord, Afgewezen), bewijs van herstel, documenten.
- FR-OPL-2 Snel vastleggen op de telefoon: foto → ruimte → titel → opslaan (≤ 4 tikken na de foto).
- FR-OPL-3 Overzicht per verantwoordelijke om op te volgen; deelbare lijst (PDF of afdrukweergave) voor de aannemer.
- FR-OPL-4 Een opleverpunt kan een activiteit worden (bijv. herstel vóór stucwerk).

### 4.11 AI-assistent (P0 product, eigen fase)

Zie [AI_ARCHITECTURE.md](AI_ARCHITECTURE.md). Kern: Nederlandstalig; begrijpt Nederlandse datumuitdrukkingen; leest projectdata via tools; stelt wijzigingen voor met bron, onzekerheid en impact; voert niets uit zonder bevestiging; planningsimpact komt van de engine; geen definitief veiligheidskritisch advies.

### 4.12 Optioneel budget (P2/P3, standaard uit)

Uitgeschakeld: geen tab, geen widgets, geen prijsvelden in formulieren, geen financiële AI-tools of meldingen. Prijsvelden blijven in het datamodel (nullable, `numeric(12,2)` of centen als `bigint`). De budgetmodule wordt pas ontworpen als de PO erom vraagt.

### 4.13 Moduleconfiguratie

Kern (altijd aan): Overzicht, Planning, Agenda, Ruimtes. Schakelbaar: AI-assistent, Producten & leveringen, Keuzes, Contacten, Documenten & foto's, Opleverpunten (allemaal standaard aan zodra gebouwd), Budget en Financiële administratie (standaard uit). Gedrag bij uitschakelen: zie [INFORMATION_ARCHITECTURE.md §5](INFORMATION_ARCHITECTURE.md).

## 5. Niet-functionele requirements

| Onderwerp | Eis |
|---|---|
| Snelheid | Overzicht en planning laden < 1,5 s op 4G voor ≤ 500 activiteiten; herberekening planning < 50 ms voor 500 activiteiten |
| Realtime | Wijziging zichtbaar op ander apparaat binnen 5 s |
| Beschikbaarheid | Gratis tiers acceptabel; geen SLA |
| Toegankelijkheid | WCAG AA-contrast, labels, focus, tikdoelen ≥ 44 px |
| Privacy | Data in EU (Supabase Frankfurt, Vercel fra1); AI alleen met minimale context |
| Kosten | € 0 hosting waar mogelijk; AI-richtwaarde € 5/maand met harde app-limiet |
| Onderhoudbaarheid | Eén ontwikkelaar (met Claude Code); geen exotische technieken |
| Back-up | Dagelijkse versleutelde back-up; hersteltest vóór echte gegevens |

## 6. Buiten scope

Commerciële SaaS, abonnementen, publieke registratie, marktplaats, portalen of accounts voor uitvoerders, uitgebreide rollen, bankkoppelingen, boekhoudsoftware, CAD, 3D-ontwerp, beeldgeneratie, weerdienst, volledige offline-synchronisatie, tweerichtingsagendasync, berichten versturen namens ons (AI mag tekst opstellen; wij versturen zelf), sjabloonbibliotheek.

## 7. Onnodige complexiteit die ik schrap of uitstel

1. **Aparte entiteiten voor taak, werkzaamheden, wachttijd, levering, mijlpaal** → één `activiteiten`-tabel met `soort`.
2. **Bestellingen als aparte entiteit** → velden op product; levering groepeert.
3. **Alternatieve producten als productfunctie** → keuze met opties.
4. **Afhankelijkheidstypen SS/FF/SF** → alleen einde-begin met wachttijd.
5. **Kalender per uitvoerder** → uitgesteld.
6. **Offline bewerken** → alleen lezen.
7. **Feature-flagframework** → één JSON-kolom met modules op het project.
8. **Meerdere basislijnen en scenario's** → één basislijn; "wat als" alleen als voorbeeld zonder opslaan.
9. **Uitgebreide rollen** → alle leden zijn gelijk.
10. **Uitvoerdersberichten versturen** → AI stelt tekst op, wij kopiëren naar WhatsApp.

## 8. Kleinste bruikbare versie (Release 1)

Na Fase 2 (zie [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md)): inloggen met twee accounts; project met doelverhuisdatum, werkdagen en feestdagen; ruimtes en fasen; activiteiten van alle soorten met afhankelijkheden, wachttijd en automatische/handmatige/vaste planning; impactvoorbeeld bij wijzigen; conflicten; lijst en eenvoudige tijdlijn; agenda met afspraken en activiteiten; contacten; actiegericht overzicht met verhuisprognose; realtime; JSON-export; back-up; installeerbaar op de telefoon.

Daarmee kunnen we de spreadsheet en de WhatsApp-lijstjes vervangen. Alles daarna (producten, keuzes, AI, documenten) bouwt voort op dezelfde activiteiten.
