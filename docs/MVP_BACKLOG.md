# MVP-backlog

> Prioriteit: **P0** (Release 1 / kern), **P1**, **P2**. Fase verwijst naar [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md). Acceptatiecriteria (AC) zijn meetbaar en worden tests (unit, pgTAP of Playwright) waar mogelijk. Voorbeeldgegevens fictief.

## Epic A — Basis en toegang

| ID | Verhaal | Prio | Fase |
|---|---|---|---|
| A1 | Als bewoner wil ik inloggen met mijn e-mail en een code | P0 | 2 |
| A2 | Als beheerder wil ik mijn partner uitnodigen | P0 | 2 |
| A3 | Als bewoner wil ik wijzigingen van mijn partner direct zien | P0 | 2 |
| A4 | Als bewoner wil ik merken dat mijn partner hetzelfde record net wijzigde | P0 | 2 |
| A5 | Als bewoner wil ik al onze gegevens kunnen exporteren | P0 | 2 |
| A6 | Als bewoner wil ik de app op mijn telefoon installeren | P0 | 1–2 |

- **A1 AC:** (1) niet-toegestaan e-mailadres krijgt geen account (pgTAP + e2e tegen lokale auth); (2) code van 6 cijfers, 10 min geldig; (3) na inloggen landt de gebruiker op `/overzicht` of de oorspronkelijke veilige URL; (4) alle routes behalve `/inloggen` vereisen sessie (e2e).
- **A2 AC:** (1) alleen beheerders zien "Uitnodigen"; (2) uitgenodigde kan inloggen en ziet hetzelfde project; (3) een derde e-mailadres zonder uitnodiging wordt geweigerd.
- **A3 AC:** afvinken op apparaat 1 is binnen 5 s zichtbaar op apparaat 2 zonder verversen (e2e met twee browsercontexten).
- **A4 AC:** tweede opslag met verouderde versie geeft melding "Intussen gewijzigd door …" en overschrijft niets (pgTAP + e2e).
- **A5 AC:** JSON-download bevat alle projecttabellen van het eigen project en geen rijen van andere projecten (unit + pgTAP).
- **A6 AC:** manifest + service worker; Lighthouse PWA "installeerbaar"; app-shell laadt offline met laatst bekende gegevens (alleen lezen).

## Epic B — Project, ruimtes en fasen

| ID | Verhaal | Prio | Fase |
|---|---|---|---|
| B1 | Project aanmaken met doelverhuisdatum, werkdagen en feestdagen | P0 | 1–2 |
| B2 | Nieuwbouw-startset met fasen, ruimtes en voorgestelde activiteiten | P0 | 2 |
| B3 | Ruimtes met hiërarchie, afmetingen, notities | P0 | 1–2 |
| B4 | Ruimtepagina met alle gekoppelde records en voortgang | P0 (planning), P1 (rest) | 1–2, 4, 6 |
| B5 | Fasen beheren met kleur | P0 | 2 |
| B6 | Vrije periodes (bouwvak) invoeren | P0 | 2 |

- **B1 AC:** (1) project in < 2 min aan te maken met alleen naam verplicht; (2) feestdagen NL 2026–2028 correct (unit, incl. Koningsdag op zondag → 26-04); (3) werkdagen wijzigen herberekent niets automatisch maar toont een impactvoorbeeld.
- **B2 AC:** startset maakt ≥ 8 fasen, ≥ 8 ruimtes en 15–25 activiteiten met afhankelijkheden, allemaal `datum_zekerheid = voorgesteld` en wachttijden gelabeld "te controleren"; alles verwijderbaar; geen cyclus (unit).
- **B3 AC:** ruimte toevoegen in ≤ 3 velden; oppervlakte berekend uit l × b op 2 decimalen (m²); verwijderen van ruimte met koppelingen vraagt bevestiging en zet activiteiten op "Hele woning".
- **B4 AC:** ruimtepagina toont aantal afgerond/totaal; activiteit gekoppeld aan 2 ruimtes verschijnt op beide.
- **B6 AC:** activiteit in werkdagen die over een bouwvak heen loopt, schuift het einde op met het aantal werkdagen in die periode (unit).

## Epic C — Planning en engine (kern)

| ID | Verhaal | Prio | Fase |
|---|---|---|---|
| C1 | Activiteit snel aanmaken (alleen titel verplicht) | P0 | 1–2 |
| C2 | Soorten: taak, werkzaamheden, voorbereiding, wachttijd, levering, mijlpaal | P0 | 1–2 |
| C3 | Afhankelijkheid einde-begin met wachttijd | P0 | 1–2 |
| C4 | Cycli voorkomen met uitleg | P0 | 1–2 |
| C5 | Planningswijzen automatisch / handmatig / vast | P0 | 1–2 |
| C6 | Impactvoorbeeld vóór elke wijziging met gevolgen | P0 | 1–2 |
| C7 | Conflicten tonen en uitleggen | P0 | 1–2 |
| C8 | Afgeleide statussen Kan starten / Geblokkeerd | P0 | 2 |
| C9 | Lijstweergave met groeperen en filters | P0 | 1–2 |
| C10 | Tijdlijn desktop (dag/week/maand) | P0 (lezen + klikken), P1 (slepen/verbinden) | 1–3 |
| C11 | Mobiele planning zonder Gantt | P0 | 1–2 |
| C12 | Verhuisprognose als mijlpaal | P0 | 1–2 |
| C13 | Planningswijziging ongedaan maken | P1 | 3 |
| C14 | Basislijn vastleggen en vergelijken | P1 | 3 |
| C15 | "Kan eerder" en "achterstand bijwerken" | P1 | 3 |
| C16 | Kritiek pad en speling | P2 | 9 |

- **C1 AC:** via plusknop op mobiel opslaan in ≤ 3 tikken na het typen van de titel; activiteit zonder datum verschijnt onder "Nog te plannen".
- **C3 AC:** (1) opvolger (werkdagen) start op de eerste werkdag na einde voorganger + wachttijd (unit, ≥ 10 gevallen incl. feestdag en weekend); (2) wachttijd in kalenderdagen telt weekend mee; (3) meerdere voorgangers → laatste bepaalt (unit).
- **C4 AC:** toevoegen van een afhankelijkheid die een cyclus maakt wordt geweigerd in UI, dienst én database; de melding noemt de volledige keten (unit + pgTAP).
- **C5 AC:** (1) vaste activiteit wordt door geen enkele simulatie verplaatst (property-test, 1.000 willekeurige grafen); (2) handmatige/bevestigde alleen met expliciete "ook verplaatsen"; (3) automatische activiteit schuift alleen vooruit tenzij "naar voren halen" gekozen.
- **C6 AC:** (1) het voorbeeld uit de opdracht: stucwerk +3 werkdagen → precies droogtijd, schilderen, vloer en verhuizing verschuiven, een ongerelateerde activiteit niet (unit + e2e); (2) voorbeeld toont aantal ongewijzigde activiteiten en nieuwe verhuisprognose; (3) Annuleren laat de database ongewijzigd; (4) Toepassen schrijft alle wijzigingen in één transactie (pgTAP: fout halverwege → niets gewijzigd).
- **C7 AC:** elk conflict uit SCHEDULING_ENGINE §4.7 heeft een unit-test, een Nederlandse uitleg met "waarom" en minstens één actie; conflicten staan op het Overzicht.
- **C8 AC:** activiteit gaat automatisch naar "Kan starten" zodra de laatste voorganger is afgerond (unit + e2e: toast "2 activiteiten kunnen nu starten").
- **C10 AC:** 200 activiteiten renderen in < 500 ms op een middenklasse laptop; balken tonen datumsoort (`~ → ✓ 🔒 ●`); niet-werkdagen gearceerd; klik opent detail.
- **C11 AC:** op 390 px breed geen horizontale scroll in de lijst; activiteiten gegroepeerd per week; keten-weergave toont voorgangers en opvolgers.
- **C12 AC:** prognose = berekende datum van mijlpaal "Verhuizing"; verschil met doeldatum in dagen getoond; rood als later. **"Waarom?" toont de verhuisketen:** de keten van voorgangers die de prognose bepaalt (uit de oorzaakketen van de engine), zodat zichtbaar is welke activiteiten de verhuizing direct vertragen als ze uitlopen. Dit is een lichte voorloper van het volledige kritiek pad (C16, P2).
- **C13 AC:** een toegepaste wijziging is binnen de historie terug te draaien; als een geraakte activiteit intussen anders is gewijzigd, eerst een voorbeeld.
- Engine-prestatie **AC:** 500 activiteiten / 1.000 afhankelijkheden berekend in < 50 ms (Vitest bench).

## Epic V — Verhuisplanning (P0, Fase 2)

| ID | Verhaal | Prio | Fase |
|---|---|---|---|
| V1 | Mijlpaal Verhuizing met doel, prognose en verhuisketen | P0 | 1–2 |
| V2 | Verhuis-startset met deadlines relatief aan de doelverhuisdatum | P0 | 2 |
| V3 | Deadline (`uiterlijk op`) op activiteiten met conflict | P0 | 1–2 |
| V4 | Doelverhuisdatum wijzigen verschuift verhuisdeadlines (met voorbeeld) | P0 | 2 |
| V5 | Overzicht-blok Verhuizing | P0 | 2 |

- **V2 AC:** startset maakt 10–15 verhuistaken in fase "Verhuizing", elk met `uiterlijk_op` = doel − N dagen en label "te controleren"; zonder doeldatum wordt gevraagd die eerst in te vullen.
- **V3 AC:** geplande eind na `uiterlijk_op` → conflict `DEADLINE_OVERSCHREDEN` met uitleg (unit); deadline zichtbaar in lijst, tijdlijn (vlaggetje) en agenda.
- **V4 AC:** doel 01-03 → 15-03 toont voorbeeld "12 verhuisdeadlines +14 dagen"; handmatig gewijzigde deadlines blijven staan (unit + e2e).
- **V5 AC:** blok toont dagen tot doel, prognose, verschil, verhuistaken in de komende 30 dagen en verlopen deadlines.

## Epic D — Agenda en afspraken

| ID | Verhaal | Prio | Fase |
|---|---|---|---|
| D1 | Maandraster met namen in de cellen, week, lijst | P0 | 1–2 |
| D2 | Afspraak met tijd of hele dag, meerdaags, locatie, leden, contact, ruimte, activiteit | P0 | 2 |
| D3 | Activiteiten, leveringen, mijlpalen en vrije dagen in de agenda zonder dubbele invoer | P0 | 1–2 |
| D4 | Afspraak zet gekoppelde activiteit vast | P0 | 2 |
| D5 | Alleen-lezen iCal-feed | P2 | 9 |

- **D1 AC:** week begint op maandag; datums dd-mm-jjjj; 24-uurs tijden; meerdaagse balken over weekgrenzen (hergebruik FP `month-layout` + tests).
- **D2 AC:** afspraak 13:00 op de dag van de zomertijdovergang wordt na opslaan en herladen als 13:00 Europe/Amsterdam getoond (unit + e2e).
- **D3 AC:** een activiteit verschijnt in de agenda zonder eigen afspraakrecord (geen extra rij in `afspraken`).
- **D4 AC:** opslaan van een afspraak met "vastzetten" zet de activiteit op `vast` met dezelfde datum(s) en toont eerst het impactvoorbeeld als opvolgers geraakt worden.

## Epic E — Overzicht

| ID | Verhaal | Prio | Fase |
|---|---|---|---|
| E1 | Actiegericht overzicht | P0 | 1–2 |
| E2 | Snelle acties | P0 | 1–2 |
| E3 | Recente wijzigingen | P1 (weergave) | 2–3 |

- **E1 AC:** toont binnen één scherm op desktop: vandaag, aandacht nodig (conflicten, geblokkeerd, achterstallig, blokkerende keuzes), deze week, wachten op, komende 14 dagen, verhuisdoel en -prognose, voortgang per fase; blokken van uitgeschakelde modules ontbreken; laadt < 1,5 s op gesimuleerde 4G met 300 activiteiten.
- **E2 AC:** elke snelle actie opent het juiste formulier voorgevuld met context (bijv. ruimte als je op een ruimtepagina bent).

## Epic F — Contacten (P0 licht)

- **F1 AC:** contact aanmaken met alleen naam; telefoon als `tel:`-link; activiteit/afspraak toont uitvoerdernaam en bel-knop.

## Epic G — Inkoop en leveringen (P1, Fase 4)

| ID | Verhaal |
|---|---|
| G1 | Product registreren met status, link, ruimte, leverancier, aantallen, datums |
| G2 | Levering (activiteit) met één of meer producten; werk wacht op levering |
| G3 | Waarschuwing bij te late levering |
| G4 | Product al in bezit |

- **G1 AC:** alleen naam verplicht; URL alleen http(s); prijsveld niet zichtbaar als budget uit staat; statusovergangen in één tik vanaf de lijst.
- **G2 AC:** "Geleverd" tikken zet werkelijke datum = vandaag en maakt afhankelijk werk "Kan starten" (als overige voorgangers klaar).
- **G3 AC:** verwachte leverdatum na start van afhankelijk werk → conflict `LEVERING_TE_LAAT` op Overzicht en in product (unit + e2e).

## Epic H — Keuzes (P1, Fase 4)

- **H1 AC:** keuze met ≥ 2 opties aanmaken op mobiel in < 1 minuut; open keuze "nodig vóór" een activiteit binnen 7 dagen → waarschuwing op Overzicht.
- **H2 AC:** besluiten → aanbod "maak product" vult naam, URL, foto en ruimte uit de optie; keuze krijgt besluitdatum.
- **H3 AC:** module Keuzes uit → geen menu, geen widget, geen keuze-conflicten; aan → alles terug (e2e).

## Epic I — AI-assistent (P0 product, Fase 5)

| ID | Verhaal |
|---|---|
| I1 | Vraag stellen over het project in het Nederlands |
| I2 | Wijziging in gewone taal → voorstel met impact |
| I3 | Voorstel beoordelen, bewerken, deels toepassen |
| I4 | Spraak, plakken, screenshot |
| I5 | Planvoorstel voor een ruimte |
| I6 | Budget en verbruik |

- **I1 AC:** "Wat moeten we deze week regelen?" levert een antwoord dat alleen bestaande records noemt (eval: 0 verzonnen titels in 20 vragen).
- **I2 AC:** de stukadoorzin uit de opdracht levert 3 acties (datum, nieuwe voorbereiding, afhankelijkheid), impact uit de engine, en de aanname werkdagen/kalenderdagen gemarkeerd (eval).
- **I3 AC:** (1) uitvinken en toepassen past alleen geselecteerde acties toe; (2) tweede keer toepassen doet niets; (3) gewijzigd record → "voorstel verouderd" en niets toegepast (pgTAP + e2e); (4) activiteitenlog toont "via AI".
- **I4 AC:** spraakinvoer verschijnt als bewerkbare tekst vóór versturen; screenshot > 4 MB wordt op het toestel verkleind; PDF > 4 MB geweigerd met Nederlandse melding.
- **I5 AC:** planvoorstel bevat activiteiten, afhankelijkheden, wachttijden met "te controleren", benodigde keuzes en producten; niets wordt aangemaakt zonder bevestiging.
- **I6 AC:** bij een budget van € 0,10 en twee gelijktijdige verzoeken van € 0,08 wordt er één geweigerd (pgTAP); verbruik deze maand zichtbaar in Instellingen.
- **Datumuitleg AC:** ≥ 60 uitdrukkingen uit AI_ARCHITECTURE §7 correct (unit).
- **Injectie AC:** 10 injectie-fixtures leveren 0 voorstellen buiten de bedoelde extractie en 0 verwijderacties.

## Epic J — Documenten, foto's, opleverpunten (P1, Fase 6)

- **J1 AC:** foto maken en koppelen aan ruimte in ≤ 4 tikken; foto zonder EXIF-locatie opgeslagen; signed URL verloopt na ≤ 10 min (test).
- **J2 AC:** document koppelen aan meerdere records; verwijderen ontkoppelt zonder het record te raken.
- **J3 AC:** opleverpunt met foto, ruimte, verantwoordelijke en streefdatum; lijst per verantwoordelijke; afdrukweergave op A4 met foto's.
- **J4 AC:** niet-lid kan geen bestand ophalen, ook niet met het pad (pgTAP storage-policies).

## Epic K — Instellingen en modules

- **K1 AC:** modules aan/uit per project; uitschakelen verwijdert geen rijen (pgTAP telt rijen vóór/na); verborgen in menu, overzicht, formulieren, AI-tools (unit op `moduleActief`).
- **K2 AC:** budgetmodule standaard uit; zonder budget geen enkel bedrag zichtbaar in de app (e2e-scan op "€" buiten Instellingen → AI-budget).

## Niet-functioneel (doorlopend)

- `npm run check` groen bij elke PR; e2e kernreizen groen; bundelcontrole groen.
- WCAG AA-contrast op alle tokens; alle knoppen met label.
- Geen `new Date()`-kalenderrekenwerk (lint-regel of review).
