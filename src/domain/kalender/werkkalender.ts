import { holidaysOfYear } from "./feestdagen";

/**
 * Werkkalender voor de planning (SCHEDULING_ENGINE §4.1). Datums zijn ISO-strings
 * (jjjj-mm-dd) zodat ze zonder omzetten in JSON en de database passen.
 */
export type IsoDatum = string;

export type VrijePeriode = { van: IsoDatum; tot: IsoDatum; omschrijving: string };

export type Kalenderinstellingen = {
  /** ISO-weekdagen: 1 = maandag … 7 = zondag. */
  werkdagen: readonly number[];
  feestdagenNl: boolean;
  /** Officiële feestdagen die in de bouw gewoon werkdagen zijn. */
  feestdagenAlsWerkdag: readonly string[];
  vrijePeriodes: readonly VrijePeriode[];
};

export const STANDAARD_KALENDER: Kalenderinstellingen = {
  werkdagen: [1, 2, 3, 4, 5],
  feestdagenNl: true,
  // Aanname A3: Goede Vrijdag en Bevrijdingsdag zijn in de bouw meestal werkdagen.
  feestdagenAlsWerkdag: ["Goede Vrijdag", "Bevrijdingsdag"],
  vrijePeriodes: [],
};

export type Werkkalender = {
  isWerkdag(datum: IsoDatum): boolean;
  /** Naam van de feestdag of vrije periode, of null. */
  vrijeDagNaam(datum: IsoDatum): string | null;
};

export function maakWerkkalender(instellingen: Kalenderinstellingen = STANDAARD_KALENDER): Werkkalender {
  const werkdagen = new Set(instellingen.werkdagen);
  const feestdagenPerJaar = new Map<number, Map<IsoDatum, string>>();

  function feestdag(datum: IsoDatum): string | null {
    if (!instellingen.feestdagenNl) return null;
    const jaar = Number(datum.slice(0, 4));
    let lijst = feestdagenPerJaar.get(jaar);
    if (!lijst) {
      lijst = new Map(
        holidaysOfYear(jaar)
          .filter((f) => f.group === "official" && !instellingen.feestdagenAlsWerkdag.includes(f.name))
          // Paas- en Pinksterzondag vallen al in het weekend; de naam blijft nuttig in de agenda.
          .map((f) => [f.date, f.name]),
      );
      feestdagenPerJaar.set(jaar, lijst);
    }
    return lijst.get(datum) ?? null;
  }

  function vrijeDagNaam(datum: IsoDatum): string | null {
    const f = feestdag(datum);
    if (f) return f;
    const periode = instellingen.vrijePeriodes.find((p) => p.van <= datum && datum <= p.tot);
    return periode?.omschrijving ?? null;
  }

  // De engine vraagt dezelfde dagen vaak opnieuw op; Temporal-objecten maken is relatief duur.
  const cache = new Map<IsoDatum, boolean>();
  function isWerkdag(datum: IsoDatum): boolean {
    let uitkomst = cache.get(datum);
    if (uitkomst === undefined) {
      uitkomst = werkdagen.has(weekdag(datum)) && vrijeDagNaam(datum) === null;
      cache.set(datum, uitkomst);
    }
    return uitkomst;
  }

  return { isWerkdag, vrijeDagNaam };
}

/*
 * De engine telt duizenden keren een dag op. Temporal-objecten aanmaken is daarvoor
 * te traag (CI-runners), dus hier rekenen we met dagnummers sinds 1970-01-01 in de
 * proleptische Gregoriaanse kalender (algoritme van H. Hinnant). Geen `Date`, geen tijdzones.
 */
export function dagnummer(datum: IsoDatum): number {
  let j = Number(datum.slice(0, 4));
  const m = Number(datum.slice(5, 7));
  const d = Number(datum.slice(8, 10));
  j -= m <= 2 ? 1 : 0;
  const era = Math.floor(j / 400);
  const jvE = j - era * 400;
  const dvJ = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const dvE = jvE * 365 + Math.floor(jvE / 4) - Math.floor(jvE / 100) + dvJ;
  return era * 146097 + dvE - 719468;
}

export function uitDagnummer(n: number): IsoDatum {
  const z = n + 719468;
  const era = Math.floor(z / 146097);
  const dvE = z - era * 146097;
  const jvE = Math.floor(
    (dvE - Math.floor(dvE / 1460) + Math.floor(dvE / 36524) - Math.floor(dvE / 146096)) / 365,
  );
  const dvJ = dvE - (365 * jvE + Math.floor(jvE / 4) - Math.floor(jvE / 100));
  const mp = Math.floor((5 * dvJ + 2) / 153);
  const d = dvJ - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp < 10 ? mp + 3 : mp - 9;
  const j = jvE + era * 400 + (m <= 2 ? 1 : 0);
  return `${String(j).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** ISO-weekdag: 1 = maandag … 7 = zondag (1970-01-01 was een donderdag). */
export function weekdag(datum: IsoDatum): number {
  return ((((dagnummer(datum) + 3) % 7) + 7) % 7) + 1;
}

export function plusDagen(datum: IsoDatum, dagen: number): IsoDatum {
  return dagen === 0 ? datum : uitDagnummer(dagnummer(datum) + dagen);
}

export function verschilInDagen(van: IsoDatum, tot: IsoDatum): number {
  return dagnummer(tot) - dagnummer(van);
}

/** De datum zelf als het een werkdag is, anders de eerstvolgende werkdag. */
export function volgendeWerkdagVanaf(kalender: Werkkalender, datum: IsoDatum): IsoDatum {
  let d = datum;
  // Begrensd: een kalender zonder werkdagen zou anders eindeloos zoeken.
  for (let i = 0; i < 3660 && !kalender.isWerkdag(d); i++) d = plusDagen(d, 1);
  return d;
}

/** De n-de werkdag ná `datum` (n = 0 geeft `datum` zelf terug; negatief telt terug). */
export function plusWerkdagen(kalender: Werkkalender, datum: IsoDatum, n: number): IsoDatum {
  const stap = n < 0 ? -1 : 1;
  let d = datum;
  let geteld = 0;
  for (let i = 0; geteld < Math.abs(n) && i < 36600; i++) {
    d = plusDagen(d, stap);
    if (kalender.isWerkdag(d)) geteld++;
  }
  return d;
}

/** Aantal werkdagen in [van, tot] (beide inclusief). */
export function aantalWerkdagen(kalender: Werkkalender, van: IsoDatum, tot: IsoDatum): number {
  let n = 0;
  for (let d = van; d <= tot; d = plusDagen(d, 1)) if (kalender.isWerkdag(d)) n++;
  return n;
}
