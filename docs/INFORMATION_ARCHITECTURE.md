# Informatiearchitectuur

## 1. Uitgangspunten

- **Weinig hoofdnavigatie.** Het voorgestelde menu had 11 items; dat is te veel voor dagelijks gebruik. Taken en Planning zijn samengevoegd; documenten en foto's heten samen "Archief"; minder gebruikte modules staan onder "Meer" op mobiel.
- **Overzichten nooit alleen via ruimtes.** Ruimte is een filter en een pagina, geen verplichte ingang.
- **AI en snel toevoegen zijn globaal**, geen menu-items.
- **Eén plek per record;** andere schermen tonen het, verwijzen ernaar en openen hetzelfde detailpaneel.

## 2. Navigatie

### Desktop (zijbalk, ≥ 1024 px)

```
Ons huis ▾                      (projectnaam; projectkiezer pas bij >1 project)
───────────────
⌂  Overzicht
▤  Planning          (Lijst · Tijdlijn)
▦  Agenda            (Maand · Week · Lijst)
◫  Ruimtes
───────────────
🛒 Inkoop            (Producten · Leveringen)      [module]
?  Keuzes                                          [module]
✓  Opleverpunten                                   [module]
🗀  Archief           (Documenten · Foto's)         [module]
☎  Contacten                                       [module]
€  Budget                                          [module, standaard uit]
───────────────
⚙  Instellingen
───────────────
[✨ Vraag AI]   [+ Nieuw]                           (vast onderaan, sneltoetsen / en N)
```

### Mobiel (tabbalk, < 768 px)

```
[ Overzicht ] [ Planning ] [ ＋ ] [ Agenda ] [ Meer ]
                              ↑ plusknop: Activiteit · Afspraak · Keuze · Product · Foto · Opleverpunt · Document
✨ AI-knop zwevend rechtsonder boven de tabbalk (op elk scherm)
"Meer": Ruimtes · Inkoop · Keuzes · Opleverpunten · Archief · Contacten · Instellingen
```

Ruimtes staat op mobiel onder "Meer" én bereikbaar via elke ruimtechip. Als de PO Ruimtes vaker mobiel gebruikt dan Agenda, ruilen we (keuze na het prototype).

### Tablet (768–1023 px)

Inklapbare zijbalk (alleen iconen), verder als desktop; tijdlijn beschikbaar in liggende stand.

## 3. Schermen en routes

Routes zijn Nederlands (zichtbaar voor gebruikers). Detail opent als zijpaneel (desktop) of bottom sheet/volledig scherm (mobiel), met eigen URL voor delen en terugknop.

| Route | Scherm | Inhoud |
|---|---|---|
| `/inloggen` | Inloggen | E-mail → 6-cijferige code |
| `/welkom` | Eerste keer | Project aanmaken (R1), partner uitnodigen |
| `/overzicht` | Overzicht | Zie UX_CONCEPT §3.1 |
| `/planning` | Planning — Lijst | Groepeer op fase/ruimte/status/week; filters; snelle invoer |
| `/planning/tijdlijn` | Planning — Tijdlijn | Gantt (desktop/tablet), dag/week/maand |
| `/planning/[id]` | Activiteit | Detail, afhankelijkheden, gekoppelde records, historie |
| `/agenda` | Agenda | Maand (standaard), `?weergave=week|lijst` |
| `/agenda/afspraak/[id]` | Afspraak | Detail |
| `/ruimtes` | Ruimtes | Boom met voortgang per ruimte |
| `/ruimtes/[id]` | Ruimte | Tabs: Planning · Inkoop · Keuzes · Opleverpunten · Archief · Gegevens |
| `/inkoop` | Producten | Per status of ruimte; `/inkoop/leveringen` lijst van leveringen |
| `/inkoop/[id]` | Product | Detail |
| `/keuzes`, `/keuzes/[id]` | Keuzes | Open eerst, gesorteerd op "uiterlijk op" |
| `/opleverpunten`, `/opleverpunten/[id]` | Opleverpunten | Per status of verantwoordelijke; afdrukweergave |
| `/archief` | Archief | Documenten en foto's, filters op soort/ruimte/categorie |
| `/contacten`, `/contacten/[id]` | Contacten | Zoekbaar; bellen/mailen |
| `/assistent` | AI-gesprek (volledig scherm) | Ook als paneel vanaf elk scherm |
| `/instellingen` | Instellingen | Project, werkdagen & vrije dagen, fasen, modules, leden, AI-budget, export, account |

## 4. Objectmodel voor gebruikers (begrippen)

| Begrip in UI | Betekenis | Technisch |
|---|---|---|
| **Activiteit** | Alles op de planning | `activiteiten` |
| Taak | Doen we zelf | `soort = taak` |
| Werkzaamheden | Door een uitvoerder | `soort = werkzaamheden` |
| Voorbereiding | Regelen vóór een uitvoerder komt | `soort = voorbereiding` |
| Wachttijd / Droogtijd | Periode waarin niets kan | `soort = wachttijd` |
| Levering | Producten komen binnen | `soort = levering` |
| Mijlpaal | Moment zonder duur | `soort = mijlpaal` |
| **Afspraak** | Iets met een tijdstip in de agenda | `afspraken` |
| **Keuze** | Nog te nemen beslissing | `keuzes`, `keuze_opties` |
| **Product** | Wat we overwegen, kopen of hebben | `producten` |
| **Opleverpunt** | Gebrek of onvolledig werk | `opleverpunten` |
| **Uitvoerder / Leverancier** | Contact | `contacten` |
| Meerwerk / Minderwerk | Label/categorie op activiteit of document; financieel pas met budgetmodule | categorie |
| Bouwdepot | Alleen in financiële module (P3) | — |

## 5. Modules: zichtbaarheid en gedrag bij uitschakelen

Instelling per project (`projecten.modules`). Moduleschakelaars zijn **geen** autorisatie: RLS en diensten blijven gelden.

| Module | Standaard | Uit = verborgen | Wat blijft werken |
|---|---|---|---|
| AI-assistent | Aan (zodra gebouwd) | AI-knop, AI-widget, AI-instellingen | Alles; geen AI-aanroepen mogelijk (ook server-side geweigerd) |
| Inkoop (producten) | Aan | Menu, productwidgets, productvelden, productkoppelingen in formulieren, AI-producttools | **Leveringen blijven activiteiten** in de planning (soort Levering); gekoppelde productnamen worden niet getoond. Planning breekt dus niet. |
| Keuzes | Aan | Menu, widget, "nodig vóór"-blokkades en -conflicten, AI-keuzetools | Activiteiten; de blokkade door een open keuze telt **niet** meer mee (bewust: uitgeschakeld = genegeerd), wel een melding in Instellingen "3 open keuzes zijn verborgen" |
| Contacten | Aan | Menu, contactkeuze in formulieren | Bestaande koppelingen blijven in de data; uitvoerdernaam blijft als tekst zichtbaar op de activiteit |
| Archief | Aan | Menu, uploadknoppen, documentkoppelingen | Bestanden blijven opgeslagen, export bevat ze |
| Opleverpunten | Aan | Menu, widget | Activiteiten die uit een opleverpunt kwamen blijven gewone activiteiten |
| Budget | **Uit** | Tab, widgets, prijsvelden, financiële AI-tools en meldingen | Ingevoerde prijzen blijven bewaard, niet zichtbaar |
| Financiële administratie | **Uit** | Idem | — |

Regels:
1. Uitschakelen verwijdert nooit data; weer inschakelen toont alles terug.
2. De planningsengine kijkt alleen naar activiteiten en afhankelijkheden; producten en keuzes beïnvloeden alleen **conflicten en blokkades**, niet de berekende datums. Daardoor kan een module uit zonder dat datums veranderen.
3. Eén functie `moduleActief(project, module)` in `src/domain/modules` wordt door UI, diensten, AI-toolselectie en meldingen gebruikt.

## 6. Zoeken en filters

- Globale zoekbalk (desktop `Ctrl/⌘ K`): activiteiten, afspraken, producten, keuzes, contacten, ruimtes, documenten op titel.
- Standaardfilters Planning: Openstaand · Deze week · Geblokkeerd · Wacht · Per ruimte · Per fase · Per uitvoerder · Zonder datum.
- Filters in de URL zodat terugknop en delen werken.
