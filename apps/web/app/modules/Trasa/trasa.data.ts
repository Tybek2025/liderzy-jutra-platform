export type TrasaWeek = 1 | 2 | 3 | 4;

export interface TrasaCity {
  order: number;
  slug: string;
  city: string;
  dateLabel: string;
  isoDate: string;
  week: TrasaWeek;
  voivodeship: string;
  venue: string;
  confirmed: boolean;
  agendaUrl: string;
}

export interface TrasaPillar {
  id: string;
  stat: string;
  statLabel: string;
  title: string;
  description: string;
  accentHex: string;
}

export const TRASA_START_ISO = "2027-01-18T09:00:00+01:00";
export const TRASA_HOURS = "9:00–13:00";
export const TRASA_SCHOOL_REGISTER_URL =
  "https://liderzyjutra.com/dla-szkoly/?temat=konferencja#zgloszenie";
export const TRASA_MAIN_SITE_URL = "https://liderzyjutra.com/trasa/";

export const TRASA_WEEK_LABELS: Record<TrasaWeek, string> = {
  1: "Tydzień 1 (18–22.01)",
  2: "Tydzień 2 (25–29.01)",
  3: "Tydzień 3 (01–05.02)",
  4: "Tydzień 4 (08–12.02)",
};

export const TRASA_PILLARS: readonly TrasaPillar[] = [
  {
    id: "ai-vibe-coding",
    stat: "41%",
    statLabel: "uczniów chce warsztatów praktycznych z AI",
    title: "AI & Vibe Coding",
    description:
      "Jak świadomie tworzyć pierwsze prototypy, automatyzacje i projekty z pomocą AI — odpowiedzialnie i bez bezmyślnego kopiowania.",
    accentHex: "#6C5CFF",
  },
  {
    id: "public-speaking",
    stat: "46%",
    statLabel: "młodych chce pewniej mówić przed grupą",
    title: "Wystąpienia publiczne",
    description:
      "Storytelling, praca z tremą, pitch 60-sekundowy oraz budowanie autentycznej marki osobistej na scenie i w sieci.",
    accentHex: "#FFA6CC",
  },
  {
    id: "critical-thinking",
    stat: "40,7%",
    statLabel: "wskazuje krytyczne myślenie jako kluczowe",
    title: "Krytyczne myślenie",
    description:
      "Weryfikacja informacji, rozpoznawanie manipulacji i deepfake'ów oraz podejmowanie samodzielnych decyzji w szumie informacyjnym.",
    accentHex: "#3C22A9",
  },
  {
    id: "business-innovation",
    stat: "78%",
    statLabel: "chce uczyć się przedsiębiorczości w praktyce",
    title: "Innowacyjność biznesowa",
    description:
      "Od problemu w otoczeniu szkoły do pierwszego MVP, pracy zespołowej i realnego wpływu w duchu startupowym.",
    accentHex: "#2E1C2E",
  },
];

function makeAgendaUrl(slug: string): string {
  return `https://qr.tapdesk.app/k/lj-${slug}/agenda`;
}

export const TRASA_CITIES: readonly TrasaCity[] = [
  {
    order: 1,
    slug: "krakow",
    city: "Kraków",
    dateLabel: "18.01",
    isoDate: "2027-01-18",
    week: 1,
    voivodeship: "małopolskie",
    venue: "Uniwersytet SWPS, al. Adama Mickiewicza 3",
    confirmed: true,
    agendaUrl: makeAgendaUrl("krakow"),
  },
  {
    order: 2,
    slug: "kielce",
    city: "Kielce",
    dateLabel: "19.01",
    isoDate: "2027-01-19",
    week: 1,
    voivodeship: "świętokrzyskie",
    venue: "Kieleckie Centrum Kultury, Mała Scena, pl. Moniuszki 2B",
    confirmed: true,
    agendaUrl: makeAgendaUrl("kielce"),
  },
  {
    order: 3,
    slug: "lublin",
    city: "Lublin",
    dateLabel: "20.01",
    isoDate: "2027-01-20",
    week: 1,
    voivodeship: "lubelskie",
    venue: "Lokalizacja w potwierdzeniu",
    confirmed: false,
    agendaUrl: makeAgendaUrl("lublin"),
  },
  {
    order: 4,
    slug: "warszawa",
    city: "Warszawa",
    dateLabel: "21.01",
    isoDate: "2027-01-21",
    week: 1,
    voivodeship: "mazowieckie",
    venue: "Uniwersytet SWPS, sala S201, Chodakowska 19/31",
    confirmed: true,
    agendaUrl: makeAgendaUrl("warszawa"),
  },
  {
    order: 5,
    slug: "olsztyn",
    city: "Olsztyn",
    dateLabel: "22.01",
    isoDate: "2027-01-22",
    week: 1,
    voivodeship: "warmińsko-mazurskie",
    venue: "Lokalizacja w potwierdzeniu",
    confirmed: false,
    agendaUrl: makeAgendaUrl("olsztyn"),
  },
  {
    order: 6,
    slug: "trojmiasto",
    city: "Trójmiasto",
    dateLabel: "25.01",
    isoDate: "2027-01-25",
    week: 2,
    voivodeship: "pomorskie",
    venue: "Lokalizacja w potwierdzeniu",
    confirmed: false,
    agendaUrl: makeAgendaUrl("trojmiasto"),
  },
  {
    order: 7,
    slug: "bydgoszcz",
    city: "Bydgoszcz",
    dateLabel: "26.01",
    isoDate: "2027-01-26",
    week: 2,
    voivodeship: "kujawsko-pomorskie",
    venue: "Uniwersytet WSB Merito Bydgoszcz",
    confirmed: true,
    agendaUrl: makeAgendaUrl("bydgoszcz"),
  },
  {
    order: 8,
    slug: "torun",
    city: "Toruń",
    dateLabel: "27.01",
    isoDate: "2027-01-27",
    week: 2,
    voivodeship: "kujawsko-pomorskie",
    venue: "Aula WNEiZ UMK, ul. Gagarina 13a",
    confirmed: true,
    agendaUrl: makeAgendaUrl("torun"),
  },
  {
    order: 9,
    slug: "poznan",
    city: "Poznań",
    dateLabel: "28.01",
    isoDate: "2027-01-28",
    week: 2,
    voivodeship: "wielkopolskie",
    venue: "Uniwersytet SWPS, sala A201, Kutrzeby 10",
    confirmed: true,
    agendaUrl: makeAgendaUrl("poznan"),
  },
  {
    order: 10,
    slug: "szczecin",
    city: "Szczecin",
    dateLabel: "29.01",
    isoDate: "2027-01-29",
    week: 2,
    voivodeship: "zachodniopomorskie",
    venue: "Uniwersytet WSB Merito Szczecin, aula 302, Śniadeckich 3",
    confirmed: true,
    agendaUrl: makeAgendaUrl("szczecin"),
  },
  {
    order: 11,
    slug: "kalisz",
    city: "Kalisz",
    dateLabel: "01.02",
    isoDate: "2027-02-01",
    week: 3,
    voivodeship: "wielkopolskie",
    venue: "Uniwersytet Kaliski, Aula Collegium Oecologicum, Poznańska 201–205",
    confirmed: true,
    agendaUrl: makeAgendaUrl("kalisz"),
  },
  {
    order: 12,
    slug: "zielona-gora",
    city: "Zielona Góra",
    dateLabel: "02.02",
    isoDate: "2027-02-02",
    week: 3,
    voivodeship: "lubuskie",
    venue: "Lokalizacja w potwierdzeniu",
    confirmed: false,
    agendaUrl: makeAgendaUrl("zielona-gora"),
  },
  {
    order: 13,
    slug: "wroclaw",
    city: "Wrocław",
    dateLabel: "03.02",
    isoDate: "2027-02-03",
    week: 3,
    voivodeship: "dolnośląskie",
    venue: "Uniwersytet Ekonomiczny, Aula 1 (CKU), Komandorska 118/120",
    confirmed: true,
    agendaUrl: makeAgendaUrl("wroclaw"),
  },
  {
    order: 14,
    slug: "opole",
    city: "Opole",
    dateLabel: "04.02",
    isoDate: "2027-02-04",
    week: 3,
    voivodeship: "opolskie",
    venue: "Politechnika Opolska, Aula 34A, Mikołajczyka 16",
    confirmed: true,
    agendaUrl: makeAgendaUrl("opole"),
  },
  {
    order: 15,
    slug: "katowice",
    city: "Katowice",
    dateLabel: "05.02",
    isoDate: "2027-02-05",
    week: 3,
    voivodeship: "śląskie",
    venue: "Uniwersytet SWPS, Aula, Techników 9",
    confirmed: true,
    agendaUrl: makeAgendaUrl("katowice"),
  },
  {
    order: 16,
    slug: "zywiec",
    city: "Żywiec",
    dateLabel: "08.02",
    isoDate: "2027-02-08",
    week: 4,
    voivodeship: "śląskie",
    venue: "Akademia WSB, ul. KEN 3",
    confirmed: true,
    agendaUrl: makeAgendaUrl("zywiec"),
  },
  {
    order: 17,
    slug: "tarnow",
    city: "Tarnów",
    dateLabel: "09.02",
    isoDate: "2027-02-09",
    week: 4,
    voivodeship: "małopolskie",
    venue: "Akademia Tarnowska, Aula im. Szczepanika (C017), Mickiewicza 8",
    confirmed: true,
    agendaUrl: makeAgendaUrl("tarnow"),
  },
  {
    order: 18,
    slug: "rzeszow",
    city: "Rzeszów",
    dateLabel: "10.02",
    isoDate: "2027-02-10",
    week: 4,
    voivodeship: "podkarpackie",
    venue: "Kino Zorza, sala widowiskowa, 3 Maja 28",
    confirmed: true,
    agendaUrl: makeAgendaUrl("rzeszow"),
  },
  {
    order: 19,
    slug: "lodz",
    city: "Łódź",
    dateLabel: "11.02",
    isoDate: "2027-02-11",
    week: 4,
    voivodeship: "łódzkie",
    venue: "ASP w Łodzi, Akademickie Centrum Designu, Księży Młyn 13/15",
    confirmed: true,
    agendaUrl: makeAgendaUrl("lodz"),
  },
  {
    order: 20,
    slug: "bialystok",
    city: "Białystok",
    dateLabel: "12.02",
    isoDate: "2027-02-12",
    week: 4,
    voivodeship: "podlaskie",
    venue: "Uniwersytet Medyczny, CDE „Abecadło Medycyny”, aule 201–202, Szpitalna 37a",
    confirmed: true,
    agendaUrl: makeAgendaUrl("bialystok"),
  },
];

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  started: boolean;
}

export function getCountdownToTrasa(nowMs: number): CountdownParts {
  const targetMs = new Date(TRASA_START_ISO).getTime();
  const diff = targetMs - nowMs;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, started: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, started: false };
}
