/*
 * Opening hours of the yard in Zele and the one-line status the header
 * shows ("Nu open tot 18:00"). Times are evaluated in Europe/Brussels,
 * whatever the visitor's own time zone. Holidays and other exceptions are in
 * SPECIAL_DAYS; HOLIDAY_NOTICE is the notice about them (banner, contact page).
 */

/** Opening hours per weekday, 0 = Sunday … 6 = Saturday; null = closed. Minutes since midnight. */
export const HOURS: ({ open: number; close: number } | null)[] = [
  null,
  { open: 9 * 60, close: 18 * 60 },
  { open: 9 * 60, close: 18 * 60 },
  { open: 9 * 60, close: 18 * 60 },
  { open: 9 * 60, close: 18 * 60 },
  { open: 9 * 60, close: 18 * 60 },
  { open: 9 * 60, close: 12 * 60 },
];

export const HOURS_TEXT = [
  { days: "Maandag – vrijdag", hours: "09:00 – 18:00" },
  { days: "Zaterdag", hours: "09:00 – 12:00" },
  { days: "Zondag", hours: "Gesloten" },
];

type Hours = { open: number; close: number } | null;

/**
 * Days with other hours than usual, by date in Brussels; null = closed.
 * Christmas and New Year 2026 (Xander, 18 Dec 2026; 23 December normal after all): open until noon
 * on 24 and 30 December, closed 25-26 December and 31 December to 3 January, normal again from Monday 4 January.
 */
export const SPECIAL_DAYS: Record<string, Hours> = {
  "2026-12-24": { open: 9 * 60, close: 12 * 60 },
  "2026-12-25": null,
  "2026-12-26": null,
  "2026-12-30": { open: 9 * 60, close: 12 * 60 },
  "2026-12-31": null,
  "2027-01-01": null,
  "2027-01-02": null,
};

/**
 * The notice about the exceptions: a strip above the header on every page and a
 * block on the contact page, shown in the browser from `from` until `until`, so it
 * appears and disappears on time without a build.
 */
export const HOLIDAY_NOTICE = {
  from: "2026-12-18T00:00:00+01:00",
  until: "2027-01-04T00:00:00+01:00",
  title: "Fijne feestdagen!",
  /** The strip: short enough for a phone. */
  short: "Aangepaste openingsuren rond Kerst en Nieuwjaar",
  rows: [
    { days: "Donderdag 24 december", hours: "09:00 – 12:00" },
    { days: "Vrijdag 25 en zaterdag 26 december", hours: "Gesloten" },
    { days: "Maandag 28 en dinsdag 29 december", hours: "09:00 – 18:00" },
    { days: "Woensdag 30 december", hours: "09:00 – 12:00" },
    { days: "Donderdag 31 december t.e.m. zondag 3 januari", hours: "Gesloten" },
    { days: "Vanaf maandag 4 januari", hours: "Weer gewoon open" },
  ],
  wish: "Wij wensen u fijne feestdagen en een gelukkig nieuwjaar!",
};

export const holidayNoticeShown = (now: Date) => now >= new Date(HOLIDAY_NOTICE.from) && now < new Date(HOLIDAY_NOTICE.until);

const DAY_NAMES = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
const MONTH_NAMES = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
const FR_DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const FR_MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const WEEKDAY = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 } as Record<string, number>;

function hhmm(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Weekday and minutes since midnight in Brussels for a moment in time. */
export function brusselsClock(date: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Brussels",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { day: WEEKDAY[get("weekday")] ?? 0, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** The date in Brussels as "YYYY-MM-DD". */
export function brusselsDate(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

/** The hours on a date (Brussels): an exception from SPECIAL_DAYS, else the weekday's. */
function hoursOn(key: string, weekday: number): Hours {
  return key in SPECIAL_DAYS ? SPECIAL_DAYS[key] : HOURS[weekday];
}

export type OpeningStatus = { open: boolean; text: string };

export function openingStatus(date: Date, lang: "nl" | "fr" = "nl"): OpeningStatus {
  const fr = lang === "fr";
  const { day, minutes } = brusselsClock(date);
  const today = hoursOn(brusselsDate(date), day);
  if (today && minutes >= today.open && minutes < today.close) {
    return { open: true, text: `${fr ? "Ouvert jusqu’à" : "Nu open tot"} ${hhmm(today.close)}` };
  }
  if (today && minutes < today.open) {
    return { open: false, text: fr ? `Ouvert aujourd’hui de ${hhmm(today.open)} à ${hhmm(today.close)}` : `Vandaag open van ${hhmm(today.open)} tot ${hhmm(today.close)}` };
  }
  let exception = false;
  // Count calendar days from today's date in Brussels (at noon UTC, so summer time never skips a date).
  const [y, mo, dd] = brusselsDate(date).split("-").map(Number);
  const noon = Date.UTC(y, mo - 1, dd, 12);
  for (let ahead = 1; ahead <= 14; ahead++) {
    const at = new Date(noon + ahead * 86_400_000);
    const key = at.toISOString().slice(0, 10);
    const weekday = at.getUTCDay();
    if (key in SPECIAL_DAYS) exception = true;
    const next = hoursOn(key, weekday);
    if (!next) continue;
    // Around holidays the next opening can be days away: then say the date too.
    const [, m, d] = key.split("-").map(Number);
    const dayName = (fr ? FR_DAYS : DAY_NAMES)[weekday];
    const when = ahead === 1 ? (fr ? "demain" : "morgen") : exception ? `${dayName} ${d} ${(fr ? FR_MONTHS : MONTH_NAMES)[m - 1]}` : dayName;
    return { open: false, text: fr ? `Fermé · ouvre ${when} à ${hhmm(next.open)}` : `Gesloten · ${when} open om ${hhmm(next.open)}` };
  }
  return { open: false, text: fr ? "Fermé" : "Gesloten" };
}
