import type { IsoDatum, Werkkalender } from "../kalender/werkkalender";

export type Id = string;
export type DuurEenheid = "werkdagen" | "kalenderdagen";
export type Planningswijze = "automatisch" | "handmatig" | "vast";
export type DatumZekerheid = "voorgesteld" | "geschat" | "bevestigd";
export type ActiviteitSoort =
  "taak" | "werkzaamheden" | "voorbereiding" | "wachttijd" | "levering" | "mijlpaal";
export type OpgeslagenStatus = "niet_gestart" | "bezig" | "wacht" | "afgerond" | "geannuleerd";

/** Alleen de velden die de engine nodig heeft (DATA_MODEL `activiteiten`). */
export type PlanActiviteit = {
  id: Id;
  titel: string;
  soort: ActiviteitSoort;
  status: OpgeslagenStatus;
  planningswijze: Planningswijze;
  datumZekerheid: DatumZekerheid;
  /** 0 = moment (mijlpaal, levering). */
  duur: number;
  duurEenheid: DuurEenheid;
  geplandeStart: IsoDatum | null;
  geplandeEind: IsoDatum | null;
  nietEerderDan?: IsoDatum | null;
  uiterlijkOp?: IsoDatum | null;
  werkelijkeStart?: IsoDatum | null;
  werkelijkeEind?: IsoDatum | null;
  uitvoerderId?: Id | null;
  /** De vaste mijlpaal "Verhuizing" (B-25). */
  rol?: "verhuizing";
};

export type PlanAfhankelijkheid = {
  voorgangerId: Id;
  opvolgerId: Id;
  wachttijd: number;
  wachttijdEenheid: DuurEenheid;
};

/** Signalen uit de modules Inkoop en Keuzes; die veranderen nooit datums. */
export type ProductSignaal = { id: Id; naam: string; nodigVoorActiviteitId: Id; binnen: boolean };
export type KeuzeSignaal = {
  id: Id;
  titel: string;
  open: boolean;
  nodigVoorActiviteitId?: Id | null;
  uiterlijkOp?: IsoDatum | null;
};

export type Planningsinvoer = {
  activiteiten: readonly PlanActiviteit[];
  afhankelijkheden: readonly PlanAfhankelijkheid[];
  kalender: Werkkalender;
  /** "Vandaag", als parameter voor determinisme. */
  peildatum: IsoDatum;
  projectstart?: IsoDatum | null;
  doelVerhuisdatum?: IsoDatum | null;
  producten?: readonly ProductSignaal[];
  keuzes?: readonly KeuzeSignaal[];
};

export type Wijziging =
  | { soort: "datums"; activiteitId: Id; start?: IsoDatum; eind?: IsoDatum; duur?: number }
  | { soort: "vertraging"; activiteitId: Id; dagen: number; eenheid?: DuurEenheid }
  | {
      soort: "afhankelijkheid_toevoegen";
      voorgangerId: Id;
      opvolgerId: Id;
      wachttijd?: number;
      wachttijdEenheid?: DuurEenheid;
    }
  | { soort: "afhankelijkheid_verwijderen"; voorgangerId: Id; opvolgerId: Id }
  | { soort: "planningswijze"; activiteitId: Id; wijze: Planningswijze }
  | { soort: "afronden"; activiteitId: Id; werkelijkeEind: IsoDatum };

export type Simulatieopties = {
  /** Automatische activiteiten die naar hun vroegste start mogen. */
  naarVorenHalen?: readonly Id[] | "alle";
  /** Handmatige of bevestigde activiteiten die toch mee mogen schuiven (nooit vaste). */
  ookVerplaatsen?: readonly Id[];
  /** Eind van lopend werk bijwerken tot minstens de peildatum. */
  achterstandBijwerken?: boolean;
};

export type Bereik = { start: IsoDatum | null; eind: IsoDatum | null };

export type ConflictCode =
  | "VAST_VOOR_VOORGANGER"
  | "HANDMATIG_VOOR_VOORGANGER"
  | "LEVERING_TE_LAAT"
  | "PRODUCT_NIET_BINNEN"
  | "KEUZE_OPEN"
  | "START_OP_VRIJE_DAG"
  | "ACHTERSTALLIG"
  | "UITVOERDER_DUBBEL"
  | "DEADLINE_OVERSCHREDEN"
  | "NA_DOELDATUM";

export type Ernst = "fout" | "waarschuwing" | "info";

export type Conflict = {
  code: ConflictCode;
  ernst: Ernst;
  activiteitId: Id;
  /** Voorganger, product, keuze of andere activiteit waar het om gaat. */
  gerelateerdId?: Id;
  /** Aantal dagen te vroeg of te laat, waar dat zinvol is. */
  dagen?: number;
};

export type Verschuiving = {
  id: Id;
  van: Bereik;
  naar: Bereik;
  /** Kalenderdagen dat de start verschuift (positief = later). */
  dagen: number;
  /** Keten van de gewijzigde activiteit tot en met deze: "Stucwerk → Droogtijd → Schilderen". */
  oorzaak: Id[];
};

export type Planningsuitkomst = {
  activiteiten: PlanActiviteit[];
  /** Vroegst mogelijke start per activiteit volgens de voorgangers. */
  vroegst: ReadonlyMap<Id, IsoDatum | null>;
  /** De voorganger die de vroegste start bepaalt. */
  bepalendeVoorganger: ReadonlyMap<Id, Id | null>;
  conflicten: Conflict[];
  kanEerder: { id: Id; dagen: number }[];
};

export type Simulatieresultaat = {
  ok: true;
  uitkomst: Planningsuitkomst;
  afhankelijkheden: PlanAfhankelijkheid[];
  verschuivingen: Verschuiving[];
  kanEerder: { id: Id; dagen: number }[];
  conflicten: { nieuw: Conflict[]; opgelost: Conflict[]; ongewijzigd: Conflict[] };
  mijlpalen: { id: Id; van: IsoDatum | null; naar: IsoDatum | null }[];
  ongewijzigdAantal: number;
};

export type Cyclusfout = { ok: false; fout: "CYCLUS"; pad: Id[] };
