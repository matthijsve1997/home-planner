# Concurrentieanalyse

> Onderzocht op 10-12-2026. Alle bevindingen in het Nederlands, ook waar de bron Engelstalig is.

## 1. Methode en betrouwbaarheid

Ik heb uitsluitend openbaar materiaal gebruikt: productpagina's, helpcentra, release notes, documentatie van koppelingen en app-store-vermeldingen. Ik heb **geen** account aangemaakt, niet ingelogd en geen betaalmuur of beveiliging omzeild. Ik heb dus geen enkele app zelf "met de hand" doorlopen. Video's en schermafbeeldingen in de apps zelf heb ik niet bekeken.

Labels in dit document:

| Label | Betekenis |
|---|---|
| **[D]** Gedocumenteerd | Staat in help-artikelen, release notes of technische documentatie (bijv. de MCP-beschrijving van PLOTT). Sterker dan marketing, maar niet zelf getest. |
| **[M]** Marketingclaim | Alleen op een verkooppagina; werking niet bevestigd. |
| **[A]** Aanname | Mijn interpretatie of afleiding. |
| **[V]** Voorstel | Wat Home Planner ermee doet. |

**Beperking:** zonder hands-on gebruik kan ik interactiedetails (hoe slepen voelt, hoe conflicten getoond worden) niet bevestigen. Aanbeveling: Matthijs en partner proberen PLOTT (gratis bèta) en MijnVerbouwPlanner (gratis plan) elk een kwartier met hun eigen planning; dat levert in korte tijd betere UX-input dan meer bureauonderzoek. Dit is optioneel en geen voorwaarde voor Fase 1.

## 2. Beschikbaarheid van de opgegeven referenties

| Product | URL | Status 10-12-2026 | Relevantie |
|---|---|---|---|
| MijnVerbouwPlanner | https://www.mijnverbouwplanner.nl/ | Online, actief | Hoog: planning met kritiek pad, AI-coach "Bo" |
| RenoTasker | https://www.renotasker.com/ | Online, actief, iOS/Android-apps | Hoog: ruimtes, partner gratis, bouwdepot |
| PLOTT | https://www.plottbuild.com/ | Online, gratis bèta, maandelijkse releases | Zeer hoog: dichtst bij onze visie |
| Bouwctrl | https://bouwctrl.nl/ | Online | Middel: vooral budget, Gantt in PRO |
| RenovMate | https://renovmate.app/ | Online, alleen iOS, Engels/Duits/Turks | Middel: dagelijks gebruik en vertragingen |
| Tynko | https://play.google.com/store/apps/details?id=pl.topapp.tynko | Online, Android, Pools bedrijf, 50+ downloads | Laag-middel: goede ideeën, kleine app |

Aanvullend gevonden en meegenomen:

| Product | URL | Waarom |
|---|---|---|
| Dé Opleverapp | https://apps.apple.com/nl/app/d%C3%A9-opleverapp/id1590491946 | Nederlandse opleverapp; bevestigt dat oplevering vooral een **professioneel** domein is |
| HomeZada | https://apps.apple.com/us/app/homezada-mobile/id473722482 | Langetermijn "digitaal huisdossier" (inventaris, onderhoud, projecten) |
| Spreadsheet / Notion / Trello | — | De echte concurrent voor ons: PLOTT vergelijkt zich er zelf mee (https://www.plottbuild.com/compare/) |

Houzz Pro, TeamGantt e.d. zijn op professionals gericht en daarom niet verder uitgewerkt.

## 3. Productprofielen

### 3.1 PLOTT (gratis bèta, web op telefoon/tablet/computer)

- **Tijdlijn met afhankelijkheden [D]:** taakbalken, koppelen door te slepen op de tijdlijn (release 26-07-2026), taken schuiven mee bij wijzigen (30-09-2026), wachttijd na een taak voor levering of droogtijd (30-09-2026). Bron: https://www.plottbuild.com/nl/release-notes/
- **Kant-en-klare planning per situatie [D]:** keuken, badkamer, verhuizen, tuin, uitbouw (30-09-2026); "Verhuizen naar nieuwbouw" met de volgorde opleverpunten → vloerverwarming → stucwerk → vloer → schilderwerk → keuken → badkamer → verhuizing [M]. Bron: https://www.plottbuild.com/situations/new-build/
- **Ruimtes [D]:** eigen ruimtes, voortgang "3/8", kleur per ruimte en fase.
- **Producten [D]:** productlijst met link, winkel, status (besteld/geleverd), "1/3 geleverd"; **productlink plakken vult gegevens automatisch** (01-12-2026).
- **Documenten [D]:** per project, koppelen aan taak, groeperen; EU-opslag, versleuteld [M].
- **AI via MCP [D]:** PLOTT is te gebruiken vanuit Claude/ChatGPT. Lezen (overzicht, taken per ruimte, afhankelijkheden, producten, documenttekst) en schrijven (taken maken, herplannen met meeschuiven, afhankelijkheden, producten, prijzen verversen). **Geen universele bevestigingsstap**: wijzigingen staan direct in PLOTT; verwijderen per stuk, verwijderde taken herstelbaar. Bron: https://www.plottbuild.com/nl/mcp/
- **Mobiel [D]:** tijdlijn op de telefoon **liggend**; snel taak toevoegen op elke pagina.
- **Niet gevonden:** kritiek pad, agenda/iCal, keuzes/beslissingen, opleverpunten-registratie, partner delen (niet in release notes).

### 3.2 MijnVerbouwPlanner (web, gratis tot 3 projecten / € 35.000; Verbouwer € 9,95 p/m)

- **Tijdlijn per week, afhankelijkheden, kritiek pad [M]:** taken die de einddatum bepalen worden gemarkeerd; slepen of uitrekken herberekent afhankelijke taken; **bij loslaten vraagt de app of alles mee moet schuiven** [M]. Bron: https://www.mijnverbouwplanner.nl/
- **Per persoon/aannemer een strook [M];** planning van de aannemer importeren uit Excel/PDF [M].
- **Agendasync** met Google/Apple en printen voor de keukendeur [M].
- **Opleverlijst** met foto's [M], offertes vergelijken, meerwerk, betaaltermijnen.
- **AI-coach "Bo" [M]:** in de webapp en via Telegram; maakt/wijzigt taken via chat, analyseert vertragingseffect op opleverdatum, ochtendupdate. In het voorbeeld handelt Bo **eerst en vraagt daarna** door; geen aparte goedkeuringsstap beschreven. Leest meterkastfoto in voor een groepenkaart. Bron: https://www.mijnverbouwplanner.nl/ai-verbouwcoach
- Sterk budgetgericht dashboard (budget vastgelegd vs. totaal).

### 3.3 RenoTasker (web + iOS/Android, € 12 p/m na 14 dagen proef, partner gratis)

- **Projectstructuur [D]:** project → ruimtes → taken, kosten, offertes. Eén taak kan in meerdere ruimtes [D]. Bron: https://www.renotasker.com/help
- **Planning [D]:** één projectstartdatum plus duur per taak vormt de tijdlijn. Afhankelijkheden niet gedocumenteerd → **[A] waarschijnlijk geen echte afhankelijkheden**.
- **Partner uitnodigen [D]:** uitnodiging maken, accepteren, intrekken.
- **Opleverlijst [D]:** probleem met foto, rapport om te tekenen, afvinken.
- **Bouwdepot [D]:** totaal, ingediend, uitbetaald, resterend.
- **AI [D/M]:** offerte-samenvatting en vergelijking, "Sfeerbeeld" (beeldgeneratie), "Kluscoach" met daglimiet; disclaimer "geen bouwkundig of financieel advies".

### 3.4 Bouwctrl (gratis budget; PRO € 19,99 eenmalig per project)

- **Budgetregels per bouwdeel** als structuur; transacties; offertes vergelijken; meer-/minderwerk [M].
- **Gantt (PRO) [M]:** 52 weken, slepen en uitrekken, vandaag-lijn; volgorde volgt budgetregels. Geen afhankelijkheden beschreven.
- Conclusie: financieel georiënteerd; relevant alleen voor onze optionele budgetmodule. Bron: https://bouwctrl.nl/

### 3.5 RenovMate (iOS, gratis met advertenties; Plus eenmalig; Pro abonnement)

- **Vandaag-scherm [M]:** projecten, taken van vandaag, weerwaarschuwing per adres (regen/vorst/wind bij buitenwerk).
- **"Nu en straks" [M]:** wie is er vandaag, wie komt hierna.
- **Vertraging melden met voorbeeld [M]:** de app toont welke latere stappen verschuiven **voordat** er iets verandert; Pro past alles in één keer toe en stelt een bericht op per getroffen uitvoerder (WhatsApp/Mail), met registratie wie wanneer is geïnformeerd. Bron: https://renovmate.app/
- **Werkdagen [M]:** weekenden standaard overgeslagen, Duitse feestdagen per deelstaat.
- **Versieherstel en PDF-rapport met gepland vs. werkelijk** (Plus) [M].
- **AI [M]:** eigen sleutel (Claude/GPT/Gemini) of Apple Intelligence on-device; vooral algemene vragen (vergunningen, kosten).
- Lokaal op het toestel, geen account; geen Android/web.

### 3.6 Tynko (Android, Polen)

- **Sjablonen [M]:** nieuwbouw-afwerking, renovatie oud huis, zelfbouw; fasen in afhankelijkheidsvolgorde (bedrading vóór stucwerk, tegels vóór vloer), met checklist per fase.
- **Opleverpunten [M]:** inspectiechecklist nieuwbouw + register met foto's, status en verantwoordelijke.
- **Bouwlogboek met foto's [M]**, voor/na per ruimte; bonnen lezen met AI; herinneringen vóór betaaldata.
- Klein (50+ downloads), niet Nederlands. Bron: Google Play-vermelding.

### 3.7 Overige

- **Dé Opleverapp [M]:** gratis, professioneel (vastgoed); rapport naar opdrachtgever. Bevestigt dat particulieren geen goede opleverapp hebben: een kans voor eenvoudige opleverpunten.
- **HomeZada [M]:** huisdossier op lange termijn (inventaris, onderhoud, garanties). Relevant voor onze P2 "digitaal huisdossier".

## 4. Vergelijkingsmatrix

Legenda: ● goed ondersteund · ◐ beperkt · ○ niet gevonden · bron-label tussen haken.

| Functionaliteit | PLOTT | MVP-lanner¹ | RenoTasker | Bouwctrl | RenovMate | Tynko | Home Planner |
|---|---|---|---|---|---|---|---|
| Tijdlijn/Gantt | ● [D] | ● [M] | ◐ [D] | ◐ PRO [M] | ● [M] | ◐ [M] | **Overnemen** |
| Afhankelijkheden (einde-begin) | ● [D] | ● [M] | ○ | ○ | ● [M] | ◐ volgorde [M] | **Overnemen** |
| Wachttijd/droogtijd | ● na taak [D] | ○ | ○ | ○ | ○ | ○ | **Verbeteren** (zichtbare wachttijd-activiteit + vertraging op afhankelijkheid) |
| Meeschuiven bij vertraging | ● direct [D] | ● met vraag [M] | ○ | ○ | ● met voorbeeld [M] | ○ | **Verbeteren** (altijd voorbeeld, vaste afspraken nooit stil) |
| Kritiek pad | ○ | ● [M] | ○ | ○ | ○ | ○ | **Later** (na betrouwbare basis) |
| Werkdagen / feestdagen | ○ | ○ | ○ | ○ | ● DE [M] | ○ | **Overnemen** (NL, configureerbaar) |
| Vaste afspraken uitvoerders | ○ | ◐ strook [M] | ○ | ○ | ◐ [M] | ○ | **Verbeteren** (vast/bevestigd + conflict) |
| Gepland vs. werkelijk / basislijn | ○ | ○ | ○ | ○ | ◐ rapport [M] | ○ | **Vereenvoudigen** (één basislijn) |
| Ongedaan maken / versieherstel | ◐ taak herstel [D] | ○ | ○ | ○ | ● [M] | ○ | **Overnemen** (planningswijziging terugdraaien) |
| Agenda/afspraken | ○ | ◐ sync [M] | ○ | ○ | ◐ [M] | ◐ [M] | **Overnemen** (maandraster uit Family Planner + iCal-feed) |
| Ruimtes | ● [D] | ○ | ● [D] | ○ | ◐ maten [M] | ● [M] | **Overnemen** (+ hiërarchie, "hele woning") |
| Fasen | ● kleur [D] | ○ | ○ | ◐ budgetregels | ● [M] | ● [M] | **Overnemen** |
| Producten met link/status | ● [D] | ◐ per klus [M] | ○ | ○ | ● [M] | ○ | **Overnemen** |
| Productgegevens uit URL | ● [D] | ○ | ○ | ○ | ○ | ○ | **Later** (P2, veilig ophalen) |
| Levering als voorwaarde voor werk | ○ | ○ | ○ | ○ | ○ | ○ | **Onderscheidend**: levering is een activiteit in de planning |
| Keuzes/beslissingen | ○ | ◐ offertes [M] | ◐ offertes [D] | ◐ offertes [M] | ◐ offertes [M] | ○ | **Onderscheidend**: licht keuzeregister met "nodig vóór" |
| Contacten | ○ | ◐ [M] | ○ | ○ | ◐ [M] | ● [M] | **Vereenvoudigen** (eenvoudig adresboek) |
| Documenten | ● [D] | ● [M] | ◐ bonnen [D] | ○ | ● [M] | ● [M] | **Overnemen** (koppelbaar aan alles) |
| Voortgangsfoto's | ○ | ◐ [M] | ◐ [D] | ○ | ● voor/na [M] | ● voor/na [M] | **Overnemen**, eenvoudig |
| Opleverpunten | ○ | ● [M] | ● [D] | ○ | ○ | ● [M] | **Overnemen** |
| Partner/samenwerken | ○² | ● meekijkers [M] | ● gratis [D] | ○ | ◐ iCloud [M] | ● [M] | **Overnemen** (twee leden, gelijk) |
| AI met projectkennis | ● extern via MCP [D] | ● Bo [M] | ● Kluscoach [D] | ○ | ◐ algemeen [M] | ◐ bonnen [M] | **Verbeteren** |
| AI-voorstel met bevestiging | ○ (direct) | ○ (direct) | — | — | — | — | **Onderscheidend** |
| AI-impact van vertraging | ○ | ● [M] | ○ | ○ | ○ | ○ | **Overnemen**, berekend door engine |
| Bericht aan uitvoerder opstellen | ○ | ○ | ◐ vragen [D] | ○ | ● Pro [M] | ○ | **Later** (AI stelt tekst op; zelf versturen) |
| Weerwaarschuwing | ○ | ○ | ○ | ○ | ● [M] | ○ | **Uitsluiten** (afbouw is binnenwerk; tuin later) |
| Sfeerbeeld/beeldgeneratie | ○ | ○ | ● [D] | ○ | ○ | ○ | **Uitsluiten** |
| Budget | ● [D] | ● [M] | ● [D] | ● [M] | ● [M] | ● [M] | **Optioneel, standaard uit** |
| Bouwdepot | ○ | ◐ | ● [D] | ○ | ○ | ○ | **P3** |
| Offertes vergelijken | ○ | ● [M] | ● AI [D] | ● PRO [M] | ● [M] | ○ | **Vereenvoudigen**: offerte = keuze met opties + document |
| Sjablonen | ● [D] | ◐ import [M] | ○ | ○ | ● [M] | ● [M] | **Vervangen** door AI-planvoorstel + één nieuwbouw-startset |
| Native app / offline | web | web | ● | ? | ● offline | ● | **PWA**, offline alleen lezen |

¹ MijnVerbouwPlanner. ² Niet in de release notes gevonden; kan bestaan.

## 5. Kernreizen bij concurrenten (voor zover zichtbaar)

| Reis | Patroon dat werkt | Bron |
|---|---|---|
| Project starten | Situatie kiezen → kant-en-klare takenlijst → aanpassen (PLOTT, Tynko); vragenlijstje voor eerste schatting (PLOTT) | [D]/[M] |
| Taak maken | Snelknop op elke pagina, ook mobiel (PLOTT) | [D] |
| Afhankelijkheid maken | Slepen van balk naar balk op de tijdlijn (PLOTT) | [D] |
| Vertraging | Melden → voorbeeld van verschuivingen → toepassen → uitvoerders informeren (RenovMate) | [M] |
| Herplannen | Balk slepen → vraag "alles mee laten schuiven?" (MijnVerbouwPlanner) | [M] |
| Opleverpunt | Foto maken → ruimte → afvinken → rapport (RenoTasker) | [D] |
| Partner | Uitnodiging per e-mail, gratis (RenoTasker) | [D] |
| AI | Chat die direct wijzigt (Bo, PLOTT-MCP) | [M]/[D] |

## 6. Beste ideeën om over te nemen

1. **Wachttijd/droogtijd als zichtbaar onderdeel van de planning** (PLOTT), niet als verborgen getal.
2. **Vertraging altijd als voorbeeld vóór toepassen** (RenovMate), met de vraag "wat mag meeschuiven?" (MijnVerbouwPlanner).
3. **"Nu en straks"-overzicht** (RenovMate): wie komt er vandaag en wie daarna.
4. **Snel toevoegen vanaf elke pagina** (PLOTT) en een vaste AI-knop.
5. **Productlink plakken** (PLOTT) als latere uitbreiding.
6. **Opleverpunt = foto + ruimte + verantwoordelijke + status** (RenoTasker, Tynko), met overzichtsrapport.
7. **Partner gratis en gelijkwaardig** (RenoTasker): bij ons twee gelijke leden.
8. **Kleur per fase en ruimte** op de tijdlijn (PLOTT).
9. **Planning per situatie als startpunt** (PLOTT/Tynko), bij ons via de AI of een eenvoudige nieuwbouw-startset.
10. **Herstelbaarheid** (PLOTT herstel van taken, RenovMate versieherstel).

## 7. Wat we bewust anders doen

- **AI wijzigt nooit direct.** PLOTT-MCP en Bo voeren direct uit; wij tonen voorstellen met bron, onzekerheid en impact.
- **Levering en keuze kunnen werk blokkeren.** Geen enkele onderzochte app koppelt "vloer kan pas als de vloer geleverd is" of "kleur nog niet gekozen" aan de planning. Dit is waar een nieuwbouw-afbouw vooral op vastloopt.
- **Financiën staan uit.** Bijna alle concurrenten zijn budget-eerst; wij plannings-eerst.
- **Vaste afspraken zijn heilig.** Geen enkele app maakt duidelijk onderscheid tussen een geschatte, berekende, bevestigde en vaste datum.
- **Eén gedeelde agenda** in het maandrasterpatroon dat wij al kennen uit Family Planner.

## 8. Conclusie

De markt voor particulieren is jong (PLOTT bestaat sinds juni 2026) en concurreert vooral op budget. Planning met echte afhankelijkheden is zeldzaam; levering en keuzes als blokkade ontbreekt overal; AI is óf algemeen óf voert direct uit. Home Planner hoeft geen product te verslaan, alleen onze spreadsheet en WhatsApp. Daarom: klein beginnen met een sterke planning, agenda en ruimtes, en snel in gebruik nemen.

## Bronnen

- https://www.mijnverbouwplanner.nl/ · https://www.mijnverbouwplanner.nl/ai-verbouwcoach
- https://www.renotasker.com/ · https://www.renotasker.com/help
- https://www.plottbuild.com/ · https://www.plottbuild.com/nl/release-notes/ · https://www.plottbuild.com/nl/mcp/ · https://www.plottbuild.com/situations/new-build/ · https://www.plottbuild.com/compare/
- https://bouwctrl.nl/
- https://renovmate.app/
- https://play.google.com/store/apps/details?id=pl.topapp.tynko
- https://apps.apple.com/nl/app/d%C3%A9-opleverapp/id1590491946
- https://apps.apple.com/us/app/homezada-mobile/id473722482
