# Gebruikersreizen

> Personen: **Matthijs** en **partner** (in voorbeelden "Lisa"; fictief). Voorbeeldgegevens zijn fictief. Schermnamen verwijzen naar [INFORMATION_ARCHITECTURE.md](INFORMATION_ARCHITECTURE.md); wireframes in [UX_CONCEPT.md](UX_CONCEPT.md).

Elke reis: doel · startpunt · stappen · resultaat · randgevallen. "D" = desktop, "M" = mobiel.

---

## R1 — Een nieuw project aanmaken (eenmalig, D)

**Doel:** binnen 10 minuten een werkbare basis.

1. Eerste login → welkomstscherm "Jullie woning" → naam ("Ons huis, Lindelaan"), adres (optioneel), **doelverhuisdatum**, startdatum afbouw.
2. Werkweek: ma–vr voorgeselecteerd; feestdagen NL aan; "bouwvak of eigen vrije periodes toevoegen?" (overslaan mag).
3. Startset kiezen: **"Nieuwbouw afbouw"** (voorgestelde fasen + ruimtes + ± 20 typische activiteiten, allemaal als *voorgesteld* gemarkeerd) of **"Leeg beginnen"**.
4. Partner uitnodigen (e-mail) — kan ook later.
5. Resultaat: Overzicht met doel- en prognoseverhuisdatum.

**Randgevallen:** startset bevat geen technische eisen (droogtijden staan als "te controleren"); alles verwijderbaar.

## R2 — Ruimtes toevoegen (D/M)

1. Ruimtes → "+ Ruimte" → naam, soort (verdieping, ruimte, buitenruimte), valt onder (bijv. "Begane grond").
2. Optioneel afmetingen (l × b × h in m, oppervlakte berekend) en notities.
3. Volgorde slepen (D) of pijltjes (M).

**Resultaat:** ruimte verschijnt in filters, formulieren en ruimteoverzicht. **Randgeval:** ruimte met gekoppelde records verwijderen → records gaan naar "Hele woning", met bevestiging.

## R3 — Een activiteit (taak) maken (M, snel)

1. Plusknop (overal) → "Activiteit".
2. Titel "Stopcontacten woonkamer laten verwijderen"; soort standaard **Taak** (wisselbaar); ruimte; optioneel datum of "na …" (voorganger kiezen).
3. Opslaan. Zonder datum en voorganger → staat in "Nog te plannen".

**Resultaat:** in Planning-lijst, Overzicht ("deze week" als datum in deze week), ruimtepagina. Maximaal 3 velden verplicht: titel, soort (voorgevuld), project (impliciet).

## R4 — Een verbouwplanning opzetten (D)

1. Planning → Tijdlijn. Snel achter elkaar invoeren in de lijst (Enter = nieuwe regel, Tab = volgende kolom: titel · soort · fase · ruimte · duur · uitvoerder).
2. Afhankelijkheden: in het detailpaneel "Start na …" kiezen, of op de tijdlijn slepen van het eindbolletje naar de volgende balk.
3. Wachttijd: "Droogtijd stucwerk" als activiteit soort **Wachttijd**, duur 14 kalenderdagen, label "te controleren bij stukadoor" — of als wachttijd op de afhankelijkheid.
4. Vaste afspraken: "Stukadoor" → planningswijze **Vast** 12-01 t/m 16-01.
5. Mijlpaal "Verhuizing" achteraan; de engine berekent de prognose.
6. Alternatief: **Vraag AI** "Maak een planning voor de woonkamer: stucen, schilderen, vloerverwarming, PVC-vloer, verlichting, gordijnen" → voorstel (R11).

**Resultaat:** samenhangende tijdlijn; conflicten rood gemarkeerd met uitleg.

## R5 — Afhankelijkheden toevoegen (D/M)

1. Activiteit openen → "Afhankelijk van" → "+ Voorganger" → zoeken.
2. Optioneel wachttijd: "+ 2 werkdagen".
3. Bij opslaan: impactvoorbeeld als er iets verschuift (R7).

**Randgeval cyclus:** "Dit kan niet: *Vloer* wacht al (via *Plinten*) op *Schilderen*." Opslaan geblokkeerd.

## R6 — Een afspraak met een uitvoerder registreren (M)

Situatie: de elektricien belt: "Ik kom dinsdag 13 januari om 8 uur."

1. Plusknop → "Afspraak" → titel "Elektricien: stopcontacten afmonteren", di 13-01-2027 08:00–12:00, contact Elektricien, ruimte Woonkamer.
2. "Hoort bij activiteit?" → "Stopcontacten verwijderen" → keuze: **"Activiteit op deze datum vastzetten"** (aan).
3. Opslaan → impactvoorbeeld als de vastgezette datum opvolgers raakt.

**Resultaat:** afspraak in de agenda (met tijd), activiteit vast op 13-01; opvolgers herberekend na bevestiging.

## R7 — Een vertraagde activiteit bijwerken (M/D)

Situatie: "De stukadoor begint drie dagen later."

1. Activiteit "Stucwerk woonkamer" → "Datum wijzigen" of "Vertraging melden" → +3 werkdagen.
2. **Impactvoorbeeld** (bottom sheet / zijpaneel):
   - Verschuift: Droogtijd (+3), Schilderen (+3), PVC-vloer (+3).
   - Ongewijzigd: alles buiten deze keten.
   - **Conflict:** "Vloerlegger (vast 02-02) valt nu vóór het einde van Schilderen (04-02)."
   - Verhuisprognose: 14-03 → 17-03 (doel 01-03: 16 dagen te laat).
3. Keuzes: **Toepassen** · **Toepassen en vaste afspraak handmatig oplossen** (conflict blijft zichtbaar op Overzicht) · **Annuleren**.
4. Na toepassen: melding "Planning bijgewerkt · Ongedaan maken".

**Resultaat:** alleen de keten verschuift; vaste afspraak niet; conflict als actiepunt op Overzicht; wijziging in historie en terug te draaien.

## R8 — De impact van een wijziging begrijpen (D)

1. Overzicht → "Planningsconflicten (1)" → klik.
2. Tijdlijn springt naar het conflict; keten gemarkeerd (voorgangers en opvolgers), overige balken gedimd.
3. Uitlegpaneel: "Waarom: Schilderen eindigt 04-02 door Stucwerk (+3) → Droogtijd (14 d)." Acties: vaste afspraak verzetten (opent afspraak), wachttijd aanpassen, accepteren (markeren als bekend).
4. Optioneel: "Vraag AI wat de opties zijn" → AI legt uit met de engine-uitkomst en stelt alternatieven voor.

## R9 — Een open keuze vastleggen (M)

1. Plusknop → "Keuze" → "Welke PVC-vloer?" · uiterlijk 15-01 · ruimte Woonkamer · **nodig vóór** "PVC-vloer leggen".
2. Opties toevoegen: foto of link, naam, voor- en nadelen, optioneel prijs (alleen als budget aan staat).
3. Later: "Besluiten" → optie kiezen → aanbieding: **"Maak product aan (status Gekozen)"** en/of **"Maak bestelactiviteit"**.

**Resultaat:** zolang open en na "uiterlijk op" → op Overzicht onder "Keuzes die werk blokkeren".

## R10 — Een productlevering registreren (M)

Situatie: orderbevestiging PVC-vloer, levering verwacht week 4.

1. Product "PVC-vloer Eik naturel" → status **Besteld** → besteldatum vandaag → verwachte levering 22-01 (geschat).
2. "Levering koppelen" → nieuwe levering "Levering vloer" (soort Levering, planningswijze Vast, status geschat) → **"PVC-vloer leggen" wacht op deze levering** (afhankelijkheid).
3. Bij levering: "Geleverd" tikken (aantal compleet of deels) → werkelijke datum = vandaag.

**Randgeval:** levering verschuift naar 05-02 → impactvoorbeeld zoals R7; waarschuwing "levering na nodig-op".

## R11 — De AI vragen activiteiten te maken of bij te werken (M/D)

Situatie (getypt of ingesproken): *"De stukadoor heeft gebeld. Hij begint drie dagen later. Ook moeten we vooraf alle stopcontacten veilig laten verwijderen."*

1. AI-knop → tekst of microfoon → versturen.
2. AI leest via tools: activiteit "Stucwerk" (gevonden: 1 match), afhankelijkheden, vaste afspraken.
3. AI vraagt de engine om `simuleerPlanningswijziging`.
4. Antwoord in gewone taal + **voorstellenkaart** met 3 acties:
   - Wijzig startdatum Stucwerk woonkamer 12-01 → 15-01 (*bron: "begint drie dagen later"*; onzeker: "drie werkdagen of kalenderdagen? Aangenomen werkdagen").
   - Nieuwe activiteit "Stopcontacten veilig laten verwijderen" (Voorbereiding, ruimte onbekend → "welke ruimtes?"), uitvoerder: *ontbreekt*.
   - Afhankelijkheid: Stucwerk wacht op deze voorbereiding.
   - Impact: 3 activiteiten +3 dagen; 1 conflict met vloerlegger; verhuisprognose +3.
5. Elke actie: aan/uit, bewerken. Waarschuwing: "Laat elektra veilig afmonteren door een erkend installateur."

## R12 — AI-voorstellen beoordelen en goedkeuren (M/D)

1. Op de voorstellenkaart: per actie **Bewerken** (opent het normale formulier, voorgevuld) of uitvinken.
2. **"Geselecteerde toepassen (3)"** → server controleert versies ("Stucwerk is intussen gewijzigd door Lisa — voorstel verouderd, opnieuw berekenen?").
3. Alles in één transactie; daarna "Toegepast · Ongedaan maken".
4. **Afwijzen** → voorstel gearchiveerd, niets gewijzigd.

**Randgevallen:** tweede tik op Toepassen doet niets (idempotent); voorstel ouder dan 7 dagen vervalt.

## R13 — Hetzelfde project op een ander apparaat openen (M)

1. Lisa installeert de app (PWA) op haar telefoon → inloggen met e-mail → code uit mail.
2. Ziet direct hetzelfde project.
3. Matthijs vinkt op de laptop "Plinten bestellen" af → binnen enkele seconden afgevinkt op Lisa's telefoon (realtime signaal + ophalen).
4. Bewerken beiden tegelijk dezelfde activiteit → tweede opslag krijgt "Intussen gewijzigd door Matthijs. Bekijk en opnieuw opslaan."

---

## Dagelijkse microreizen (mobiel)

| Situatie | Pad | Tikken |
|---|---|---|
| Wat moet vandaag? | App openen → Overzicht | 1 |
| Taak afvinken | Overzicht → vinkje | 2 |
| Opleverpunt vastleggen | Plus → Opleverpunt → foto → ruimte → opslaan | 5 |
| Uitvoerder bellen | Contacten → naam → bellen | 3 |
| "Wanneer komt de keuken?" | AI-knop → vraag | 2 + tekst |
| Waar wachten we op? | Overzicht → "Wachten op" | 2 |
