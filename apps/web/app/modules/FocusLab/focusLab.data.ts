export type SprintPresetId = "quick" | "deep" | "master" | "break";

export type CanvasBlockId = "problem" | "audience" | "mvp" | "team" | "action48h" | "metric";

export type PromptCategory =
  | "Nauka bez wkuwania"
  | "Walidacja pomysłu"
  | "Wystąpienie publiczne"
  | "Praca zespołowa"
  | "Plan tygodnia";

export interface SprintPreset {
  id: SprintPresetId;
  label: string;
  subtitle: string;
  minutes: number;
  xp: number;
  isBreak: boolean;
}

export interface CompletedSprint {
  id: string;
  presetId: SprintPresetId;
  presetLabel: string;
  goal: string;
  minutes: number;
  xp: number;
  completedAt: string;
}

export interface FocusSprintsState {
  history: CompletedSprint[];
  totalMinutes: number;
  totalXp: number;
  streakDays: number;
  lastCompletedDate: string | null;
}

export interface CanvasBlockMeta {
  id: CanvasBlockId;
  order: number;
  title: string;
  hint: string;
  placeholder: string;
}

export type CanvasValues = Record<CanvasBlockId, string>;

export interface ProjectCanvasState {
  projectTitle: string;
  activeTemplateId: string | null;
  values: CanvasValues;
  updatedAt: string | null;
}

export interface CanvasTemplate {
  id: string;
  name: string;
  tag: string;
  projectTitle: string;
  values: CanvasValues;
}

export interface PromptPlaceholder {
  key: string;
  label: string;
  defaultValue: string;
}

export interface AiPromptItem {
  id: string;
  category: PromptCategory;
  title: string;
  useCase: string;
  template: string;
  placeholders: PromptPlaceholder[];
  verifyTip: string;
}

export const FOCUS_SPRINTS_STORAGE_KEY = "lj_focus_sprints_v1";
export const PROJECT_CANVAS_STORAGE_KEY = "lj_project_canvas_v1";

export const SPRINT_PRESETS: readonly SprintPreset[] = [
  {
    id: "quick",
    label: "Szybki Start",
    subtitle: "Rozruch i jedno małe zadanie",
    minutes: 15,
    xp: 25,
    isBreak: false,
  },
  {
    id: "deep",
    label: "Głęboki Focus",
    subtitle: "Klasyczny sprint bez rozpraszaczy",
    minutes: 25,
    xp: 45,
    isBreak: false,
  },
  {
    id: "master",
    label: "Sesja Mistrza",
    subtitle: "Głęboka praca nad projektem",
    minutes: 45,
    xp: 85,
    isBreak: false,
  },
  {
    id: "break",
    label: "Przerwa Regeneracyjna",
    subtitle: "Oddech, woda i odpoczynek wzroku",
    minutes: 5,
    xp: 10,
    isBreak: true,
  },
];

export const WELLNESS_BREAK_TIPS: readonly string[] = [
  "Zasada 20-20-20: co 20 minut spójrz przez 20 sekund na obiekt oddalony o ok. 6 metrów.",
  "Wstań od biurka, przeciągnij barki i zrób 5 głębokich wdechów nosem oraz długich wydechów.",
  "Wypij szklankę wody — nawet lekkie odwodnienie obniża koncentrację i pamięć roboczą.",
  "Na przerwie odłóż telefon i nie scrolluj: mózg najlepiej regeneruje się w ciszy bez ekranu.",
  "Zapisz na kartce jedną rzecz, która wyszła w tym sprincie, zanim zaczniesz kolejny.",
  "Przewietrz pokój przez 2 minuty — świeże powietrze szybko podnosi poziom energii.",
];

export const CANVAS_BLOCKS: readonly CanvasBlockMeta[] = [
  {
    id: "problem",
    order: 1,
    title: "Problem",
    hint: "Co realnie uwiera ludzi wokół Ciebie?",
    placeholder: "Np. uczniowie nie wiedzą, gdzie znaleźć pierwsze projekty społeczne lub mentoring...",
  },
  {
    id: "audience",
    order: 2,
    title: "Odbiorcy",
    hint: "Komu dokładnie pomagasz w pierwszej kolejności?",
    placeholder: "Np. uczniowie klas 2–4 liceum i technikum w naszym mieście (16–19 lat)...",
  },
  {
    id: "mvp",
    order: 3,
    title: "Pomysł MVP",
    hint: "Najprostsza wersja możliwa do sprawdzenia bez dużego budżetu.",
    placeholder: "Np. spotkanie otwierające + wspólna lista wyzwań na Discordzie / Notion...",
  },
  {
    id: "team",
    order: 4,
    title: "Zespół & Role",
    hint: "Kto za co odpowiada w pierwszym etapie?",
    placeholder: "Np. koordynacja, grafika/social media, kontakt ze szkołą i partnerami...",
  },
  {
    id: "action48h",
    order: 5,
    title: "Akcja w 48h",
    hint: "Jeden mały krok do zrobienia w najbliższe dwa dni.",
    placeholder: "Np. porozmawiam z 5 osobami z klasy i zbiorę pierwsze 3 konkretne pytania...",
  },
  {
    id: "metric",
    order: 6,
    title: "Miernik sukcesu",
    hint: "Po jakiej jednej liczbie poznasz, że to działa?",
    placeholder: "Np. 15 uczestników na pierwszym spotkaniu i 80% chętnych na kolejne...",
  },
];

export const CANVAS_TEMPLATES: readonly CanvasTemplate[] = [
  {
    id: "social-school",
    name: "Projekt Społeczny w Szkole",
    tag: "Impact",
    projectTitle: "Strefa Pierwszych Projektów w Liceum",
    values: {
      problem:
        "Wiele ambitnych osób chce działać społecznie, ale nie wie, od czego zacząć ani jak dobrać mały zespół bez stresu.",
      audience: "Uczniowie 16–19 lat z naszej szkoły szukający pierwszego doświadczenia projektowego.",
      mvp: "Jednorazowy 45-minutowy warsztat startowy + prosta tablica z 5 krótkimi zadaniami na start i wsparciem mentora.",
      team: "Lider projektu (harmonogram), osoba od komunikacji (plakat i Instagram), facylitator spotkania.",
      action48h:
        "Porozmawiać z 5 znajomymi z różnych klas oraz umówić 10-minutową rozmowę z pedagogiem lub opiekunem samorządu.",
      metric: "Minimum 15 uczestników na pierwszym warsztacie i 3 utworzone mini-zespoły.",
    },
  },
  {
    id: "ai-microstartup",
    name: "Mikro-Startup AI",
    tag: "Startup",
    projectTitle: "Asystent Powtórek Maturalnych AI",
    values: {
      problem:
        "Uczniowie tracą godziny na bierne czytanie notatek i nie wiedzą, które zagadnienia faktycznie sprawiają im największy problem.",
      audience: "Tegoroczni maturzyści przygotowujący się samodzielnie w domu.",
      mvp: "Prosta strona/bot zamieniający własne notatki w 10 krótkich pytań sprawdzających z wyjaśnieniem błędów i źródłem.",
      team: "Produkt i testy z uczniami, budowa prototypu / promptów, marketing w grupach rówieśniczych.",
      action48h:
        "Stworzyć ręczną wersję testową dla jednego przedmiotu i sprawdzić ją z 3 maturzystami przez 15 minut.",
      metric: "10 aktywnych testerów wracających co najmniej 3 razy w tygodniu i ocena przydatności ≥ 4/5.",
    },
  },
  {
    id: "digital-wellness",
    name: "Kampania Cyfrowego Dobrostanu",
    tag: "Wellness",
    projectTitle: "7 Dni Głębokiego Skupienia",
    values: {
      problem:
        "Ciągłe powiadomienia i krótkie filmiki przed snem utrudniają naukę oraz zwiększają poczucie zmęczenia wśród młodzieży.",
      audience: "Młodzi ludzie w wieku 15–20 lat przygotowujący się do sprawdzianów i projektów.",
      mvp: "Tygodniowe wyzwanie na IG/Discordzie: 1 mały nawyk dziennie (np. 30 min nauki bez telefonu) + wspólna checklista.",
      team: "Twórca wyzwań i treści, grafik rolek/kart, osoba moderująca postępy uczestników.",
      action48h:
        "Przygotować 3 pierwsze grafiki wyzwania i zaprosić 10 znajomych do zamkniętej grupy pilotażowej.",
      metric: "30 osób biorących udział w wyzwaniu oraz co najmniej 60% ukończonych dni pilotażu.",
    },
  },
];

export const EMPTY_CANVAS_VALUES: CanvasValues = {
  problem: "",
  audience: "",
  mvp: "",
  team: "",
  action48h: "",
  metric: "",
};

export const DEFAULT_SPRINTS_STATE: FocusSprintsState = {
  history: [],
  totalMinutes: 0,
  totalXp: 0,
  streakDays: 0,
  lastCompletedDate: null,
};

export const DEFAULT_CANVAS_STATE: ProjectCanvasState = {
  projectTitle: "",
  activeTemplateId: null,
  values: { ...EMPTY_CANVAS_VALUES },
  updatedAt: null,
};

export const PROMPT_CATEGORIES: readonly PromptCategory[] = [
  "Nauka bez wkuwania",
  "Walidacja pomysłu",
  "Wystąpienie publiczne",
  "Praca zespołowa",
  "Plan tygodnia",
];

export const AI_PROMPTS: readonly AiPromptItem[] = [
  {
    id: "study-feynman",
    category: "Nauka bez wkuwania",
    title: "Wyjaśnienie metodą Feynmana",
    useCase: "Zrozum trudny temat na prostych przykładach i sprawdź luki w wiedzy.",
    template:
      "Wyjaśnij mi temat „{{temat}}” tak, jakbyś tłumaczył/a go uczniowi liceum. Użyj jednego przykładu z codziennego życia, unikaj zbędnego żargonu, a na końcu zadaj mi 3 krótkie pytania sprawdzające, czy naprawdę to rozumiem.",
    placeholders: [{ key: "temat", label: "Temat do zrozumienia", defaultValue: "inflacja bazowa" }],
    verifyTip: "Po odpowiedzi sprawdź kluczowe definicje w podręczniku lub zaufanym źródle.",
  },
  {
    id: "study-active-recall",
    category: "Nauka bez wkuwania",
    title: "Mini-quiz zamiast biernego czytania",
    useCase: "Zamień lekcję w aktywną powtórkę przed sprawdzianem lub egzaminem.",
    template:
      "Przygotuj quiz z zakresu „{{zakres}}” na poziomie {{poziom}}: 5 pytań otwartych wymagających myślenia (nie tylko dat). Nie podawaj od razu odpowiedzi — poczekaj, aż odpowiem, i wtedy wskaż, co poprawić.",
    placeholders: [
      { key: "zakres", label: "Zakres materiału", defaultValue: "budowa komórki" },
      { key: "poziom", label: "Poziom", defaultValue: "klasa 2 liceum" },
    ],
    verifyTip: "Sprawdź, czy wszystkie pytania mieszczą się w Twojej podstawie programowej.",
  },
  {
    id: "idea-stress-test",
    category: "Walidacja pomysłu",
    title: "Krytyczny tester pomysłu na startup",
    useCase: "Zamiast pochwał dostań uczciwą listę ryzyk i pytań od odbiorców.",
    template:
      "Działaj jak życzliwy, ale wymagający mentor startupowy. Mój pomysł to: „{{pomysl}}” dla grupy „{{odbiorcy}}”. Wskaż 3 największe ryzyka, dlaczego ludzie mogą z tego nie skorzystać, i zaproponuj 1 darmowy test, który mogę zrobić w 48 godzin.",
    placeholders: [
      { key: "pomysl", label: "Twój pomysł", defaultValue: "aplikacja do wymiany notatek w szkole" },
      { key: "odbiorcy", label: "Grupa odbiorców", defaultValue: "uczniowie klas 1–4 LO" },
    ],
    verifyTip: "AI nie zastąpi rozmowy z prawdziwymi użytkownikami — zawsze zweryfikuj hipotezy na żywo.",
  },
  {
    id: "idea-interview-questions",
    category: "Walidacja pomysłu",
    title: "Pytania do rozmowy odkrywczej",
    useCase: "Uniknij pytań sugerujących odpowiedź podczas badań problemu.",
    template:
      "Napisz 6 otwartych pytań do krótkiej 10-minutowej rozmowy z osobą z grupy „{{grupa}}” na temat problemu „{{problem}}”. Pytania mają dotyczyć przeszłych zachowań i realnych sytuacji, bez sprzedawania mojego rozwiązania.",
    placeholders: [
      { key: "grupa", label: "Rozmówca", defaultValue: "przewodniczący klasy" },
      { key: "problem", label: "Problem", defaultValue: "trudność w zbieraniu zespołu do projektu" },
    ],
    verifyTip: "Wybierz 3 najbardziej naturalne pytania, które brzmią jak Twoja własna mowa.",
  },
  {
    id: "pitch-60s",
    category: "Wystąpienie publiczne",
    title: "Struktura pitchu 60 sekund",
    useCase: "Przedstaw projekt jasno i konkretnie na spotkaniu lub konkursie.",
    template:
      "Pomóż mi ułożyć 60-sekundowe wystąpienie o projekcie „{{projekt}}”. Zastosuj strukturę: mocny haczyk z życia, konkretny problem, nasze rozwiązanie i wezwanie do działania. Zachowaj naturalny ton młodego lidera bez korporacyjnego żargonu.",
    placeholders: [
      { key: "projekt", label: "Nazwa / opis projektu", defaultValue: "koło debat i wystąpień w szkole" },
    ],
    verifyTip: "Przeczytaj tekst na głos ze stoperem i usuń każde zdanie, którego nie użyłbyś naturalnie.",
  },
  {
    id: "pitch-qa-prep",
    category: "Wystąpienie publiczne",
    title: "Trening trudnych pytań od jury",
    useCase: "Przygotuj się na pytania z widowni przed prezentacją lub pitchingiem.",
    template:
      "Wciel się w członka jury oceniającego projekt „{{projekt}}”. Zadaj mi 4 najtrudniejsze, ale konstruktywne pytania o budżet, zespół i realny wpływ. Po każdej mojej odpowiedzi podpowiedz, jak ją skrócić i uściślić.",
    placeholders: [
      { key: "projekt", label: "Opis projektu", defaultValue: "kampania higieny cyfrowej dla klas 1" },
    ],
    verifyTip: "Sprawdź fakty i liczby w swoich odpowiedziach — nigdy nie zmyślaj statystyk.",
  },
  {
    id: "team-agenda",
    category: "Praca zespołowa",
    title: "Agenda spotkania zespołu (20 min)",
    useCase: "Prowadź konkretne calle bez rozmywania celu i chaosu.",
    template:
      "Ułóż zwięzłą agendę 20-minutowego spotkania online dla zespołu {{liczba}} osób pracujących nad „{{cel}}”. Uwzględnij 2-minutowy check-in, czas na głos każdej osoby i konkretne ustalenie, kto co robi do następnego spotkania.",
    placeholders: [
      { key: "liczba", label: "Liczba osób", defaultValue: "4" },
      { key: "cel", label: "Cel spotkania", defaultValue: "podział ról przed pierwszym wydarzeniem" },
    ],
    verifyTip: "Dopasuj czas bloków do energii grupy — lepiej mniej tematów, ale zakończonych decyzją.",
  },
  {
    id: "week-plan",
    category: "Plan tygodnia",
    title: "Realistyczny plan tygodnia z buforem",
    useCase: "Połącz szkołę, projekt i odpoczynek bez wypalenia.",
    template:
      "Mam w tym tygodniu do zrobienia: {{zadania}}. Ułóż prosty plan na 5 dni po maksymalnie 2 priorytety dziennie. Zostaw bufor na niespodziewane rzeczy i przypomnij o przynajmniej jednej przerwie na regenerację każdego dnia.",
    placeholders: [
      {
        key: "zadania",
        label: "Twoje zadania",
        defaultValue: "sprawdzian z matematyki, szkic kanwy projektu, rozmowa z mentorem",
      },
    ],
    verifyTip: "Traktuj plan jak szkic — jeśli masz gorszy dzień, przesuń jedno zadanie bez poczucia winy.",
  },
];

export function assemblePrompt(template: string, values: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    const val = values[key]?.trim();
    return val ? val : `[${key}]`;
  });
}

export function getCanvasCompletion(values: CanvasValues): {
  filled: number;
  total: number;
  percent: number;
} {
  const total = CANVAS_BLOCKS.length;
  const filled = CANVAS_BLOCKS.filter((block) => values[block.id].trim().length > 0).length;
  return {
    filled,
    total,
    percent: Math.round((filled / total) * 100),
  };
}

export function build60SecondPitch(canvas: ProjectCanvasState): string {
  const title = canvas.projectTitle.trim() || "Mój projekt";
  const problem = canvas.values.problem.trim() || "(opisz problem)";
  const audience = canvas.values.audience.trim() || "(wskaż odbiorców)";
  const mvp = canvas.values.mvp.trim() || "(opisz prosty prototyp)";
  const action = canvas.values.action48h.trim() || "(wskaż pierwszy krok)";
  const metric = canvas.values.metric.trim() || "(określ miernik sukcesu)";

  return [
    `Cześć! Pracuję nad projektem „${title}”.`,
    `Zauważyliśmy problem: ${problem}`,
    `Dlatego tworzymy rozwiązanie dla: ${audience}.`,
    `Nasza pierwsza wersja (MVP) to: ${mvp}`,
    `W najbliższe 48 godzin robimy: ${action}`,
    `Sukces zmierzymy tak: ${metric}`,
  ].join(" ");
}

export function exportCanvasToMarkdown(canvas: ProjectCanvasState): string {
  const title = canvas.projectTitle.trim() || "Kanwa Projektu — Liderzy Jutra";
  const dateLabel = new Date().toLocaleDateString("pl-PL");
  const lines = [
    `# ${title}`,
    "",
    `> Wygenerowano w Focus Lab (Platforma Liderzy Jutra) · ${dateLabel}`,
    "",
    ...CANVAS_BLOCKS.flatMap((block) => [
      `## ${block.order}. ${block.title}`,
      canvas.values[block.id].trim() || "_Do uzupełnienia_",
      "",
    ]),
    "## 60-sekundowy Pitch",
    build60SecondPitch(canvas),
    "",
  ];
  return lines.join("\n");
}

export function readFocusSprints(): FocusSprintsState {
  if (typeof window === "undefined") return { ...DEFAULT_SPRINTS_STATE };
  try {
    const raw = window.localStorage.getItem(FOCUS_SPRINTS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SPRINTS_STATE };
    const parsed = JSON.parse(raw) as Partial<FocusSprintsState>;
    const history = Array.isArray(parsed.history)
      ? parsed.history.filter(
          (item): item is CompletedSprint =>
            Boolean(item) &&
            typeof item === "object" &&
            typeof item.id === "string" &&
            typeof item.minutes === "number" &&
            typeof item.xp === "number",
        )
      : [];
    const totalMinutes =
      typeof parsed.totalMinutes === "number" && Number.isFinite(parsed.totalMinutes)
        ? Math.max(0, Math.round(parsed.totalMinutes))
        : 0;
    const totalXp =
      typeof parsed.totalXp === "number" && Number.isFinite(parsed.totalXp)
        ? Math.max(0, Math.round(parsed.totalXp))
        : 0;
    const streakDays =
      typeof parsed.streakDays === "number" && Number.isFinite(parsed.streakDays)
        ? Math.max(0, Math.round(parsed.streakDays))
        : 0;
    const lastCompletedDate =
      typeof parsed.lastCompletedDate === "string" ? parsed.lastCompletedDate : null;

    return {
      history: history.slice(0, 12),
      totalMinutes,
      totalXp,
      streakDays,
      lastCompletedDate,
    };
  } catch {
    return { ...DEFAULT_SPRINTS_STATE };
  }
}

export function writeFocusSprints(state: FocusSprintsState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FOCUS_SPRINTS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function readProjectCanvas(): ProjectCanvasState {
  if (typeof window === "undefined") return { ...DEFAULT_CANVAS_STATE };
  try {
    const raw = window.localStorage.getItem(PROJECT_CANVAS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CANVAS_STATE };
    const parsed = JSON.parse(raw) as Partial<ProjectCanvasState>;
    const values: CanvasValues = { ...EMPTY_CANVAS_VALUES };
    if (parsed.values && typeof parsed.values === "object") {
      for (const block of CANVAS_BLOCKS) {
        const candidate = (parsed.values as Partial<Record<CanvasBlockId, unknown>>)[block.id];
        if (typeof candidate === "string") {
          values[block.id] = candidate.slice(0, 1200);
        }
      }
    }
    return {
      projectTitle: typeof parsed.projectTitle === "string" ? parsed.projectTitle.slice(0, 120) : "",
      activeTemplateId:
        typeof parsed.activeTemplateId === "string" ? parsed.activeTemplateId : null,
      values,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
    };
  } catch {
    return { ...DEFAULT_CANVAS_STATE };
  }
}

export function writeProjectCanvas(state: ProjectCanvasState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROJECT_CANVAS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}
