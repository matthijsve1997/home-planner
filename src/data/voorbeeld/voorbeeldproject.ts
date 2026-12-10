import {
  maakWerkkalender,
  plusDagen,
  plusWerkdagen,
  STANDAARD_KALENDER,
  type IsoDatum,
} from "@/domain/kalender/werkkalender";
import { berekenVolledig } from "@/domain/planning";
import type { PlanAfhankelijkheid } from "@/domain/planning/types";
import type { Activiteit, Projectdata } from "@/domain/project/types";

/*
 * Fictief voorbeeldproject voor het prototype (Fase 1). Alle namen zijn verzonnen.
 * Datums liggen rond `vandaag`, zodat het voorbeeld er altijd actueel uitziet.
 */

type Basis = Partial<Activiteit> & Pick<Activiteit, "id" | "titel" | "faseId">;

function activiteit(v: Basis): Activiteit {
  return {
    soort: "werkzaamheden",
    status: "niet_gestart",
    planningswijze: "automatisch",
    datumZekerheid: "voorgesteld",
    duur: 1,
    duurEenheid: "werkdagen",
    geplandeStart: null,
    geplandeEind: null,
    ruimteIds: [],
    notities: "",
    versie: 1,
    ...v,
  };
}

const na = (
  voorgangerId: string,
  opvolgerId: string,
  wachttijd = 0,
  wachttijdEenheid: PlanAfhankelijkheid["wachttijdEenheid"] = "kalenderdagen",
): PlanAfhankelijkheid => ({
  voorgangerId,
  opvolgerId,
  wachttijd,
  wachttijdEenheid,
});

export function maakVoorbeeldproject(vandaag: IsoDatum): Projectdata {
  const jaar = Number(vandaag.slice(0, 4));
  const vrijePeriodes = [
    { van: `${jaar}-12-24`, tot: `${jaar + 1}-01-01`, omschrijving: "Kerstvakantie aannemers" },
  ];
  const kalender = maakWerkkalender({ ...STANDAARD_KALENDER, vrijePeriodes });
  const wd = (n: number) => plusWerkdagen(kalender, vandaag, n);

  const elektraStart = wd(-7);
  const stucStart = wd(-1);
  const startdatum = elektraStart;

  const activiteiten: Activiteit[] = [
    activiteit({
      id: "elektra",
      titel: "Elektra voorbereiden voor stucwerk",
      faseId: "afbouw",
      soort: "voorbereiding",
      duur: 2,
      status: "afgerond",
      geplandeStart: elektraStart,
      geplandeEind: plusWerkdagen(kalender, elektraStart, 1),
      werkelijkeStart: elektraStart,
      werkelijkeEind: plusWerkdagen(kalender, elektraStart, 1),
      uitvoerderId: "installateur",
      ruimteIds: ["woonkamer", "keuken", "slaapkamer-1"],
    }),
    activiteit({
      id: "stucwerk",
      titel: "Wanden en plafonds stucen",
      faseId: "afbouw",
      duur: 4,
      status: "bezig",
      datumZekerheid: "bevestigd",
      geplandeStart: stucStart,
      geplandeEind: plusWerkdagen(kalender, stucStart, 3),
      werkelijkeStart: stucStart,
      uitvoerderId: "stukadoor",
      ruimteIds: ["woonkamer", "keuken", "hal", "slaapkamer-1", "slaapkamer-2"],
      notities: "Badkamer alleen plafond; wanden worden betegeld.",
    }),
    activiteit({
      id: "droogtijd",
      titel: "Droogtijd stucwerk",
      faseId: "afbouw",
      soort: "wachttijd",
      duur: 14,
      duurEenheid: "kalenderdagen",
      notities: "Ramen op een kier; niet stoken boven 18 °C.",
    }),
    activiteit({
      id: "schilderen",
      titel: "Wanden en plafonds schilderen",
      faseId: "afbouw",
      duur: 5,
      ruimteIds: ["woonkamer", "hal", "slaapkamer-1", "slaapkamer-2"],
      notities: "Zelf doen.",
    }),
    activiteit({
      id: "vloer",
      titel: "Eiken vloer leggen",
      faseId: "afbouw",
      duur: 3,
      uitvoerderId: "vloerlegger",
      ruimteIds: ["woonkamer", "keuken", "hal"],
    }),
    activiteit({
      id: "plinten",
      titel: "Plinten plaatsen",
      faseId: "afbouw",
      duur: 1,
      ruimteIds: ["woonkamer", "hal"],
    }),

    activiteit({
      id: "tegels-kiezen",
      titel: "Tegels kiezen in de showroom",
      faseId: "badkamer",
      soort: "taak",
      nietEerderDan: wd(2),
      ruimteIds: ["badkamer"],
    }),
    activiteit({
      id: "levering-tegels",
      titel: "Levering wandtegels",
      faseId: "badkamer",
      soort: "levering",
      duur: 0,
      duurEenheid: "werkdagen",
      ruimteIds: ["badkamer"],
    }),
    activiteit({
      id: "tegelen",
      titel: "Badkamer betegelen",
      faseId: "badkamer",
      duur: 4,
      uitvoerderId: "tegelzetter",
      ruimteIds: ["badkamer"],
    }),
    activiteit({
      id: "sanitair",
      titel: "Sanitair plaatsen",
      faseId: "badkamer",
      duur: 2,
      uitvoerderId: "installateur",
      ruimteIds: ["badkamer"],
    }),

    activiteit({
      id: "levering-keuken",
      titel: "Levering keuken",
      faseId: "keuken",
      soort: "levering",
      duur: 0,
      ruimteIds: ["keuken"],
    }),
    activiteit({
      id: "keuken-plaatsen",
      titel: "Keuken plaatsen",
      faseId: "keuken",
      duur: 2,
      uitvoerderId: "keukenmonteur",
      ruimteIds: ["keuken"],
    }),

    activiteit({
      id: "tuinontwerp",
      titel: "Tuinontwerp afronden",
      faseId: "tuin",
      soort: "taak",
      nietEerderDan: wd(4),
      ruimteIds: ["tuin"],
    }),
    activiteit({
      id: "bestraten",
      titel: "Tuin bestraten",
      faseId: "tuin",
      duur: 5,
      uitvoerderId: "hovenier",
      ruimteIds: ["tuin"],
    }),
    activiteit({
      id: "graszoden",
      titel: "Graszoden leggen",
      faseId: "tuin",
      duur: 1,
      uitvoerderId: "hovenier",
      ruimteIds: ["tuin"],
    }),

    activiteit({
      id: "verhuizer-boeken",
      titel: "Verhuizer boeken",
      faseId: "verhuizing",
      soort: "taak",
      nietEerderDan: wd(1),
    }),
    activiteit({
      id: "energie-internet",
      titel: "Energie en internet overzetten",
      faseId: "verhuizing",
      soort: "taak",
      nietEerderDan: wd(8),
    }),
    activiteit({
      id: "adreswijziging",
      titel: "Adreswijziging doorgeven",
      faseId: "verhuizing",
      soort: "taak",
      nietEerderDan: wd(10),
    }),
    activiteit({
      id: "verhuizing",
      titel: "Verhuizing",
      faseId: "verhuizing",
      soort: "mijlpaal",
      duur: 0,
      duurEenheid: "kalenderdagen",
      rol: "verhuizing",
    }),
  ];

  const afhankelijkheden = [
    na("elektra", "stucwerk"),
    na("stucwerk", "droogtijd"),
    na("droogtijd", "schilderen"),
    na("schilderen", "vloer"),
    na("vloer", "plinten"),
    na("tegels-kiezen", "levering-tegels", 10),
    na("levering-tegels", "tegelen"),
    na("stucwerk", "tegelen"),
    na("tegelen", "sanitair"),
    na("schilderen", "keuken-plaatsen"),
    na("levering-keuken", "keuken-plaatsen"),
    na("tuinontwerp", "bestraten", 5, "werkdagen"),
    na("bestraten", "graszoden"),
    na("plinten", "verhuizing"),
    na("sanitair", "verhuizing"),
    na("keuken-plaatsen", "verhuizing"),
  ];

  // Eerste plaatsing, daarna een paar afspraken vastzetten met wat speling, zoals in het echt.
  const invoer = { activiteiten, afhankelijkheden, kalender, peildatum: vandaag, projectstart: startdatum };
  const eerste = berekenVolledig(invoer);
  if ("fout" in eerste) throw new Error("Voorbeeldproject bevat een cyclus");
  const perId = new Map(eerste.activiteiten.map((a) => [a.id, a as Activiteit]));
  const zetVast = (id: string, speling: number, wijze: "vast" | "handmatig" = "vast") => {
    const a = perId.get(id)!;
    const start = plusWerkdagen(kalender, a.geplandeStart!, speling);
    const eind = a.duur <= 1 ? start : plusWerkdagen(kalender, start, a.duur - 1);
    perId.set(id, {
      ...a,
      planningswijze: wijze,
      datumZekerheid: "bevestigd",
      geplandeStart: start,
      geplandeEind: eind,
    });
  };
  zetVast("levering-tegels", 1);
  zetVast("tegelen", 2);
  zetVast("vloer", 2, "handmatig");
  perId.set("levering-keuken", {
    ...perId.get("levering-keuken")!,
    planningswijze: "vast",
    datumZekerheid: "bevestigd",
  });

  const tweede = berekenVolledig({ ...invoer, activiteiten: [...perId.values()] });
  if ("fout" in tweede) throw new Error("Voorbeeldproject bevat een cyclus");
  const klaar = new Map(tweede.activiteiten.map((a) => [a.id, a as Activiteit]));

  // Levering keuken twee weken na start schilderen; keukenmonteur vast erachter.
  const schilderStart = klaar.get("schilderen")!.geplandeStart!;
  const keukenLevering = plusWerkdagen(kalender, schilderStart, 3);
  klaar.set("levering-keuken", {
    ...klaar.get("levering-keuken")!,
    geplandeStart: keukenLevering,
    geplandeEind: keukenLevering,
  });
  const derde = berekenVolledig({ ...invoer, activiteiten: [...klaar.values()] });
  if ("fout" in derde) throw new Error("Voorbeeldproject bevat een cyclus");
  const definitief = new Map(derde.activiteiten.map((a) => [a.id, a as Activiteit]));
  const keukenPlaatsen = definitief.get("keuken-plaatsen")!;
  definitief.set("keuken-plaatsen", {
    ...keukenPlaatsen,
    planningswijze: "vast",
    datumZekerheid: "bevestigd",
  });

  const verhuisdatum = definitief.get("verhuizing")!.geplandeStart!;
  const doelVerhuisdatum = plusDagen(verhuisdatum, 5);
  const deadline = (id: string, dagenVoor: number) => {
    const a = definitief.get(id)!;
    definitief.set(id, { ...a, uiterlijkOp: plusDagen(doelVerhuisdatum, -dagenVoor) });
  };
  deadline("verhuizer-boeken", 21);
  deadline("energie-internet", 14);
  deadline("adreswijziging", 7);

  const tegelenStart = definitief.get("tegelen")!.geplandeStart!;
  const tegelsKiezen = definitief.get("tegels-kiezen")!.geplandeStart!;
  const stucEind = definitief.get("stucwerk")!.geplandeEind!;

  return {
    schemaversie: 1,
    voorbeeld: true,
    project: {
      id: "voorbeeld",
      naam: "Voorbeeldproject — fictief",
      startdatum,
      doelVerhuisdatum,
      vrijePeriodes,
    },
    fases: [
      { id: "afbouw", naam: "Afbouw", kleur: "blauw", volgorde: 1 },
      { id: "badkamer", naam: "Badkamer", kleur: "turquoise", volgorde: 2 },
      { id: "keuken", naam: "Keuken", kleur: "oranje", volgorde: 3 },
      { id: "tuin", naam: "Tuin", kleur: "groen", volgorde: 4 },
      { id: "verhuizing", naam: "Verhuizing", kleur: "paars", volgorde: 5 },
    ],
    ruimtes: [
      { id: "begane-grond", naam: "Begane grond", soort: "verdieping", ouderId: null, volgorde: 1 },
      { id: "woonkamer", naam: "Woonkamer", soort: "ruimte", ouderId: "begane-grond", volgorde: 1 },
      { id: "keuken", naam: "Keuken", soort: "ruimte", ouderId: "begane-grond", volgorde: 2 },
      { id: "hal", naam: "Hal", soort: "ruimte", ouderId: "begane-grond", volgorde: 3 },
      { id: "eerste-verdieping", naam: "Eerste verdieping", soort: "verdieping", ouderId: null, volgorde: 2 },
      { id: "badkamer", naam: "Badkamer", soort: "ruimte", ouderId: "eerste-verdieping", volgorde: 1 },
      {
        id: "slaapkamer-1",
        naam: "Slaapkamer 1",
        soort: "ruimte",
        ouderId: "eerste-verdieping",
        volgorde: 2,
      },
      {
        id: "slaapkamer-2",
        naam: "Slaapkamer 2",
        soort: "ruimte",
        ouderId: "eerste-verdieping",
        volgorde: 3,
      },
      { id: "tuin", naam: "Tuin", soort: "buitenruimte", ouderId: null, volgorde: 3 },
    ],
    contacten: [
      { id: "stukadoor", bedrijfsnaam: "Stukadoor Kalk & Co", vakgebied: "Stukadoor", soort: "uitvoerder" },
      { id: "tegelzetter", bedrijfsnaam: "Tegelzetter Voeg", vakgebied: "Tegelzetter", soort: "uitvoerder" },
      {
        id: "vloerlegger",
        bedrijfsnaam: "Vloerenbedrijf Plank",
        vakgebied: "Vloerlegger",
        soort: "uitvoerder",
      },
      {
        id: "keukenmonteur",
        bedrijfsnaam: "Keukenmontage Lade",
        vakgebied: "Keukenmonteur",
        soort: "uitvoerder",
      },
      {
        id: "installateur",
        bedrijfsnaam: "Installatiebedrijf Kraan",
        vakgebied: "Loodgieter en elektra",
        soort: "uitvoerder",
      },
      { id: "hovenier", bedrijfsnaam: "Hovenier Spade", vakgebied: "Hovenier", soort: "uitvoerder" },
      { id: "tegelwinkel", bedrijfsnaam: "Tegelhuis Glans", vakgebied: "Tegels", soort: "leverancier" },
      {
        id: "keukenwinkel",
        bedrijfsnaam: "Keukenstudio Werkblad",
        vakgebied: "Keukens",
        soort: "leverancier",
      },
    ],
    activiteiten: activiteiten.map((a) => definitief.get(a.id)!),
    afhankelijkheden,
    afspraken: [
      {
        id: "afspraak-showroom",
        titel: "Showroom tegels bezoeken",
        start: `${tegelsKiezen}T10:00`,
        eind: `${tegelsKiezen}T12:00`,
        activiteitId: "tegels-kiezen",
        contactId: "tegelwinkel",
        locatie: "Tegelhuis Glans",
      },
      {
        id: "afspraak-stucwerk-keuren",
        titel: "Stucwerk keuren met stukadoor",
        start: `${stucEind}T16:00`,
        eind: `${stucEind}T16:30`,
        activiteitId: "stucwerk",
        contactId: "stukadoor",
        locatie: "Op de bouw",
      },
      {
        id: "afspraak-tegelzetter",
        titel: "Tegelzetter: start badkamer",
        start: `${tegelenStart}T07:30`,
        eind: `${tegelenStart}T08:00`,
        activiteitId: "tegelen",
        contactId: "tegelzetter",
        locatie: "Op de bouw",
      },
    ],
    keuzes: [
      {
        id: "keuze-tegels",
        titel: "Wandtegels badkamer",
        status: "open",
        uiterlijkOp: tegelsKiezen,
        nodigVoorActiviteitId: "tegelen",
        ruimteId: "badkamer",
      },
      {
        id: "keuze-vloerkleur",
        titel: "Kleur eiken vloer",
        status: "besloten",
        uiterlijkOp: null,
        nodigVoorActiviteitId: "vloer",
        ruimteId: "woonkamer",
      },
      {
        id: "keuze-kraan",
        titel: "Keukenkraan",
        status: "open",
        uiterlijkOp: plusDagen(keukenLevering, -14),
        nodigVoorActiviteitId: "keuken-plaatsen",
        ruimteId: "keuken",
      },
    ],
    producten: [
      {
        id: "wandtegels",
        naam: "Wandtegels badkamer",
        status: "te_bestellen",
        ruimteId: "badkamer",
        leverancierId: "tegelwinkel",
        nodigVoorActiviteitId: "tegelen",
        leveringId: "levering-tegels",
      },
      {
        id: "eiken-vloer",
        naam: "Eiken vloerdelen",
        status: "geleverd",
        ruimteId: "woonkamer",
        leverancierId: null,
        nodigVoorActiviteitId: "vloer",
        leveringId: null,
      },
      {
        id: "keuken",
        naam: "Keuken met apparatuur",
        status: "besteld",
        ruimteId: "keuken",
        leverancierId: "keukenwinkel",
        nodigVoorActiviteitId: "keuken-plaatsen",
        leveringId: "levering-keuken",
      },
      {
        id: "inbouwkraan",
        naam: "Inbouwkraan douche",
        status: "besteld",
        ruimteId: "badkamer",
        leverancierId: null,
        nodigVoorActiviteitId: "sanitair",
        leveringId: null,
      },
    ],
  };
}
