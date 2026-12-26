export type CompetencyTag =
  | "Przywództwo"
  | "Startup & VC"
  | "AI & Technologia"
  | "Wystąpienia Publiczne"
  | "Dobrostan Cyfrowy"
  | "Projekty Społeczne";

export type AvailabilityStatus = "available" | "limited" | "waitlist";

export type SessionFormat = "1:1 online" | "1:1 + małe grupy" | "Hybrydowy (Warszawa / online)";

export type GoalCategory = "Liderstwo" | "Projekt / Startup" | "Komunikacja" | "Nawyki";

export interface MentoringMilestone {
  week: string;
  title: string;
  outcome: string;
}

export interface LinkedCourse {
  title: string;
  href: string;
  badge: string;
}

export interface MentoringProgram {
  id: string;
  slug: string;
  title: string;
  shortTagline: string;
  description: string;
  durationWeeks: number;
  durationLabel: string;
  cadence: string;
  level: string;
  ageRange: string;
  cohortStart: string;
  spotsLeft: number;
  totalSpots: number;
  primaryTag: CompetencyTag;
  tags: CompetencyTag[];
  accentColor: string;
  idealFor: string[];
  milestones: MentoringMilestone[];
  linkedCourses: LinkedCourse[];
  mentorIds: string[];
}

export interface MentorProfile {
  id: string;
  name: string;
  initials: string;
  role: string;
  organization: string;
  city: string;
  primaryCompetency: CompetencyTag;
  competencies: CompetencyTag[];
  bio: string;
  experienceHighlight: string;
  specialties: string[];
  sessionFormat: SessionFormat;
  sessionLength: string;
  availability: AvailabilityStatus;
  availabilityNote: string;
  completedSessions: number;
  rating: number;
  recommendedCourses: string[];
  starterQuestions: string[];
  avatarGradient: string;
  workingStyles: string[];
}

export interface MatcherOption {
  value: string;
  label: string;
  description: string;
  programWeights: Record<string, number>;
  mentorTags: CompetencyTag[];
  workingStyleKey?: string;
}

export interface MatcherQuestion {
  id: "goal" | "style" | "competency";
  stepLabel: string;
  question: string;
  helper: string;
  options: MatcherOption[];
}

export interface MatcherAnswers {
  goal?: string;
  style?: string;
  competency?: string;
}

export interface MatcherResult {
  program: MentoringProgram;
  matchPercentage: number;
  mentors: MentorProfile[];
  rationale: string;
  starterAction: string;
}

export interface SmartGoal {
  id: string;
  title: string;
  metric: string;
  dueDate: string;
  category: GoalCategory;
  completed: boolean;
}

export interface PrepChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface SessionNote {
  id: string;
  date: string;
  mentorName: string;
  topic: string;
  summary: string;
  nextSteps: string;
}

export interface ProgramApplication {
  programId: string;
  submittedAt: string;
  cohort: string;
  weeklyHours: string;
  motivation: string;
}

export interface SessionRequest {
  id: string;
  mentorId: string;
  mentorName: string;
  topic: string;
  preferredSlot: string;
  createdAt: string;
}

export interface MentoringWorkspaceState {
  enrolledProgramIds: string[];
  bookmarkedMentorIds: string[];
  applications: ProgramApplication[];
  sessionRequests: SessionRequest[];
  goals: SmartGoal[];
  prepChecklist: PrepChecklistItem[];
  sessionNotes: SessionNote[];
  lastMatcherResult?: {
    programId: string;
    mentorIds: string[];
    matchPercentage: number;
    savedAt: string;
  };
}

export const MENTORING_STORAGE_KEY = "lj_mentoring_workspace_v1";

export const ALL_COMPETENCY_TAGS: CompetencyTag[] = [
  "Przywództwo",
  "Startup & VC",
  "AI & Technologia",
  "Wystąpienia Publiczne",
  "Dobrostan Cyfrowy",
  "Projekty Społeczne",
];

export const AVAILABILITY_META: Record<
  AvailabilityStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  available: {
    label: "Dostępny/a teraz",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
  limited: {
    label: "Ostatnie miejsca",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  waitlist: {
    label: "Lista rezerwowa",
    badgeClass: "border-neutral-200 bg-neutral-100 text-neutral-700",
    dotClass: "bg-neutral-400",
  },
};

export const MENTORING_PROGRAMS: MentoringProgram[] = [
  {
    id: "mentoring-liderski-1na1",
    slug: "mentoring-liderski-1na1",
    title: "Mentoring Liderski 1:1",
    shortTagline: "Od pierwszej inicjatywy szkolnej do prowadzenia realnego zespołu społecznego.",
    description:
      "Intensywna 8-tygodniowa ścieżka dla młodych liderów i koordynatorów projektów. Nauczysz się podejmować decyzje, delegować zadania bez mikrozarządzania, rozwiązywać konflikty w zespole i przeprowadzić własny projekt społeczny od pomysłu do podsumowania.",
    durationWeeks: 8,
    durationLabel: "8 tygodni",
    cadence: "1 sesja 1:1 co tydzień (45 min) + check-in",
    level: "Dla każdego (16–22 lata)",
    ageRange: "16–22 lata",
    cohortStart: "Najbliższa edycja: start w poniedziałek",
    spotsLeft: 6,
    totalSpots: 20,
    primaryTag: "Przywództwo",
    tags: ["Przywództwo", "Projekty Społeczne"],
    accentColor: "#6C5CFF",
    idealFor: [
      "Prowadzisz koło, samorząd lub projekt w ramach Zwolnionych z Teorii.",
      "Chcesz nauczyć się dawać konstruktywny feedback rówieśnikom.",
      "Szukasz struktury, by nie wypalić się przed finałem inicjatywy.",
    ],
    milestones: [
      {
        week: "Tydzień 1–2",
        title: "Styl przywództwa i diagnoza celu",
        outcome: "Osobisty manifest lidera oraz mapa interesariuszy projektu.",
      },
      {
        week: "Tydzień 3–4",
        title: "Budowanie zespołu i komunikacja",
        outcome: "Rytuały zespołowe, kontrakt pracy i podział odpowiedzialności.",
      },
      {
        week: "Tydzień 5–6",
        title: "Zarządzanie projektem i przeszkodami",
        outcome: "Harmonogram sprintów, budżet partnerski i plan kryzysowy.",
      },
      {
        week: "Tydzień 7–8",
        title: "Mierzenie wpływu i retrospektywa",
        outcome: "Raport efektów społecznych i plan rozwoju na kolejne 6 miesięcy.",
      },
    ],
    linkedCourses: [
      { title: "Wystąpienia Publiczne w Stylu TED", href: "/courses", badge: "Kurs bazowy" },
      { title: "Strefa Zespołowa TeenBond", href: "/future-skills", badge: "Praktyka" },
    ],
    mentorIds: ["mentor-katarzyna-nowak", "mentor-jakub-zielinski"],
  },
  {
    id: "akademia-mlodego-foundera",
    slug: "akademia-mlodego-foundera",
    title: "Akademia Młodego Foundera",
    shortTagline: "Zbuduj pierwsze MVP, porozmawiaj z klientami i przygotuj pitch deck jak startup.",
    description:
      "6-tygodniowy mentoring praktyczny dla osób, które chcą uruchomić własny produkt, aplikację lub usługę społeczną. Bezpośrednio rozszerza wiedzę z kursów Founder Starter i Kogito Ventures x Liderzy Jutra — z naciskiem na walidację rynku, AI i rozmowy z pierwszymi użytkownikami.",
    durationWeeks: 6,
    durationLabel: "6 tygodni",
    cadence: "1 sesja 1:1 / tydzień + pitch review",
    level: "Ścieżka projektowa",
    ageRange: "16–22 lata",
    cohortStart: "Nabór ciągły — start co 2 tygodnie",
    spotsLeft: 4,
    totalSpots: 15,
    primaryTag: "Startup & VC",
    tags: ["Startup & VC", "AI & Technologia"],
    accentColor: "#3C22A9",
    idealFor: [
      "Masz pomysł na produkt cyfrowy lub inicjatywę biznesową.",
      "Przerabiasz Founder Starter lub ścieżkę Kogito Ventures.",
      "Chcesz przetestować pomysł bez wydawania tysięcy złotych.",
    ],
    milestones: [
      {
        week: "Tydzień 1",
        title: "Problem i rozmowy z użytkownikami",
        outcome: "Scenariusz wywiadu problemowego i 5 przeprowadzonych rozmów.",
      },
      {
        week: "Tydzień 2–3",
        title: "Prototyp i MVP z narzędziami AI",
        outcome: "Pierwsza klikalna makieta lub landing page z listą zapisów.",
      },
      {
        week: "Tydzień 4–5",
        title: "Model wartości i pierwsi testerzy",
        outcome: "Metryki zaangażowania, feedback użytkowników i iteracja produktu.",
      },
      {
        week: "Tydzień 6",
        title: "Pitch deck i Demo Day 1:1",
        outcome: "10-slajdowy pitch deck i nagranie 3-minutowego wystąpienia.",
      },
    ],
    linkedCourses: [
      { title: "Founder Starter", href: "/courses", badge: "Zalecany" },
      { title: "Kogito Ventures x Liderzy Jutra", href: "/courses", badge: "Partner VC" },
    ],
    mentorIds: ["mentor-michal-kowalczyk", "mentor-aleksandra-lewandowska"],
  },
  {
    id: "wystapienia-i-marka-osobista",
    slug: "wystapienia-i-marka-osobista",
    title: "Ścieżka Wystąpień Publicznych & Marki Osobistej",
    shortTagline: "Storytelling, pewny głos na scenie i autentyczne treści, które przyciągają partnerów.",
    description:
      "4-tygodniowy sprint mentoringowy skoncentrowany na komunikacji, pitchingu i budowaniu wiarygodnej obecności w sieci. Stworzysz swój signature pitch, nauczysz się nagrywać merytoryczne rolki bez stresu i przećwiczysz prezentację przed realnym feedbackiem.",
    durationWeeks: 4,
    durationLabel: "4 tygodnie",
    cadence: "1 warsztat 1:1 / tydzień + analiza wideo",
    level: "Praktyczny sprint",
    ageRange: "16–22 lata",
    cohortStart: "Nowa grupa rusza za 5 dni",
    spotsLeft: 7,
    totalSpots: 18,
    primaryTag: "Wystąpienia Publiczne",
    tags: ["Wystąpienia Publiczne", "Przywództwo"],
    accentColor: "#E86FA3",
    idealFor: [
      "Przygotowujesz się do wystąpienia szkolnego, konkursu lub gali.",
      "Chcesz rozwinąć profil na LinkedInie, Instagramie lub TikToku.",
      "Chcesz mówić pewniej podczas spotkań z partnerami i mentorami.",
    ],
    milestones: [
      {
        week: "Tydzień 1",
        title: "Fundament marki osobistej i narracja",
        outcome: "Bio w 3 formatach oraz mapa 3 filarów komunikacji.",
      },
      {
        week: "Tydzień 2",
        title: "Storytelling i struktura wystąpienia",
        outcome: "Scenariusz 3-minutowego pitchu lub prezentacji tematycznej.",
      },
      {
        week: "Tydzień 3",
        title: "Rolki, głos i praca z kamerą",
        outcome: "2 nagrane materiały wideo wraz z indywidualnym feedbackiem.",
      },
      {
        week: "Tydzień 4",
        title: "Próba generalna i Q&A pod presją",
        outcome: "Gotowa prezentacja oraz checklista anty-tremowa na dzień wystąpienia.",
      },
    ],
    linkedCourses: [
      { title: "Pitchowanie Pomysłu na Startup", href: "/courses", badge: "Powiązany" },
    ],
    mentorIds: ["mentor-marta-wisniewska", "mentor-katarzyna-nowak"],
  },
  {
    id: "cyfrowy-dobrostan-i-praca-gleboka",
    slug: "cyfrowy-dobrostan-i-praca-gleboka",
    title: "Cyfrowy Dobrostan & Praca Głęboka",
    shortTagline: "Odzyskaj koncentrację, zbuduj zdrowe nawyki ekranowe i działaj bez przeciążenia.",
    description:
      "4-tygodniowa ścieżka łącząca psychologię nawyków, higienę cyfrową i techniki głębokiej pracy. Zaprojektujesz swój osobisty system nauki i odpoczynku, ograniczysz rozpraszacze oraz wzmocnisz odporność psychiczną przed maturą, studiami lub ważnym projektem.",
    durationWeeks: 4,
    durationLabel: "4 tygodnie",
    cadence: "1 spokojna sesja 1:1 / tydzień (40 min)",
    level: "Dla każdego",
    ageRange: "16–22 lata",
    cohortStart: "Elastyczny start indywidualny",
    spotsLeft: 9,
    totalSpots: 24,
    primaryTag: "Dobrostan Cyfrowy",
    tags: ["Dobrostan Cyfrowy", "Projekty Społeczne"],
    accentColor: "#8B5CF6",
    idealFor: [
      "Czujesz, że scrollowanie zabiera Ci energię na własne projekty.",
      "Łączysz szkołę lub studia z dodatkowymi inicjatywami i brakuje Ci balansu.",
      "Chcesz wdrożyć nawyki z Digital Wellness Academy w praktyce.",
    ],
    milestones: [
      {
        week: "Tydzień 1",
        title: "Audyt uwagi i cyfrowego przeciążenia",
        outcome: "Mapa rozpraszaczy oraz 3 proste reguły higieny ekranowej.",
      },
      {
        week: "Tydzień 2",
        title: "Projektowanie bloków pracy głębokiej",
        outcome: "Tygodniowy plan nauki oparty na rytmie Twojej energii.",
      },
      {
        week: "Tydzień 3",
        title: "Granice online i odporność psychiczna",
        outcome: "Osobisty protokół regeneracji i zarządzania presją FOMO.",
      },
      {
        week: "Tydzień 4",
        title: "Utrwalenie nawyków na cały semestr",
        outcome: "Karta nawyków 30-dniowych z jasnym systemem przeglądów.",
      },
    ],
    linkedCourses: [
      {
        title: "Digital Wellness Academy",
        href: "/courses",
        badge: "Zatrzymaj się. Zauważ. Wybierz.",
      },
    ],
    mentorIds: ["mentor-tomasz-kaminski", "mentor-jakub-zielinski"],
  },
];

export const MENTOR_PROFILES: MentorProfile[] = [
  {
    id: "mentor-katarzyna-nowak",
    name: "Katarzyna Nowak",
    initials: "KN",
    role: "Head of Leadership & Community",
    organization: "Fundacja Młodzi Liderzy",
    city: "Warszawa",
    primaryCompetency: "Przywództwo",
    competencies: ["Przywództwo", "Projekty Społeczne", "Wystąpienia Publiczne"],
    bio: "Od 9 lat wspiera zespoły młodzieżowe i koordynatorów inicjatyw edukacyjnych w Polsce. Pomogła ponad 120 licealistom i studentom przejść od pomysłu na kartce do projektów z partnerami biznesowymi.",
    experienceHighlight: "120+ wypromowanych młodych liderów projektów ogólnopolskich",
    specialties: ["Budowanie zespołu", "Feedback rówieśniczy", "Partnerstwa", "Anty-wypalenie"],
    sessionFormat: "1:1 + małe grupy",
    sessionLength: "45 min",
    availability: "available",
    availabilityNote: "Wolne terminy we wtorki i czwartki po 17:00",
    completedSessions: 148,
    rating: 4.9,
    recommendedCourses: ["Budowanie Modeli Biznesowych", "Strefa Zespołowa TeenBond"],
    starterQuestions: [
      "Jaki projekt lub zespół obecnie prowadzisz albo chcesz uruchomić?",
      "Co sprawia Ci dziś największą trudność w delegowaniu zadań?",
      "Po czym poznasz za 8 tygodni, że ten mentoring był dla Ciebie przełomem?",
    ],
    avatarGradient: "linear-gradient(135deg, #2e1c2e 0%, #6c5cff 100%)",
    workingStyles: ["structured", "supportive"],
  },
  {
    id: "mentor-michal-kowalczyk",
    name: "Michał Kowalczyk",
    initials: "MK",
    role: "Principal & Mentor Startupowy",
    organization: "Kogito Ventures / Founder Lab",
    city: "Kraków",
    primaryCompetency: "Startup & VC",
    competencies: ["Startup & VC", "AI & Technologia", "Wystąpienia Publiczne"],
    bio: "Były founder SaaS-u edukacyjnego, dziś pracuje z młodymi zespołami nad walidacją pomysłów, pierwszymi rozmowami z klientami i przygotowaniem do rund pre-seed.",
    experienceHighlight: "2 udane exity i 40+ ocenionych pitch decków młodzieżowych",
    specialties: ["Walidacja MVP", "Pitch deck", "Unit economics", "Rozmowy z klientami"],
    sessionFormat: "1:1 online",
    sessionLength: "45 min",
    availability: "limited",
    availabilityNote: "2 ostatnie miejsca w tym miesiącu (środy wieczorem)",
    completedSessions: 112,
    rating: 4.9,
    recommendedCourses: ["Founder Starter", "Kogito Ventures x Liderzy Jutra"],
    starterQuestions: [
      "Jaki realny problem użytkowników rozwiązuje Twój pomysł?",
      "Ile osób z grupy docelowej już z Tobą rozmawiało?",
      "Jakie MVP jesteś w stanie zbudować w najbliższe 14 dni?",
    ],
    avatarGradient: "linear-gradient(135deg, #3c22a9 0%, #6c5cff 100%)",
    workingStyles: ["challenge", "structured"],
  },
  {
    id: "mentor-aleksandra-lewandowska",
    name: "Aleksandra Lewandowska",
    initials: "AL",
    role: "AI Product Engineer",
    organization: "NoraLabs AI",
    city: "Wrocław",
    primaryCompetency: "AI & Technologia",
    competencies: ["AI & Technologia", "Startup & VC"],
    bio: "Buduje praktyczne narzędzia oparte na LLM-ach i uczy młodych twórców, jak mądrze łączyć myślenie produktowe z automatyzacją AI — bez zbędnego żargonu i z naciskiem na etykę technologii.",
    experienceHighlight: "Mentorka hackathonów AI dla licealistów i studentów (2022–2026)",
    specialties: ["Prototypowanie z AI", "AI Literacy", "No-code / low-code", "Portfolio tech"],
    sessionFormat: "1:1 online",
    sessionLength: "45 min",
    availability: "available",
    availabilityNote: "Dostępna w poniedziałki i piątki po 16:30",
    completedSessions: 86,
    rating: 5.0,
    recommendedCourses: ["Founder Starter", "Kompetencje Przyszłości"],
    starterQuestions: [
      "Który element Twojego projektu mógłby przyspieszyć prototyp z AI?",
      "Czy chcesz nauczyć się kodować, czy szybciej testować w no-code?",
      "Jak chcesz weryfikować jakość odpowiedzi generowanych przez AI?",
    ],
    avatarGradient: "linear-gradient(135deg, #3a2046 0%, #8b5cf6 100%)",
    workingStyles: ["sprint", "challenge"],
  },
  {
    id: "mentor-marta-wisniewska",
    name: "Marta Wiśniewska",
    initials: "MW",
    role: "Trenerka Wystąpień & Storytellerka",
    organization: "Głos Przyszłości Studio",
    city: "Gdańsk",
    primaryCompetency: "Wystąpienia Publiczne",
    competencies: ["Wystąpienia Publiczne", "Przywództwo"],
    bio: "Przygotowuje mówców TEDx, ambasadorów marek edukacyjnych i młodych przedsiębiorców do wystąpień na żywo oraz nagrań w social mediach. Stawia na autentyczność zamiast sztucznej perfekcji.",
    experienceHighlight: "Przygotowała 25+ mówców na sceny konferencji młodzieżowych",
    specialties: ["Storytelling", "Pitch 3-minutowy", "Rolki edukacyjne", "Praca z tremą"],
    sessionFormat: "Hybrydowy (Warszawa / online)",
    sessionLength: "40 min",
    availability: "available",
    availabilityNote: "Wolne sloty w środy i soboty rano",
    completedSessions: 134,
    rating: 4.9,
    recommendedCourses: ["Wystąpienia Publiczne w Stylu TED"],
    starterQuestions: [
      "Do jakiej konkretnej publiczności chcesz przemawiać lub pisać?",
      "Co najbardziej blokuje Cię tuż przed włączeniem kamery lub wejściem na scenę?",
      "Jaką jedną historią z własnego doświadczenia chcesz zainspirować słuchaczy?",
    ],
    avatarGradient: "linear-gradient(135deg, #6c5cff 0%, #ffa6cc 100%)",
    workingStyles: ["sprint", "supportive"],
  },
  {
    id: "mentor-tomasz-kaminski",
    name: "Tomasz Kamiński",
    initials: "TK",
    role: "Psycholog Edukacyjny & Trener Uwagi",
    organization: "Digital Wellness Academy",
    city: "Poznań",
    primaryCompetency: "Dobrostan Cyfrowy",
    competencies: ["Dobrostan Cyfrowy", "Przywództwo"],
    bio: "Współtwórca warsztatów z higieny cyfrowej dla młodzieży. Pomaga ambitnym osobom utrzymać wysokie zaangażowanie w naukę i projekty bez rezygnowania ze snu, relacji i spokoju głowy.",
    experienceHighlight: "Ponad 60 warsztatów dobrostanu w liceach i na uczelniach",
    specialties: ["Praca głęboka", "Detoks cyfrowy", "Nawyki i planowanie", "Radzenie sobie ze stresem"],
    sessionFormat: "1:1 online",
    sessionLength: "40 min",
    availability: "available",
    availabilityNote: "Dostępny od poniedziałku do czwartku (16:00–19:30)",
    completedSessions: 97,
    rating: 5.0,
    recommendedCourses: ["Digital Wellness Academy"],
    starterQuestions: [
      "W jakich momentach dnia najczęściej tracisz fokus przez telefon lub powiadomienia?",
      "Jak wygląda obecnie Twój idealny vs. realny rytm tygodnia?",
      "Jaki mały nawyk przyniesie Ci największą ulgę już po 7 dniach?",
    ],
    avatarGradient: "linear-gradient(135deg, #2e1c2e 0%, #8b5cf6 100%)",
    workingStyles: ["supportive", "structured"],
  },
  {
    id: "mentor-jakub-zielinski",
    name: "Jakub Zieliński",
    initials: "JZ",
    role: "Koordynator Inicjatyw Obywatelskich",
    organization: "Sieć Projektów Lokalnych",
    city: "Łódź",
    primaryCompetency: "Projekty Społeczne",
    competencies: ["Projekty Społeczne", "Przywództwo", "Dobrostan Cyfrowy"],
    bio: "Weteran olimpiad projektowych i absolwent programów stypendialnych. Wspiera zespoły w zdobywaniu grantów lokalnych, budowaniu partnerstw ze szkołami oraz przekładaniu pasji na mierzalny wpływ.",
    experienceHighlight: "Współtworzył 18 projektów społecznych z łącznym budżetem 240 tys. zł",
    specialties: ["Granty i budżety", "Harmonogramowanie", "Ewaluacja wpływu", "Praca z lokalną społecznością"],
    sessionFormat: "1:1 + małe grupy",
    sessionLength: "45 min",
    availability: "limited",
    availabilityNote: "1 ostatnie miejsce na nową rundę (piątki po 17:00)",
    completedSessions: 79,
    rating: 4.8,
    recommendedCourses: ["Budowanie Modeli Biznesowych", "Strefa Zespołowa TeenBond"],
    starterQuestions: [
      "Jaką konkretną zmianę w swojej szkole lub mieście chcesz wywołać?",
      "Jakie zasoby (ludzie, miejsce, partnerzy) masz już w swoim zasięgu?",
      "Jaki dokument lub krok odblokuje Ci kolejny etap w tym miesiącu?",
    ],
    avatarGradient: "linear-gradient(135deg, #3a2046 0%, #3c22a9 100%)",
    workingStyles: ["structured", "sprint"],
  },
];

export const MATCHER_QUESTIONS: MatcherQuestion[] = [
  {
    id: "goal",
    stepLabel: "Krok 1 z 3 • Główny cel",
    question: "Co chcesz osiągnąć w najbliższych 4–8 tygodniach?",
    helper: "Wybierz priorytet, który dziś daje Ci największą motywację.",
    options: [
      {
        value: "lead-team",
        label: "Poprowadzić zespół lub projekt społeczny",
        description: "Delegowanie, komunikacja, harmonogram i realny wpływ w szkole lub mieście.",
        programWeights: {
          "mentoring-liderski-1na1": 5,
          "wystapienia-i-marka-osobista": 1,
          "cyfrowy-dobrostan-i-praca-gleboka": 1,
        },
        mentorTags: ["Przywództwo", "Projekty Społeczne"],
      },
      {
        value: "launch-startup",
        label: "Zwalidować pomysł i zbudować MVP / startup",
        description: "Rozmowy z użytkownikami, prototyp z AI, model działania i pitch deck.",
        programWeights: {
          "akademia-mlodego-foundera": 5,
          "wystapienia-i-marka-osobista": 2,
          "mentoring-liderski-1na1": 1,
        },
        mentorTags: ["Startup & VC", "AI & Technologia"],
      },
      {
        value: "speak-publicly",
        label: "Mówić pewniej i zbudować markę osobistą",
        description: "Storytelling na scenie, pitch 3-minutowy oraz autentyczne rolki i posty.",
        programWeights: {
          "wystapienia-i-marka-osobista": 5,
          "mentoring-liderski-1na1": 2,
          "akademia-mlodego-foundera": 1,
        },
        mentorTags: ["Wystąpienia Publiczne", "Przywództwo"],
      },
      {
        value: "focus-balance",
        label: "Odzyskać koncentrację i zadbać o dobrostan",
        description: "Zdrowe nawyki ekranowe, praca głęboka i spokój mimo wielu obowiązków.",
        programWeights: {
          "cyfrowy-dobrostan-i-praca-gleboka": 5,
          "mentoring-liderski-1na1": 1,
        },
        mentorTags: ["Dobrostan Cyfrowy", "Przywództwo"],
      },
    ],
  },
  {
    id: "style",
    stepLabel: "Krok 2 z 3 • Styl współpracy",
    question: "Jaki styl mentoringu działa na Ciebie najlepiej?",
    helper: "Dopasujemy mentora, z którym złapiesz dobry rytm od pierwszej rozmowy.",
    options: [
      {
        value: "structured",
        label: "Uporządkowany plan i konkretne checklisty",
        description: "Jasne kroki tydzień po tygodniu, podsumowania i mierzenie postępu.",
        programWeights: {
          "mentoring-liderski-1na1": 3,
          "cyfrowy-dobrostan-i-praca-gleboka": 2,
          "akademia-mlodego-foundera": 2,
        },
        mentorTags: ["Przywództwo", "Projekty Społeczne"],
        workingStyleKey: "structured",
      },
      {
        value: "challenge",
        label: "Konstruktywny sparing i pytania jak z VC",
        description: "Szybka weryfikacja założeń, testy w terenie i bezowijania feedback.",
        programWeights: {
          "akademia-mlodego-foundera": 3,
          "wystapienia-i-marka-osobista": 1,
        },
        mentorTags: ["Startup & VC", "AI & Technologia"],
        workingStyleKey: "challenge",
      },
      {
        value: "supportive",
        label: "Wspierająca rozmowa i budowanie pewności siebie",
        description: "Bezpieczna przestrzeń na pytania, redukcja stresu i mądre tempo.",
        programWeights: {
          "cyfrowy-dobrostan-i-praca-gleboka": 3,
          "wystapienia-i-marka-osobista": 2,
          "mentoring-liderski-1na1": 2,
        },
        mentorTags: ["Dobrostan Cyfrowy", "Wystąpienia Publiczne"],
        workingStyleKey: "supportive",
      },
      {
        value: "sprint",
        label: "Krótkie sprinty praktyczne i praca na prototypach",
        description: "Mało teorii, od razu robimy makiety, nagrania, posty lub testy.",
        programWeights: {
          "wystapienia-i-marka-osobista": 3,
          "akademia-mlodego-foundera": 2,
        },
        mentorTags: ["AI & Technologia", "Wystąpienia Publiczne"],
        workingStyleKey: "sprint",
      },
    ],
  },
  {
    id: "competency",
    stepLabel: "Krok 3 z 3 • Kompetencja przyszłości",
    question: "Który obszar chcesz wzmocnić najmocniej?",
    helper: "Na tej podstawie wskażemy Twoją pierwszą parę mentorów.",
    options: [
      {
        value: "Przywództwo",
        label: "Przywództwo i praca zespołowa",
        description: "Prowadzenie ludzi, kultura zaufania i podejmowanie decyzji.",
        programWeights: { "mentoring-liderski-1na1": 4 },
        mentorTags: ["Przywództwo"],
      },
      {
        value: "Startup & VC",
        label: "Przedsiębiorczość i startupy",
        description: "Walidacja pomysłu, model biznesowy, pitch i pierwsze wdrożenie.",
        programWeights: { "akademia-mlodego-foundera": 4 },
        mentorTags: ["Startup & VC"],
      },
      {
        value: "AI & Technologia",
        label: "AI Literacy i narzędzia przyszłości",
        description: "Tworzenie mądrych prototypów oraz świadoma praca z AI.",
        programWeights: { "akademia-mlodego-foundera": 3, "mentoring-liderski-1na1": 1 },
        mentorTags: ["AI & Technologia"],
      },
      {
        value: "Wystąpienia Publiczne",
        label: "Komunikacja, pitching i marka osobista",
        description: "Pewne wystąpienia, storytelling i wyrazista obecność w sieci.",
        programWeights: { "wystapienia-i-marka-osobista": 4 },
        mentorTags: ["Wystąpienia Publiczne"],
      },
      {
        value: "Dobrostan Cyfrowy",
        label: "Dobrostan cyfrowy i odporność",
        description: "Głęboki fokus, zdrowe granice technologiczne i równowaga.",
        programWeights: { "cyfrowy-dobrostan-i-praca-gleboka": 4 },
        mentorTags: ["Dobrostan Cyfrowy"],
      },
      {
        value: "Projekty Społeczne",
        label: "Sprawczość i projekty społeczne",
        description: "Granty, partnerstwa lokalne i mierzalna zmiana wokół Ciebie.",
        programWeights: { "mentoring-liderski-1na1": 3, "cyfrowy-dobrostan-i-praca-gleboka": 1 },
        mentorTags: ["Projekty Społeczne"],
      },
    ],
  },
];

const STARTER_ACTIONS: Record<string, string> = {
  "mentoring-liderski-1na1":
    "Wypisz 3 najważniejsze decyzje, które czekają Twój zespół w najbliższych 30 dniach i dodaj je do notatek przed pierwszą sesją.",
  "akademia-mlodego-foundera":
    "Zapisz hipotezę problemu w jednym zdaniu i zaplanuj 3 krótkie rozmowy z potencjalnymi użytkownikami w tym tygodniu.",
  "wystapienia-i-marka-osobista":
    "Nagraj telefonem 60-sekundowe wprowadzenie o tym, czym się zajmujesz, i przygotuj je do wspólnej analizy z mentorem.",
  "cyfrowy-dobrostan-i-praca-gleboka":
    "Przez 3 dni zanotuj 2 momenty, w których najczęściej przerywasz naukę przez telefon, i przetestuj jeden 45-minutowy blok głębokiej pracy.",
};

export function computeMentorMatch(answers: MatcherAnswers): MatcherResult {
  const programScores: Record<string, number> = {};
  const mentorScores: Record<string, number> = {};

  for (const program of MENTORING_PROGRAMS) {
    programScores[program.id] = 0;
  }
  for (const mentor of MENTOR_PROFILES) {
    mentorScores[mentor.id] = mentor.availability === "available" ? 1 : 0;
  }

  const chosenOptions: MatcherOption[] = [];

  for (const q of MATCHER_QUESTIONS) {
    const selectedValue = answers[q.id];
    const option = q.options.find((opt) => opt.value === selectedValue);
    if (!option) continue;
    chosenOptions.push(option);

    for (const [programId, weight] of Object.entries(option.programWeights)) {
      programScores[programId] = (programScores[programId] ?? 0) + weight;
    }

    for (const mentor of MENTOR_PROFILES) {
      if (option.mentorTags.includes(mentor.primaryCompetency)) {
        mentorScores[mentor.id] = (mentorScores[mentor.id] ?? 0) + 4;
      } else if (option.mentorTags.some((tag) => mentor.competencies.includes(tag))) {
        mentorScores[mentor.id] = (mentorScores[mentor.id] ?? 0) + 2;
      }

      if (option.workingStyleKey && mentor.workingStyles.includes(option.workingStyleKey)) {
        mentorScores[mentor.id] = (mentorScores[mentor.id] ?? 0) + 3;
      }
    }
  }

  const rankedPrograms = [...MENTORING_PROGRAMS].sort(
    (a, b) => (programScores[b.id] ?? 0) - (programScores[a.id] ?? 0),
  );
  const topProgram = rankedPrograms[0];
  const topScore = programScores[topProgram.id] ?? 0;

  // Mild bonus for mentors assigned to the winning program
  for (const mentorId of topProgram.mentorIds) {
    mentorScores[mentorId] = (mentorScores[mentorId] ?? 0) + 2;
  }

  const rankedMentors = [...MENTOR_PROFILES].sort(
    (a, b) => (mentorScores[b.id] ?? 0) - (mentorScores[a.id] ?? 0),
  );

  // Max practical program score is 5 + 3 + 4 = 12
  const normalizedMatch = Math.min(98, Math.max(76, Math.round(72 + (topScore / 12) * 26)));

  const goalLabel = chosenOptions[0]?.label.toLowerCase() ?? "rozwój liderski";
  const compLabel = chosenOptions[2]?.value ?? topProgram.primaryTag;

  return {
    program: topProgram,
    matchPercentage: normalizedMatch,
    mentors: rankedMentors.slice(0, 2),
    rationale: `Ten program najlepiej łączy Twój cel („${goalLabel}”) z rozwojem kompetencji ${compLabel} i daje najszybszy efekt w praktyce.`,
    starterAction:
      STARTER_ACTIONS[topProgram.id] ??
      "Dodaj pierwszy cel SMART do swojego dziennika i wyślij krótki plan przed sesją.",
  };
}

export const DEFAULT_PREP_CHECKLIST: PrepChecklistItem[] = [
  {
    id: "prep-1",
    label: "Zapisałem/am 1 główny temat i pytanie, z którym przychodzę na sesję",
    checked: true,
  },
  {
    id: "prep-2",
    label: "Przygotowałem/am krótkie podsumowanie postępów z ostatniego tygodnia",
    checked: false,
  },
  {
    id: "prep-3",
    label: "Mam gotowy link do dokumentu / prezentacji / prototypu do omówienia",
    checked: false,
  },
  {
    id: "prep-4",
    label: "Sprawdziłem/am notatki z poprzedniego spotkania i otwarte zadania",
    checked: false,
  },
];

export const DEFAULT_WORKSPACE_STATE: MentoringWorkspaceState = {
  enrolledProgramIds: [],
  bookmarkedMentorIds: ["mentor-katarzyna-nowak"],
  applications: [],
  sessionRequests: [],
  goals: [
    {
      id: "goal-1",
      title: "Zdefiniować 1 konkretny cel projektu na najbliższe 30 dni",
      metric: "Dokument 1-pager gotowy przed pierwszą sesją",
      dueDate: "Za 7 dni",
      category: "Liderstwo",
      completed: true,
    },
    {
      id: "goal-2",
      title: "Przeprowadzić 3 krótkie rozmowy walidacyjne z odbiorcami pomysłu",
      metric: "Min. 3 notatki z cytatami i wnioskami",
      dueDate: "Za 14 dni",
      category: "Projekt / Startup",
      completed: false,
    },
    {
      id: "goal-3",
      title: "Nagrać próbny 90-sekundowy pitch i zebrać feedback mentora",
      metric: "1 nagranie + lista 3 poprawek",
      dueDate: "Za 21 dni",
      category: "Komunikacja",
      completed: false,
    },
  ],
  prepChecklist: DEFAULT_PREP_CHECKLIST,
  sessionNotes: [
    {
      id: "note-sample-1",
      date: "Przykład notatki",
      mentorName: "Katarzyna Nowak",
      topic: "Plan startowy i podział priorytetów w zespole",
      summary:
        "Ustaliliśmy, że zamiast 5 równoległych zadań skupiamy się na jednym mierzalnym kamieniu milowym przed końcem miesiąca. Wypróbuję cotygodniowy 15-minutowy check-in.",
      nextSteps: "Wysłać mentorce krótki harmonogram do czwartku; przygotować listę pytań na kolejną sesję.",
    },
  ],
};

export function loadMentoringWorkspace(): MentoringWorkspaceState {
  if (typeof window === "undefined") {
    return DEFAULT_WORKSPACE_STATE;
  }

  try {
    const raw = window.localStorage.getItem(MENTORING_STORAGE_KEY);
    if (!raw) return DEFAULT_WORKSPACE_STATE;

    const parsed = JSON.parse(raw) as Partial<MentoringWorkspaceState>;
    return {
      enrolledProgramIds: Array.isArray(parsed.enrolledProgramIds)
        ? parsed.enrolledProgramIds
        : DEFAULT_WORKSPACE_STATE.enrolledProgramIds,
      bookmarkedMentorIds: Array.isArray(parsed.bookmarkedMentorIds)
        ? parsed.bookmarkedMentorIds
        : DEFAULT_WORKSPACE_STATE.bookmarkedMentorIds,
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      sessionRequests: Array.isArray(parsed.sessionRequests) ? parsed.sessionRequests : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : DEFAULT_WORKSPACE_STATE.goals,
      prepChecklist: Array.isArray(parsed.prepChecklist)
        ? parsed.prepChecklist
        : DEFAULT_WORKSPACE_STATE.prepChecklist,
      sessionNotes: Array.isArray(parsed.sessionNotes)
        ? parsed.sessionNotes
        : DEFAULT_WORKSPACE_STATE.sessionNotes,
      lastMatcherResult: parsed.lastMatcherResult,
    };
  } catch {
    return DEFAULT_WORKSPACE_STATE;
  }
}

export function saveMentoringWorkspace(state: MentoringWorkspaceState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MENTORING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully.
  }
}

export function exportWorkspaceToMarkdown(
  workspace: MentoringWorkspaceState,
  programs: MentoringProgram[],
  mentors: MentorProfile[],
): string {
  const enrolled = programs.filter((p) => workspace.enrolledProgramIds.includes(p.id));
  const savedMentors = mentors.filter((m) => workspace.bookmarkedMentorIds.includes(m.id));
  const completedGoals = workspace.goals.filter((g) => g.completed).length;
  const today = new Date().toLocaleDateString("pl-PL");

  const lines: string[] = [
    "# Plan Mentoringowy — Platforma Liderzy Jutra",
    `Data eksportu: ${today}`,
    "",
    "## 1. Zapisane programy mentoringowe",
    ...(enrolled.length > 0
      ? enrolled.map((p) => `- **${p.title}** (${p.durationLabel}) — ${p.cadence}`)
      : ["- Brak zapisanych programów (wybierz program w zakładce Programy mentoringowe)."]),
    "",
    "## 2. Wybrani mentorzy",
    ...(savedMentors.length > 0
      ? savedMentors.map(
          (m) => `- **${m.name}** — ${m.role}, ${m.organization} (${m.primaryCompetency})`,
        )
      : ["- Brak zapisanych mentorów."]),
    "",
    `## 3. Cele SMART (${completedGoals}/${workspace.goals.length} ukończone)`,
    ...(workspace.goals.length > 0
      ? workspace.goals.map(
          (g) =>
            `- [${g.completed ? "x" : " "}] **${g.title}** *(${g.category}, termin: ${g.dueDate})* — miara: ${g.metric}`,
        )
      : ["- Brak dodanych celów."]),
    "",
    "## 4. Checklista przygotowania przed sesją",
    ...workspace.prepChecklist.map((item) => `- [${item.checked ? "x" : " "}] ${item.label}`),
    "",
    "## 5. Notatki z sesji i kolejne kroki",
    ...(workspace.sessionNotes.length > 0
      ? workspace.sessionNotes.flatMap((n) => [
          `### ${n.topic} (${n.date} • ${n.mentorName})`,
          n.summary,
          `**Kolejne kroki:** ${n.nextSteps}`,
          "",
        ])
      : ["- Brak notatek z sesji."]),
  ];

  return lines.join("\n");
}
