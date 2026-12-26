export type FutureSkillId =
  | "leadership"
  | "innovation"
  | "aiLiteracy"
  | "communication"
  | "wellness"
  | "impact";

export type MotivatorId =
  | "akceptacja"
  | "ciekawosc"
  | "wolnosc"
  | "cel"
  | "honor"
  | "mistrzostwo"
  | "porzadek"
  | "wplyw"
  | "relacje"
  | "status";

export type SkillScores = Record<FutureSkillId, number>;

export interface FutureSkill {
  id: FutureSkillId;
  title: string;
  shortLabel: string;
  frameworkTag: string;
  description: string;
  growthTip: string;
  strengthAction: string;
  linkedPrograms: string[];
  primaryCourseTitle: string;
  primaryCourseHref: string;
  mentorHref: string;
  usesTeenBond: boolean;
  levelDescriptions: Record<number, string>;
}

export interface MotivatorCard {
  id: MotivatorId;
  name: string;
  meaning: string;
  tag: string;
  leaderInsight: string;
  teamQuestion: string;
  demotivatorRisk: string;
  accentHex: string;
}

export interface TeenBondGame {
  id: "motywatory" | "ksiezyc" | "ocean" | "tablica" | "drzewko";
  title: string;
  badge: string;
  duration: string;
  players: string;
  summary: string;
  details: string;
  skillTag: string;
}

export interface FacilitatorStep {
  id: string;
  order: number;
  title: string;
  duration: string;
  instruction: string;
  script: string;
}

export interface MicroChallenge {
  id: string;
  skillId: FutureSkillId;
  title: string;
  duration: string;
  xp: number;
  difficulty: "Łatwe" | "Średnie" | "Wyzwanie";
  actionStep: string;
  reflectionPrompt: string;
  linkedProgram: string;
}

export interface UserLevel {
  name: string;
  minXp: number;
  maxXp: number;
  badgeHint: string;
}

export interface MicroChallengesState {
  completedIds: string[];
  reflections: Record<string, string>;
  streakDays: number;
  lastCompletedDate: string | null;
}

export const TEENBOND_URL = "https://teenbond.com";

export const FUTURE_SKILLS_STORAGE_KEY = "lj_future_skills_v1";
export const MOTIVATORS_STORAGE_KEY = "lj_teenbond_motivators_v1";
export const CHALLENGES_STORAGE_KEY = "lj_micro_challenges_v1";

export const DEFAULT_SKILL_SCORES: SkillScores = {
  leadership: 4,
  innovation: 3,
  aiLiteracy: 2,
  communication: 3,
  wellness: 4,
  impact: 3,
};

export const FUTURE_SKILLS: readonly FutureSkill[] = [
  {
    id: "leadership",
    title: "Przywództwo i Praca Zespołowa",
    shortLabel: "Przywództwo",
    frameworkTag: "WEF 2025 · OECD 2030",
    description:
      "Budowanie zaufania w grupie, dzielenie ról, słuchanie różnych perspektyw i wspólne podejmowanie decyzji pod presją czasu.",
    growthTip:
      "Zaproś 2–3 osoby do krótkiej gry w TeenBond (np. Przetrwanie na Księżycu) i po zakończeniu spytaj, kto pomógł Wam zmienić zdanie na lepsze.",
    strengthAction:
      "Przejmij rolę facylitatora podczas najbliższego spotkania projektu i pilnuj, by głos każdej osoby został usłyszany.",
    linkedPrograms: ["TeenBond", "Wystąpienia Publiczne w Stylu TED"],
    primaryCourseTitle: "Wystąpienia Publiczne w Stylu TED + TeenBond",
    primaryCourseHref: "/courses",
    mentorHref: "/mentoring",
    usesTeenBond: true,
    levelDescriptions: {
      1: "Wolę działać solo i rzadko inicjuję wspólne decyzje.",
      2: "Chętnie pomagam w zespole, ale unikam brania odpowiedzialności za całość.",
      3: "Dobrze dzielę zadania i potrafię moderować krótką dyskusję.",
      4: "Regularnie wspieram zespół, dbam o relacje i domykam wspólne cele.",
      5: "Świadomie rozwijam innych i prowadzę projekty nawet w trudnych warunkach.",
    },
  },
  {
    id: "innovation",
    title: "Innowacyjność i Przedsiębiorczość",
    shortLabel: "Innowacyjność",
    frameworkTag: "WEF 2025 · Founder Mindset",
    description:
      "Zamienianie obserwacji problemów w konkretne prototypy, testowanie hipotez z odbiorcami i uczenie się na szybkich eksperymentach.",
    growthTip:
      "Wybierz jeden realny problem z otoczenia szkoły i w 15 minut opisz najprostsze rozwiązanie możliwe do sprawdzenia bez budżetu.",
    strengthAction:
      "Przygotuj krótki pitch pomysłu (3 slajdy) i pokaż go mentorowi lub kolegom w ścieżce Founder Starter.",
    linkedPrograms: ["Founder Starter", "Kogito Ventures x Liderzy Jutra"],
    primaryCourseTitle: "Founder Starter & Kogito Ventures x Liderzy Jutra",
    primaryCourseHref: "/courses",
    mentorHref: "/mentoring",
    usesTeenBond: false,
    levelDescriptions: {
      1: "Trudno mi wyjść poza sprawdzone schematy rozwiązania.",
      2: "Mam pomysły, ale rzadko zamieniam je w pierwsze testy.",
      3: "Potrafię zdefiniować problem i zaproponować kilka wariantów działania.",
      4: "Szybko buduję proste prototypy i zbieram feedback od użytkowników.",
      5: "Myślę przedsiębiorczo, łączę zasoby i konsekwentnie wdrażam nowe inicjatywy.",
    },
  },
  {
    id: "aiLiteracy",
    title: "Krytyczne Myślenie i AI Literacy",
    shortLabel: "AI & Myślenie",
    frameworkTag: "OECD 2030 · AI Readiness",
    description:
      "Świadome korzystanie z narzędzi AI, zadawanie trafnych pytań, weryfikowanie źródeł i odróżnianie faktów od halucynacji modeli.",
    growthTip:
      "Porównaj odpowiedź modelu AI z dwoma niezależnymi źródłami i zapisz jedno założenie, które okazało się nieścisłe.",
    strengthAction:
      "Stwórz własną mini-checklistę weryfikacji informacji dla zespołu projektowego i przetestuj ją na jednym zadaniu.",
    linkedPrograms: ["Founder Starter", "Programy Mentoringowe"],
    primaryCourseTitle: "Founder Starter & Mentoring AI",
    primaryCourseHref: "/courses",
    mentorHref: "/mentoring",
    usesTeenBond: false,
    levelDescriptions: {
      1: "Używam AI sporadycznie i zwykle przyjmuję pierwszą odpowiedź bez zmian.",
      2: "Znam podstawowe prompty, ale rzadko weryfikuję źródła.",
      3: "Umiem doprecyzować kontekst i sprawdzam kluczowe tezy w innych źródłach.",
      4: "Świadomie łączę AI z własną analizą i wykrywam słabe argumenty.",
      5: "Projektuję mądre przepływy pracy z AI i uczę innych odpowiedzialnego użycia.",
    },
  },
  {
    id: "communication",
    title: "Komunikacja i Wystąpienia Publiczne",
    shortLabel: "Komunikacja",
    frameworkTag: "WEF 2025 · Storytelling",
    description:
      "Jasne formułowanie myśli na piśmie i przed publicznością, budowanie historii, słuchanie aktywne i dawanie konstruktywnej informacji zwrotnej.",
    growthTip:
      "Nagraj 60-sekundowe wyjaśnienie swojego projektu i policz, ile razy używasz ogólników zamiast konkretnego przykładu.",
    strengthAction:
      "Zgłoś się do poprowadzenia krótkiego wystąpienia w stylu TED w swojej szkole lub kole projektowym.",
    linkedPrograms: ["Wystąpienia Publiczne w Stylu TED"],
    primaryCourseTitle: "Wystąpienia Publiczne w Stylu TED",
    primaryCourseHref: "/courses",
    mentorHref: "/mentoring",
    usesTeenBond: false,
    levelDescriptions: {
      1: "Wystąpienia przed grupą mocno mnie stresują i wolę się nie odzywać.",
      2: "Przekazuję podstawowe informacje, ale trudno mi utrzymać uwagę słuchaczy.",
      3: "Mówię jasno i rzeczowo w małym zespole oraz na spotkaniach online.",
      4: "Buduję logiczne prezentacje i pewnie odpowiadam na pytania.",
      5: "Porywająco opowiadam historie, dopasowuję styl do odbiorcy i inspiruję do działania.",
    },
  },
  {
    id: "wellness",
    title: "Dobrostan Cyfrowy i Odporność",
    shortLabel: "Dobrostan",
    frameworkTag: "OECD 2030 · Wellbeing",
    description:
      "Ochrona uwagi w świecie powiadomień, mądre zarządzanie energią, stawianie granic online i szybkie wracanie do równowagi po porażce.",
    growthTip:
      "Ustaw dziś jeden 45-minutowy blok głębokiej pracy z telefonem poza zasięgiem wzroku i zapisz różnicę w poziomie skupienia.",
    strengthAction:
      "Podziel się z zespołem jedną zasadą higieny cyfrowej (np. brak wiadomości projektowych po 21:00).",
    linkedPrograms: ["Zatrzymaj się. Zauważ. Wybierz. Digital Wellness Academy"],
    primaryCourseTitle: "Zatrzymaj się. Zauważ. Wybierz. Digital Wellness Academy",
    primaryCourseHref: "/courses",
    mentorHref: "/mentoring",
    usesTeenBond: false,
    levelDescriptions: {
      1: "Często tracę fokus przez telefon i czuję przeciążenie informacjami.",
      2: "Zauważam rozpraszacze, ale trudno mi utrzymać nowe nawyki.",
      3: "Mam kilka stałych zasad skupienia i potrafię poprosić o przerwę.",
      4: "Świadomie zarządzam czasem ekranowym i dbam o regenerację przed ważnymi zadaniami.",
      5: "Zachowuję spokój pod presją i wspieram zdrową kulturę pracy w zespole.",
    },
  },
  {
    id: "impact",
    title: "Sprawczość Społeczna i Projekty",
    shortLabel: "Sprawczość",
    frameworkTag: "OECD 2030 · Civic Agency",
    description:
      "Przekuwanie wartości w działania dla szkoły lub lokalnej społeczności, planowanie harmonogramu i mierzenie realnego wpływu.",
    growthTip:
      "Zapisz jeden mały rezultat, który Twój zespół może osiągnąć w ciągu 14 dni dla 10 konkretnych osób.",
    strengthAction:
      "Zaproponuj współpracę z lokalną organizacją lub inicjatywą i przedstaw krótkie podsumowanie wpływu po akcji.",
    linkedPrograms: ["Pitchowanie Pomysłu na Startup", "TeenBond"],
    primaryCourseTitle: "Pitchowanie Pomysłu na Startup + TeenBond",
    primaryCourseHref: "/courses",
    mentorHref: "/mentoring",
    usesTeenBond: true,
    levelDescriptions: {
      1: "Wątpię, czy pojedynczy projekt może realnie coś zmienić.",
      2: "Angażuję się w akcje, gdy ktoś inny przygotuje cały plan.",
      3: "Potrafię zaplanować proste wydarzenie lub inicjatywę w zespole.",
      4: "Prowadzę projekty od pomysłu do podsumowania i mierzę ich efekty.",
      5: "Łączę ludzi wokół ważnych spraw i buduję trwałe inicjatywy społeczne.",
    },
  },
];

// Autentyczne 10 Kart Motywatorów zgodne z identyfikatorem i opisami TeenBond (https://teenbond.com).
export const MOTIVATORS: readonly MotivatorCard[] = [
  {
    id: "ciekawosc",
    name: "Ciekawość",
    meaning: "Mam dużo rzeczy do zbadania i przemyślenia.",
    tag: "Odkrywanie",
    leaderInsight:
      "Napędza Cię eksploracja. W projekcie najlepiej sprawdzasz się tam, gdzie trzeba zadawać pytania i testować nieoczywiste rozwiązania.",
    teamQuestion: "Jakie jedno pytanie warto dziś zbadać, zanim przejdziemy do gotowego planu?",
    demotivatorRisk: "Powtarzalne zadania bez przestrzeni na naukę mogą szybko odebrać Ci energię.",
    accentHex: "#6C5CFF",
  },
  {
    id: "honor",
    name: "Honor",
    meaning: "Czuję dumę, że w moim działaniu widać moje wartości.",
    tag: "Wartości",
    leaderInsight:
      "Wiarygodność i etyka są Twoim kompasem. Zespół ufa Ci, bo nie idziesz na skróty i trzymasz się ustalonych zasad.",
    teamQuestion: "Czy sposób, w jaki realizujemy ten projekt, jest zgodny z tym, co dla nas ważne?",
    demotivatorRisk: "Działania niespójne z wartościami lub brak uczciwości mocno obniżają Twoje zaangażowanie.",
    accentHex: "#2E1C2E",
  },
  {
    id: "akceptacja",
    name: "Akceptacja",
    meaning: "Ludzie wokół mnie akceptują to, co robię i kim jestem.",
    tag: "Bezpieczeństwo",
    leaderInsight:
      "Potrzebujesz psychologicznego bezpieczeństwa. Gdy czujesz akceptację, wnosisz do zespołu ogromną odwagę i empatię.",
    teamQuestion: "Co pomoże każdemu w naszej grupie swobodnie zgłaszać niedokończone pomysły?",
    demotivatorRisk: "Ostra krytyka bez życzliwości lub poczucie wykluczenia zamykają chęć do współpracy.",
    accentHex: "#FFA6CC",
  },
  {
    id: "mistrzostwo",
    name: "Mistrzostwo",
    meaning: "Moje zadania są wyzwaniem, ale mieszczą się w moich możliwościach.",
    tag: "Rozwój",
    leaderInsight:
      "Motywuje Cię wyraźny progres. Najlepiej pracujesz, gdy zadanie lekko wykracza poza strefę komfortu i daje informację zwrotną.",
    teamQuestion: "Którą umiejętność chcesz świadomie podnieść dzięki temu zadaniu?",
    demotivatorRisk: "Zbyt łatwe obowiązki albo chaos bez kryteriów jakości powodują znudzenie.",
    accentHex: "#6C5CFF",
  },
  {
    id: "wplyw",
    name: "Wpływ",
    meaning: "Mam przestrzeń, żeby wpływać na to, co dzieje się wokół mnie.",
    tag: "Sprawczość",
    leaderInsight:
      "Chcesz mieć realny głos w decyzjach. Potrafisz przełożyć wizję na konkretny ruch, gdy zespół powierza Ci stery.",
    teamQuestion: "W jakim obszarze naszego projektu chcesz samodzielnie podjąć kolejną decyzję?",
    demotivatorRisk: "Mikrozarządzanie i brak głosu przy wyborze kierunku gaszą Twoją inicjatywę.",
    accentHex: "#2E1C2E",
  },
  {
    id: "wolnosc",
    name: "Wolność",
    meaning: "Działam samodzielnie i odpowiadam za swoje zadania.",
    tag: "Autonomia",
    leaderInsight:
      "Najwyższą jakość dowozisz przy jasnym celu i swobodzie wyboru metody. To naturalna cecha młodych liderów i founderów.",
    teamQuestion: "Jaki efekt musimy osiągnąć, a gdzie każdy może wybrać własny sposób pracy?",
    demotivatorRisk: "Sztywne instrukcje krok po kroku bez zaufania odbierają poczucie odpowiedzialności.",
    accentHex: "#6C5CFF",
  },
  {
    id: "relacje",
    name: "Relacje",
    meaning: "Mam dobry kontakt z ludźmi, z którymi działam.",
    tag: "Zespół",
    leaderInsight:
      "Siła grupy jest dla Ciebie paliwem. Budujesz mosty między ludźmi i szybko zauważasz, gdy ktoś zostaje z boku.",
    teamQuestion: "Jak dzisiaj się mamy jako zespół — poza samą listą zadań do odhaczenia?",
    demotivatorRisk: "Chłodna komunikacja tylko w zadaniach i konflikty pod dywanem osłabiają energię.",
    accentHex: "#FFA6CC",
  },
  {
    id: "porzadek",
    name: "Porządek",
    meaning: "Jest dość zasad, żeby czuć stabilność.",
    tag: "Struktura",
    leaderInsight:
      "Dajesz zespołowi spokój i przewidywalność. Dzięki Tobie terminy, role i notatki są uporządkowane w krytycznych momentach.",
    teamQuestion: "Jakie 2–3 proste zasady ułatwią nam pracę w najbliższym tygodniu?",
    demotivatorRisk: "Ciągłe zmiany ustaleń w ostatniej chwili wywołują frustrację i spadki zaufania.",
    accentHex: "#2E1C2E",
  },
  {
    id: "cel",
    name: "Cel",
    meaning: "To, co robię, odzwierciedla mój cel w życiu.",
    tag: "Sens",
    leaderInsight:
      "Najpierw pytasz „dlaczego?”. Gdy widzisz głębszy sens i wpływ społeczny, potrafisz wytrwać znacznie dłużej niż inni.",
    teamQuestion: "Komu konkretnie pomoże nasz projekt i po czym poznamy, że miało to sens?",
    demotivatorRisk: "Zadania wykonywane wyłącznie dla formalności szybko wydają się puste.",
    accentHex: "#6C5CFF",
  },
  {
    id: "status",
    name: "Status",
    meaning: "Mam dobrą pozycję i uznanie osób, z którymi działam.",
    tag: "Uznanie",
    leaderInsight:
      "Docenienie i widoczność rezultatów dodają Ci odwagi do podejmowania ambitnych ról oraz reprezentowania zespołu na zewnątrz.",
    teamQuestion: "Czyją pracę z ostatnich dni warto dziś głośno docenić przed całą grupą?",
    demotivatorRisk: "Pomijanie wkładu i brak informacji zwrotnej zmniejszają chęć do brania odpowiedzialności.",
    accentHex: "#FFA6CC",
  },
];

export const DEFAULT_MOTIVATOR_ORDER: readonly MotivatorId[] = [
  "ciekawosc",
  "relacje",
  "cel",
  "wplyw",
  "wolnosc",
  "mistrzostwo",
  "akceptacja",
  "honor",
  "porzadek",
  "status",
];

export const TEENBOND_GAMES: readonly TeenBondGame[] = [
  {
    id: "motywatory",
    title: "Karty Motywatorów",
    badge: "Start zespołu",
    duration: "10 min",
    players: "3+ osoby",
    summary: "Każdy układa 10 kart od najważniejszej do najmniej ważnej i odkrywa, co naprawdę go napędza.",
    details:
      "Prosty punkt wyjścia dla każdej grupy projektowej. Porównanie rankingów pokazuje różnice potrzeb (np. Wolność vs. Porządek), zanim pojawią się pierwsze nieporozumienia.",
    skillTag: "Samoświadomość",
  },
  {
    id: "ksiezyc",
    title: "Przetrwanie na Księżycu",
    badge: "Gra na żywo",
    duration: "20 min",
    players: "3+ osoby",
    summary: "Awaria statku kosmicznego 320 km od statku matki. Zespół ustala priorytet 15 ocalałych przedmiotów.",
    details:
      "Najpierw każdy układa własną listę po cichu, potem grupa negocjuje wspólną kolejność na żywo. Porównanie średniej indywidualnej z wynikiem wspólnym pokazuje siłę współpracy.",
    skillTag: "Decyzje w zespole",
  },
  {
    id: "ocean",
    title: "Przetrwanie na Oceanie",
    badge: "Gra na żywo",
    duration: "20 min",
    players: "3+ osoby",
    summary: "Tonący jacht na południowym Pacyfiku, 1600 km do lądu. 15 przedmiotów i zegar tykający dla wszystkich.",
    details:
      "Świetna druga runda po Księżycu — uczy argumentowania pod presją czasu, oddawania głosu cichszym osobom i szukania zgody zamiast narzucania rozwiązania.",
    skillTag: "Negocjacje",
  },
  {
    id: "tablica",
    title: "Teen Board",
    badge: "Wspólna tablica",
    duration: "Na żywo",
    players: "Cały zespół",
    summary: "Przestrzeń robocza z notatkami, tekstem, pisakiem i kursorami wszystkich graczy w czasie rzeczywistym.",
    details:
      "Podczas rozmowy na Discordzie lub Google Meet każdy może dopinać notatki, szkicować zależności i porządkować argumenty bez chaosu na czacie.",
    skillTag: "Facylitacja",
  },
  {
    id: "drzewko",
    title: "Ankieta i Drzewko Relacji",
    badge: "Panel lidera",
    duration: "5 min",
    players: "Po każdej grze",
    summary: "Krótka, bezpieczna ankieta po grze zamienia się w mapę relacji z podpowiedziami, co zrobić dalej.",
    details:
      "Lider widzi to, czego nie widać na callu: jak zmienia się zaufanie, czy pojawia się napięcie albo czy udział każdej osoby jest w pełni dobrowolny.",
    skillTag: "Przywództwo",
  },
];

export const FACILITATOR_CHECKLIST: readonly FacilitatorStep[] = [
  {
    id: "step-1",
    order: 1,
    title: "Otwarcie i bezpieczna przestrzeń",
    duration: "3 min",
    instruction: "Połączcie się na Discordzie lub Google Meet i otwórzcie pokój na teenbond.com.",
    script: "„Dziś nie ma złych odpowiedzi. Gramy, żeby zobaczyć, jak rozmawiamy i podejmujemy decyzje razem.”",
  },
  {
    id: "step-2",
    order: 2,
    title: "Indywidualna lista (w ciszy)",
    duration: "4 min",
    instruction: "Każda osoba samodzielnie szereguje 15 przedmiotów z gry Księżyc lub Ocean.",
    script: "„Przez 4 minuty nie podpowiadamy sobie — każdy układa własną listę, a potem porównamy perspektywy.”",
  },
  {
    id: "step-3",
    order: 3,
    title: "Wspólna lista na Teen Board",
    duration: "8 min",
    instruction: "Przenieście argumenty na notatki na tablicy i wynegocjujcie jedną wspólną kolejność.",
    script: "„Zanim zmienimy miejsce przedmiotu, powiedzmy krótko dlaczego. Zapytajmy też osoby, które jeszcze nie mówiły.”",
  },
  {
    id: "step-4",
    order: 4,
    title: "Wynik i krótka refleksja",
    duration: "3 min",
    instruction: "Porównajcie wynik wspólnej listy ze średnią indywidualnych list zespołu.",
    script: "„Czy razem poszło nam lepiej niż osobno? Który argument najbardziej pomógł nam skorygować kurs?”",
  },
  {
    id: "step-5",
    order: 5,
    title: "Ankieta do Drzewka Relacji",
    duration: "2 min",
    instruction: "Poproś każdą osobę o wypełnienie krótkiej ankiety po grze w TeenBond.",
    script: "„Ankieta zajmie minutę i pomoże nam dobrze zaplanować kolejną wspólną akcję.”",
  },
];

export const MICRO_CHALLENGES: readonly MicroChallenge[] = [
  {
    id: "ch-motywator-check",
    skillId: "leadership",
    title: "Porozmawiaj o TOP 1 motywatorze",
    duration: "10 min",
    xp: 60,
    difficulty: "Łatwe",
    actionStep:
      "Ułóż swoje Karty Motywatorów w zakładce Strefa TeenBond i wyślij jednej osobie z projektu wiadomość z Twoim TOP 1 oraz pytaniem: „Co Ciebie najbardziej napędza?”",
    reflectionPrompt: "Czy odpowiedź tej osoby zaskoczyła Cię? Jak inaczej możesz ją wspierać?",
    linkedProgram: "TeenBond",
  },
  {
    id: "ch-ai-factcheck",
    skillId: "aiLiteracy",
    title: "Test weryfikacji odpowiedzi AI",
    duration: "10 min",
    xp: 75,
    difficulty: "Średnie",
    actionStep:
      "Poproś dowolny model AI o 3 statystyki dotyczące młodzieży w Polsce, a następnie zweryfikuj każdą z nich w oryginalnym raporcie lub źródle pierwotnym.",
    reflectionPrompt: "Które dane były precyzyjne, a co wymagało poprawki lub doprecyzowania źródła?",
    linkedProgram: "Founder Starter",
  },
  {
    id: "ch-problem-interview",
    skillId: "innovation",
    title: "Jedna rozmowa odkrywcza",
    duration: "12 min",
    xp: 90,
    difficulty: "Wyzwanie",
    actionStep:
      "Zamiast wymyślać rozwiązanie, spytaj rówieśnika o ostatni raz, gdy napotkał uciążliwy problem w szkole lub projekcie. Zanotuj dokładne słowa rozmówcy.",
    reflectionPrompt: "Jaki detal pojawił się w rozmowie, którego wcześniej byś nie przewidział/a?",
    linkedProgram: "Kogito Ventures x Liderzy Jutra",
  },
  {
    id: "ch-60s-pitch",
    skillId: "communication",
    title: "Pitch projektu w 60 sekund",
    duration: "8 min",
    xp: 70,
    difficulty: "Średnie",
    actionStep:
      "Nagraj krótkie wideo lub głosówkę wyłącznie dla siebie: 1 zdanie o problemie, 1 zdanie o pomyśle i 1 zdanie o tym, co robisz w tym tygodniu.",
    reflectionPrompt: "Które jedno zdanie było najbardziej konkretne i dlaczego?",
    linkedProgram: "Pitchowanie Pomysłu na Startup",
  },
  {
    id: "ch-deep-focus",
    skillId: "wellness",
    title: "45 minut bez powiadomień",
    duration: "10 min",
    xp: 65,
    difficulty: "Łatwe",
    actionStep:
      "Zaplanuj na dziś jeden blok skupienia na najważniejszym zadaniu. Wyłącz powiadomienia i odłóż telefon do innego pokoju (lub włącz tryb samolotowy).",
    reflectionPrompt: "Ile razy poczułeś/aś odruch sięgnięcia po telefon i jak się czułeś/aś po bloku?",
    linkedProgram: "Digital Wellness Academy",
  },
  {
    id: "ch-teenbond-demo",
    skillId: "leadership",
    title: "Przetestuj demo TeenBond",
    duration: "10 min",
    xp: 80,
    difficulty: "Średnie",
    actionStep:
      "Wejdź na teenbond.com, uruchom tryb demo i zapisz jedno ćwiczenie, które chcesz zaproponować swojemu zespołowi projektowemu w tym miesiącu.",
    reflectionPrompt: "Kiedy w harmonogramie Twojego zespołu najlepiej zadziała 20-minutowa gra?",
    linkedProgram: "TeenBond",
  },
  {
    id: "ch-local-impact",
    skillId: "impact",
    title: "Mikro-akcja na 14 dni",
    duration: "12 min",
    xp: 85,
    difficulty: "Wyzwanie",
    actionStep:
      "Zapisz jedną małą zmianę dla swojej klasy, koła lub społeczności, którą da się sprawdzić w dwa tygodnie i zmierzyć jedną liczbą.",
    reflectionPrompt: "Kogo potrzebujesz zaprosić jako pierwszego sojusznika tej inicjatywy?",
    linkedProgram: "Pitchowanie Pomysłu na Startup",
  },
  {
    id: "ch-gratitude-feedback",
    skillId: "communication",
    title: "Konkretny feedback dla kogoś z grupy",
    duration: "5 min",
    xp: 50,
    difficulty: "Łatwe",
    actionStep:
      "Wyślij jednej osobie wiadomość według schematu: „Podobało mi się [konkretna akcja], bo dzięki temu [realny efekt dla zespołu]”.",
    reflectionPrompt: "Jak łatwo było nazwać konkretny efekt zamiast ogólnego „dobra robota”?",
    linkedProgram: "Pitchowanie Pomysłu na Startup",
  },
];

export const USER_LEVELS: readonly UserLevel[] = [
  {
    name: "Odkrywca",
    minXp: 0,
    maxXp: 149,
    badgeHint: "Zaczynasz budować swoje nawyki przyszłości.",
  },
  {
    name: "Twórca",
    minXp: 150,
    maxXp: 299,
    badgeHint: "Zamieniasz refleksję w pierwsze konkretne akcje.",
  },
  {
    name: "Innowator",
    minXp: 300,
    maxXp: 429,
    badgeHint: "Świadomie łączysz technologię, ludzi i eksperymenty.",
  },
  {
    name: "Ambasador",
    minXp: 430,
    maxXp: 524,
    badgeHint: "Wzmacniasz zespół i dzielisz się praktyką z innymi.",
  },
  {
    name: "Lider Jutra",
    minXp: 525,
    maxXp: 9999,
    badgeHint: "Wszystkie kluczowe wyzwania tygodnia domknięte z klasą!",
  },
];

export const DEFAULT_CHALLENGES_STATE: MicroChallengesState = {
  completedIds: [],
  reflections: {},
  streakDays: 0,
  lastCompletedDate: null,
};

export function getLevelInfo(xp: number): {
  current: UserLevel;
  next: UserLevel | null;
  progressPercent: number;
  xpToNext: number;
} {
  let currentIndex = 0;
  for (let i = 0; i < USER_LEVELS.length; i += 1) {
    if (xp >= USER_LEVELS[i].minXp) {
      currentIndex = i;
    }
  }
  const current = USER_LEVELS[currentIndex];
  const next = currentIndex < USER_LEVELS.length - 1 ? USER_LEVELS[currentIndex + 1] : null;

  if (!next) {
    return { current, next: null, progressPercent: 100, xpToNext: 0 };
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const earned = Math.max(0, xp - current.minXp);
  return {
    current,
    next,
    progressPercent: Math.min(100, Math.round((earned / span) * 100)),
    xpToNext: Math.max(0, next.minXp - xp),
  };
}

export function getSkillById(id: FutureSkillId): FutureSkill {
  const found = FUTURE_SKILLS.find((skill) => skill.id === id);
  return found ?? FUTURE_SKILLS[0];
}

export function getMotivatorById(id: MotivatorId): MotivatorCard {
  const found = MOTIVATORS.find((item) => item.id === id);
  return found ?? MOTIVATORS[0];
}

export function readSkillScores(): SkillScores {
  if (typeof window === "undefined") return { ...DEFAULT_SKILL_SCORES };
  try {
    const raw = window.localStorage.getItem(FUTURE_SKILLS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SKILL_SCORES };
    const parsed = JSON.parse(raw) as Partial<Record<FutureSkillId, unknown>>;
    const next: SkillScores = { ...DEFAULT_SKILL_SCORES };
    for (const skill of FUTURE_SKILLS) {
      const value = parsed[skill.id];
      if (typeof value === "number" && Number.isFinite(value)) {
        next[skill.id] = Math.min(5, Math.max(1, Math.round(value)));
      }
    }
    return next;
  } catch {
    return { ...DEFAULT_SKILL_SCORES };
  }
}

export function writeSkillScores(scores: SkillScores): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FUTURE_SKILLS_STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function readMotivatorOrder(): MotivatorId[] {
  if (typeof window === "undefined") return [...DEFAULT_MOTIVATOR_ORDER];
  try {
    const raw = window.localStorage.getItem(MOTIVATORS_STORAGE_KEY);
    if (!raw) return [...DEFAULT_MOTIVATOR_ORDER];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [...DEFAULT_MOTIVATOR_ORDER];
    const validIds = new Set<MotivatorId>(DEFAULT_MOTIVATOR_ORDER);
    const cleaned: MotivatorId[] = [];
    for (const item of parsed) {
      if (typeof item === "string" && validIds.has(item as MotivatorId)) {
        const typed = item as MotivatorId;
        if (!cleaned.includes(typed)) {
          cleaned.push(typed);
        }
      }
    }
    for (const fallback of DEFAULT_MOTIVATOR_ORDER) {
      if (!cleaned.includes(fallback)) {
        cleaned.push(fallback);
      }
    }
    return cleaned;
  } catch {
    return [...DEFAULT_MOTIVATOR_ORDER];
  }
}

export function writeMotivatorOrder(order: readonly MotivatorId[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MOTIVATORS_STORAGE_KEY, JSON.stringify(order));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function readChallengesState(): MicroChallengesState {
  if (typeof window === "undefined") return { ...DEFAULT_CHALLENGES_STATE };
  try {
    const raw = window.localStorage.getItem(CHALLENGES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CHALLENGES_STATE };
    const parsed = JSON.parse(raw) as Partial<MicroChallengesState>;
    const validIds = new Set(MICRO_CHALLENGES.map((item) => item.id));
    const completedIds = Array.isArray(parsed.completedIds)
      ? parsed.completedIds.filter(
          (item): item is string => typeof item === "string" && validIds.has(item),
        )
      : [];
    const reflections: Record<string, string> = {};
    if (parsed.reflections && typeof parsed.reflections === "object") {
      for (const [key, value] of Object.entries(parsed.reflections)) {
        if (validIds.has(key) && typeof value === "string") {
          reflections[key] = value.slice(0, 600);
        }
      }
    }
    const streakDays =
      typeof parsed.streakDays === "number" && Number.isFinite(parsed.streakDays)
        ? Math.max(0, Math.round(parsed.streakDays))
        : 0;
    const lastCompletedDate =
      typeof parsed.lastCompletedDate === "string" ? parsed.lastCompletedDate : null;

    return { completedIds, reflections, streakDays, lastCompletedDate };
  } catch {
    return { ...DEFAULT_CHALLENGES_STATE };
  }
}

export function writeChallengesState(state: MicroChallengesState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHALLENGES_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}
