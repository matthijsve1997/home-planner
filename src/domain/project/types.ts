import type { IsoDatum, VrijePeriode } from "../kalender/werkkalender";
import type { Id, PlanActiviteit, PlanAfhankelijkheid } from "../planning/types";

/** Tokennamen uit globals.css (`--fase-<kleur>-…`), nooit hexwaarden. */
export type Fasekleur = "blauw" | "groen" | "oranje" | "paars" | "roze" | "turquoise" | "geel" | "rood";

export type Project = {
  id: Id;
  naam: string;
  startdatum: IsoDatum;
  doelVerhuisdatum: IsoDatum | null;
  /** Bouwvak, kerstvakantie van aannemers en andere eigen vrije dagen. */
  vrijePeriodes: VrijePeriode[];
};

export type Fase = { id: Id; naam: string; kleur: Fasekleur; volgorde: number };

export type RuimteSoort = "verdieping" | "ruimte" | "buitenruimte";
export type Ruimte = { id: Id; naam: string; soort: RuimteSoort; ouderId: Id | null; volgorde: number };

export type ContactSoort = "uitvoerder" | "leverancier" | "overig";
export type Contact = { id: Id; bedrijfsnaam: string; vakgebied: string; soort: ContactSoort };

export type Activiteit = PlanActiviteit & {
  faseId: Id | null;
  ruimteIds: Id[];
  notities: string;
  /** Optimistische concurrency (DATA_MODEL); in het prototype alleen opgehoogd. */
  versie: number;
};

/** Afspraak met een tijdstip (ARCHITECTUUR: aparte entiteit naast activiteiten). */
export type Afspraak = {
  id: Id;
  titel: string;
  /** Lokale datum-tijd in Europe/Amsterdam, "jjjj-mm-ddTuu:mm". */
  start: string;
  eind: string;
  activiteitId: Id | null;
  contactId: Id | null;
  locatie: string;
};

export type KeuzeStatus = "open" | "besloten" | "vervallen";
export type Keuze = {
  id: Id;
  titel: string;
  status: KeuzeStatus;
  uiterlijkOp: IsoDatum | null;
  nodigVoorActiviteitId: Id | null;
  ruimteId: Id | null;
};

export type ProductStatus =
  "overwegen" | "gekozen" | "te_bestellen" | "besteld" | "deels_geleverd" | "geleverd" | "geplaatst";
export type Product = {
  id: Id;
  naam: string;
  status: ProductStatus;
  ruimteId: Id | null;
  leverancierId: Id | null;
  nodigVoorActiviteitId: Id | null;
  leveringId: Id | null;
};

export type Projectdata = {
  schemaversie: 1;
  voorbeeld: boolean;
  project: Project;
  fases: Fase[];
  ruimtes: Ruimte[];
  contacten: Contact[];
  activiteiten: Activiteit[];
  afhankelijkheden: PlanAfhankelijkheid[];
  afspraken: Afspraak[];
  keuzes: Keuze[];
  producten: Product[];
};

export const PRODUCT_BINNEN: readonly ProductStatus[] = ["geleverd", "geplaatst"];
