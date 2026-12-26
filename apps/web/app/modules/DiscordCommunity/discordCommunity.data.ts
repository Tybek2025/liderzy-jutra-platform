export type DiscordReasonIconKey = "users" | "book" | "mic" | "map";

export interface DiscordReasonItem {
  id: string;
  icon: DiscordReasonIconKey;
  title: string;
  description: string;
  accentHex: string;
  badgeText: string;
}

export interface DiscordChannelMessage {
  author: string;
  roleBadge: string;
  roleColorHex: string;
  avatarInitials: string;
  avatarBgHex: string;
  timestamp: string;
  text: string;
}

export interface DiscordChannelPreview {
  id: string;
  name: string;
  emoji: string;
  type: "text" | "voice";
  category: string;
  topic: string;
  description: string;
  messages: readonly DiscordChannelMessage[];
}

export const DISCORD_TRUST_BADGES = [
  "100% za darmo",
  "Bezpieczna moderacja",
  "14–19 lat",
] as const;

export const DISCORD_REASONS: readonly DiscordReasonItem[] = [
  {
    id: "team",
    icon: "users",
    title: "Znajdź ekipę do projektu",
    description:
      "Masz pomysł na startup, projekt społeczny albo aplikację? Znajdziesz tu programistów, designerów i ludzi z energią do działania.",
    accentHex: "#6C5CFF",
    badgeText: "Startup & projekty",
  },
  {
    id: "learn",
    icon: "book",
    title: "Ucz się razem z innymi",
    description:
      "Wymiana notatek z kursów, szczery feedback do prezentacji/pitch decków i wspólna nauka bez szkolnej spinki.",
    accentHex: "#FFA6CC",
    badgeText: "Zero szkolnej spinki",
  },
  {
    id: "mentor-live",
    icon: "mic",
    title: "Co tydzień 1h na żywo z mentorem",
    description:
      "Regularne spotkania z praktykami biznesu, psychologii i technologii dostępne za darmo dla każdego na serwerze.",
    accentHex: "#5865F2",
    badgeText: "Każdy tydzień · Live",
  },
  {
    id: "poland",
    icon: "map",
    title: "Community z całej Polski",
    description:
      "Poznaj ambitnych rówieśników z 20 miast Trasy Liderów Jutra i innych szkół.",
    accentHex: "#3C22A9",
    badgeText: "20 miast Trasy",
  },
];

export const DISCORD_CHANNELS: readonly DiscordChannelPreview[] = [
  {
    id: "przedstaw-sie",
    name: "przedstaw-sie",
    emoji: "👋",
    type: "text",
    category: "START",
    topic: "Napisz skąd jesteś, co Cię kręci i nad czym chcesz popracować.",
    description:
      "Pierwszy przystanek po dołączeniu. Krótkie intro, wybór miasta i szybkie złapanie kontaktu z ludźmi o podobnych zajawkach.",
    messages: [
      {
        author: "Kacper · Gdańsk",
        roleBadge: "Uczestnik Trasy",
        roleColorHex: "#FFA6CC",
        avatarInitials: "KG",
        avatarBgHex: "#6C5CFF",
        timestamp: "Przykładowy wpis",
        text: "Hej! Klasa 2 LO, interesuję się AI i automatyzacjami. Chętnie poznam kogoś do wspólnego mini-projektu albo nauki pitchowania!",
      },
      {
        author: "Maja · Kraków",
        roleBadge: "Community",
        roleColorHex: "#5865F2",
        avatarInitials: "MK",
        avatarBgHex: "#3C22A9",
        timestamp: "Przykładowy wpis",
        text: "Siema! Byłam na Trasie w Krakowie i teraz składam pierwszą prezentację swojego projektu społecznego. Miło tu być 🙌",
      },
    ],
  },
  {
    id: "szukam-ekipy",
    name: "szukam-ekipy-do-projektu",
    emoji: "🚀",
    type: "text",
    category: "PROJEKTY",
    topic: "Ogłoszenia o poszukiwaniu co-founderów, devów, grafików i montażystów.",
    description:
      "Masz pomysł, ale nie chcesz robić go w pojedynkę? Wrzuć 3 zdania o projekcie i napisz, kogo szukasz do zespołu.",
    messages: [
      {
        author: "Oliwia · Poznań",
        roleBadge: "Szuka ekipy",
        roleColorHex: "#6C5CFF",
        avatarInitials: "OP",
        avatarBgHex: "#5865F2",
        timestamp: "Przykładowy wpis",
        text: "Buduję aplikację do szybkich powtórek przed kartkówkami z biologii. Mam makiety w Figmie — szukam kogoś od frontendu/vibe codingu!",
      },
      {
        author: "Szymon · Wrocław",
        roleBadge: "Tech",
        roleColorHex: "#34D399",
        avatarInitials: "SW",
        avatarBgHex: "#2E1C2E",
        timestamp: "Przykładowy wpis",
        text: "Brzmi super! Ogarniam Reacta i AI toolsy — piszę na priv, możemy zrobić mały prototyp w weekend.",
      },
    ],
  },
  {
    id: "spotkanie-z-mentorem",
    name: "spotkanie-z-mentorem-1h",
    emoji: "🎙️",
    type: "voice",
    category: "NA ŻYWO CO TYDZIEŃ",
    topic: "Otwarte 1-godzinne spotkanie głosowe i Q&A z mentorem dla wszystkich na Discordzie.",
    description:
      "Serce serwera! Raz w tygodniu siadamy razem z praktykiem biznesu, psychologii lub technologii. Możesz zadać pytanie na mikrofonie, napisać na czacie albo po prostu posłuchać.",
    messages: [
      {
        author: "Mentor Liderów Jutra",
        roleBadge: "Mentor Live",
        roleColorHex: "#FFA6CC",
        avatarInitials: "LJ",
        avatarBgHex: "#6C5CFF",
        timestamp: "Co tydzień · 1h",
        text: "W tym tygodniu rozmawiamy o tym, jak ruszyć z pierwszym projektem bez wielkiego budżetu i jak przygotować 60-sekundowy pitch. Wpadajcie bez spinki!",
      },
      {
        author: "Julia · Warszawa",
        roleBadge: "Community",
        roleColorHex: "#5865F2",
        avatarInitials: "JW",
        avatarBgHex: "#4752C4",
        timestamp: "Q&A na czacie",
        text: "Super, że można najpierw tylko posłuchać, a potem podrzucić pytanie o nasz projekt szkolny 👏",
      },
    ],
  },
  {
    id: "pomysly-i-feedback",
    name: "pomysly-i-feedback",
    emoji: "💡",
    type: "text",
    category: "PROJEKTY",
    topic: "Wrzuć pitch deck, stronę, pomysł albo opis projektu i dostań konkretny feedback.",
    description:
      "Szczera, życzliwa opinia zanim pokażesz swój pomysł przed klasą, jury albo pierwszymi użytkownikami.",
    messages: [
      {
        author: "Tomek · Łódź",
        roleBadge: "Pitch Deck",
        roleColorHex: "#FBBF24",
        avatarInitials: "TL",
        avatarBgHex: "#3A2056",
        timestamp: "Przykładowy wpis",
        text: "Wrzuciłem 5 slajdów o moim pomyśle na wymianę podręczników w szkole. Dacie znać, czy pierwszy slajd jasno mówi o problemie?",
      },
      {
        author: "Zosia · Lublin",
        roleBadge: "Feedback",
        roleColorHex: "#FFA6CC",
        avatarInitials: "ZL",
        avatarBgHex: "#6C5CFF",
        timestamp: "Przykładowy wpis",
        text: "Pomysł sztos! Skróciłabym tekst na 2. slajdzie o połowę i dodała jedno konkretne zdanie, ile oszczędza uczeń.",
      },
    ],
  },
  {
    id: "kursy-i-notatki",
    name: "kursy-i-notatki",
    emoji: "📚",
    type: "text",
    category: "NAUKA",
    topic: "Podsumowania lekcji z platformy, polecajki książek, narzędzi AI i check-listy.",
    description:
      "Uczysz się z kursów na platformie? Tutaj wymieniamy się notatkami, szablonami i pytaniami z lekcji.",
    messages: [
      {
        author: "Natalia · Katowice",
        roleBadge: "Kursy",
        roleColorHex: "#6C5CFF",
        avatarInitials: "NK",
        avatarBgHex: "#5865F2",
        timestamp: "Przykładowy wpis",
        text: "Zrobiłam krótką check-listę z kursu „Pitchowanie Pomysłu na Startup” — idealna przed pierwszym wystąpieniem. Ktoś chce PDF?",
      },
    ],
  },
  {
    id: "trasa-20-miast",
    name: "trasa-20-miast",
    emoji: "📍",
    type: "text",
    category: "TRASA 2027",
    topic: "Wątki dla każdego z 20 miast Trasy Liderów Jutra — poznaj ludzi ze swojej okolicy.",
    description:
      "Spotykasz się z uczestnikami ze swojego miasta jeszcze przed albo tuż po konferencji. Idealne miejsce na lokalne inicjatywy.",
    messages: [
      {
        author: "Bartek · Trójmiasto",
        roleBadge: "Trasa 2027",
        roleColorHex: "#FFA6CC",
        avatarInitials: "BT",
        avatarBgHex: "#2E1C2E",
        timestamp: "Przykładowy wpis",
        text: "Kto był na przystanku Trójmiasto? Chętnie zbiorę ekipę z Gdańska, Sopotu i Gdyni na kawę i pogadanie o projektach!",
      },
    ],
  },
];
