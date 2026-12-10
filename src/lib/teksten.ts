/** Alle UI-teksten op één plek (nl-NL). */
import type { AfgeleideStatus } from "@/domain/planning";
import type { ActiviteitSoort, ConflictCode, DuurEenheid, Planningswijze } from "@/domain/planning/types";

export const app = {
  naam: "Home Planner",
  omschrijving: "Afbouw, verbouwing, inrichting en tuin van ons nieuwe huis op één plek.",
  voorbeeldBanner: "Voorbeeldproject — fictief. Wijzigingen blijven alleen in deze browser.",
  laden: "Laden",
};

export const navigatie = {
  hoofdmenu: "Hoofdmenu",
  overzicht: "Overzicht",
  planning: "Planning",
  tijdlijn: "Tijdlijn",
  agenda: "Agenda",
  ruimtes: "Ruimtes",
  inkoop: "Inkoop",
  keuzes: "Keuzes",
  opleverpunten: "Opleverpunten",
  contacten: "Contacten",
  assistent: "Assistent",
  instellingen: "Instellingen",
  meer: "Meer",
  toevoegen: "Toevoegen",
};

export const status: Record<AfgeleideStatus, string> = {
  niet_gestart: "Niet gestart",
  kan_starten: "Kan starten",
  bezig: "Bezig",
  wacht: "Wacht",
  geblokkeerd: "Geblokkeerd",
  afgerond: "Afgerond",
  geannuleerd: "Geannuleerd",
};

export const soort: Record<ActiviteitSoort, string> = {
  taak: "Taak",
  werkzaamheden: "Werkzaamheden",
  voorbereiding: "Voorbereiding",
  wachttijd: "Wachttijd",
  levering: "Levering",
  mijlpaal: "Mijlpaal",
};

export const planningswijze: Record<Planningswijze, string> = {
  automatisch: "Automatisch",
  handmatig: "Handmatig",
  vast: "Vaste afspraak",
};

export const eenheid: Record<DuurEenheid, { een: string; meer: string }> = {
  werkdagen: { een: "werkdag", meer: "werkdagen" },
  kalenderdagen: { een: "dag", meer: "dagen" },
};

export function duurTekst(n: number, e: DuurEenheid): string {
  if (n === 0) return "Moment";
  return `${n} ${n === 1 ? eenheid[e].een : eenheid[e].meer}`;
}

export function dagenTekst(n: number): string {
  return `${n} ${n === 1 ? "dag" : "dagen"}`;
}

/** Symbolen uit SCHEDULING_ENGINE §3, met toelichting voor schermlezers. */
export const datumsoort = {
  voorgesteld: { symbool: "~", uitleg: "Voorgestelde datum" },
  berekend: { symbool: "→", uitleg: "Berekend uit afhankelijkheden" },
  bevestigd: { symbool: "✓", uitleg: "Bevestigd" },
  vast: { symbool: "🔒", uitleg: "Vaste afspraak" },
  werkelijk: { symbool: "●", uitleg: "Werkelijke datum" },
};

export const conflict: Record<ConflictCode, string> = {
  VAST_VOOR_VOORGANGER: "Vaste afspraak ligt vóór het einde van het werk ervoor",
  HANDMATIG_VOOR_VOORGANGER: "Gekozen datum ligt vóór het einde van het werk ervoor",
  LEVERING_TE_LAAT: "Levering komt te laat",
  PRODUCT_NIET_BINNEN: "Product nog niet binnen",
  KEUZE_OPEN: "Keuze nog niet gemaakt",
  START_OP_VRIJE_DAG: "Begint op een vrije dag",
  ACHTERSTALLIG: "Achterstallig",
  UITVOERDER_DUBBEL: "Uitvoerder dubbel geboekt",
  DEADLINE_OVERSCHREDEN: "Na de uiterste datum",
  NA_DOELDATUM: "Na de gewenste verhuisdatum",
};

export const overzicht = {
  titel: "Overzicht",
  verhuizing: "Verhuizing",
  verwacht: "Verwachte verhuisdatum",
  doel: "Gewenst",
  opSchema: "Op schema",
  dagenTeLaat: (n: number) => `${dagenTekst(n)} later dan gewenst`,
  dagenSpeling: (n: number) => `${dagenTekst(n)} speling`,
  waarom: "Waarom deze datum?",
  onzeker: "Onzeker: in de keten naar de verhuizing zit een conflict. Los dat eerst op.",
  ketenUitleg:
    "Deze keten bepaalt de verhuisdatum. Loopt een van deze stappen uit, dan schuift de verhuizing mee.",
  aandacht: "Aandacht nodig",
  geenAandacht: "Niets dat nu aandacht vraagt.",
  dezeWeek: "Deze week",
  volgendeWeek: "Volgende week",
  niets: "Niets gepland.",
  kanStarten: "Kan starten",
  openKeuzes: "Open keuzes",
  verhuistaken: "Verhuistaken",
  uiterlijk: (d: string) => `uiterlijk ${d}`,
};

export const planning = {
  titel: "Planning",
  lijst: "Lijst",
  tijdlijn: "Tijdlijn",
  perWeek: "Per week",
  perFase: "Per fase",
  alleFases: "Alle fases",
  week: (n: number) => `Week ${n}`,
  zonderDatum: "Zonder datum",
  geenFase: "Zonder fase",
  vandaag: "Vandaag",
  tijdlijnMobiel: "Draai je telefoon voor meer ruimte, of veeg opzij.",
};

export const detail = {
  sluiten: "Sluiten",
  start: "Start",
  eind: "Eind",
  duur: "Duur",
  soort: "Soort",
  fase: "Fase",
  uitvoerder: "Uitvoerder",
  ruimtes: "Ruimtes",
  planningswijze: "Planning",
  uiterlijkOp: "Uiterlijk op",
  nietEerderDan: "Niet eerder dan",
  voorgangers: "Moet eerst klaar",
  opvolgers: "Wacht hierop",
  wachttijd: (t: string) => `daarna ${t} wachten`,
  notities: "Notities",
  signalen: "Signalen",
  kanEerder: (n: number) => `Kan ${dagenTekst(n)} eerder`,
  acties: "Wat is er veranderd?",
  loopUit: "Loopt uit",
  loopUitVraag: "Hoeveel werkdagen later?",
  verzetten: "Andere datum",
  nieuweStart: "Nieuwe startdatum",
  afronden: "Afgerond",
  starten: "Gestart",
  naarVoren: "Naar voren halen",
  bekijkGevolgen: "Bekijk gevolgen",
};

export const impact = {
  titel: "Gevolgen bekijken",
  uitleg: "Er is nog niets gewijzigd. Controleer wat er verschuift en pas daarna toe.",
  verschuift: (n: number) => (n === 1 ? "1 activiteit verschuift" : `${n} activiteiten verschuiven`),
  ongewijzigd: (n: number) => `${n} blijven staan`,
  verhuizing: "Verhuisdatum",
  door: "door",
  nieuweConflicten: "Nieuwe conflicten",
  opgelost: "Opgelost",
  beschermd: "Niet automatisch verplaatst",
  beschermdUitleg: "Deze datums zijn vastgelegd. Vink aan wat toch mee mag schuiven.",
  ookVerplaatsen: "Ook verplaatsen",
  kanEerder: "Kan eerder",
  kanEerderUitleg: "Wordt niet vanzelf naar voren gehaald. Vink aan om toch te vervroegen.",
  toepassen: "Toepassen",
  annuleren: "Annuleren",
  toegepast: "Planning bijgewerkt",
  ongedaanMaken: "Ongedaan maken",
  teruggedraaid: "Wijziging teruggedraaid",
  cyclus: (pad: string) => `Dit kan niet: dan wacht alles op elkaar (${pad}).`,
  geenGevolgen: "Niets anders verschuift.",
};

export const agenda = {
  titel: "Agenda",
  komend: "Komende afspraken en vaste werkzaamheden",
  geen: "Geen afspraken in deze periode.",
  heleDag: "Hele dag",
  vandaag: "Vandaag",
  morgen: "Morgen",
};

export const ruimtes = {
  titel: "Ruimtes",
  activiteiten: "Werkzaamheden",
  producten: "Producten",
  keuzes: "Keuzes",
  geenActiviteiten: "Geen werkzaamheden.",
};

export const assistent = {
  titel: "Assistent",
  nagebootst:
    "Nagebootst in dit prototype: er wordt geen echte AI gebruikt en er gaat niets het internet op.",
  intro: "Vertel wat er veranderd is. De assistent doet een voorstel; jij beslist.",
  plaatshouder: "Bijvoorbeeld: de stukadoor loopt drie dagen uit",
  versturen: "Versturen",
  voorbeelden: "Probeer",
  voorbeeldVragen: [
    "De stukadoor loopt drie dagen uit",
    "De tegelzetter kan pas een week later beginnen",
    "Wanneer kunnen we verhuizen?",
  ],
  voorstel: "Voorstel",
  begrepen: "Zo heb ik het begrepen",
  nietBegrepen:
    "Dat kan ik in dit prototype nog niet. Probeer een van de voorbeelden, of meld de wijziging bij de activiteit zelf.",
  bekijk: "Bekijk gevolgen en pas toe",
  afwijzen: "Afwijzen",
  afgewezen: "Voorstel afgewezen. Er is niets gewijzigd.",
};

export const meer = {
  titel: "Meer",
  komtLater: (fase: string) => `Komt in ${fase}.`,
  inkoop: "Producten, bestellingen en leveringen.",
  keuzes: "Wat moeten we nog beslissen, en wanneer uiterlijk?",
  opleverpunten: "Punten die de aannemer nog moet herstellen.",
  contacten: "Uitvoerders en leveranciers.",
  instellingen: "Werkdagen, vrije dagen, thema en voorbeelddata.",
};

export const instellingen = {
  titel: "Instellingen",
  thema: "Thema",
  themaKeuze: { system: "Systeem", light: "Licht", dark: "Donker" },
  werkdagen: "Werkdagen",
  werkdagenWaarde: "Maandag t/m vrijdag",
  feestdagen: "Feestdagen",
  feestdagenWaarde: "Nederlandse feestdagen; Goede Vrijdag en Bevrijdingsdag zijn werkdagen",
  vrijePeriodes: "Vrije periodes",
  voorbeelddata: "Voorbeelddata",
  voorbeelddataUitleg: "Zet het fictieve voorbeeldproject terug in de beginstand, met datums rond vandaag.",
  herstel: "Voorbeeld opnieuw beginnen",
  hersteld: "Voorbeeldproject opnieuw aangemaakt",
};

export const productStatus = {
  overwegen: "Overwegen",
  gekozen: "Gekozen",
  te_bestellen: "Te bestellen",
  besteld: "Besteld",
  deels_geleverd: "Deels geleverd",
  geleverd: "Geleverd",
  geplaatst: "Geplaatst",
} as const;
