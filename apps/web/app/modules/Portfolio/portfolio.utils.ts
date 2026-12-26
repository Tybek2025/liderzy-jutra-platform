import {
  FUTURE_SKILLS,
  getLevelInfo,
  getMotivatorById,
  getSkillById,
  MICRO_CHALLENGES,
  readChallengesState,
  readMotivatorOrder,
  readSkillScores,
  type FutureSkillId,
  type MicroChallengesState,
  type MotivatorCard,
  type MotivatorId,
  type SkillScores,
  type UserLevel,
} from "../FutureSkills/futureSkills.data";
import {
  loadMentoringWorkspace,
  MENTORING_PROGRAMS,
  type MentoringWorkspaceState,
} from "../Mentoring/mentoring.data";

export const LEADER_PORTFOLIO_STORAGE_KEY = "lj_leader_portfolio_v1";
export const FOCUS_SPRINTS_STORAGE_KEY = "lj_focus_sprints_v1";

export type PortfolioIconKey =
  | "compass"
  | "rocket"
  | "brain"
  | "mic"
  | "shield"
  | "users"
  | "trophy"
  | "sparkles"
  | "flame"
  | "target"
  | "award"
  | "book";

export interface LeaderProfile {
  displayName: string;
  schoolOrCity: string;
  bio: string;
  projectLink: string;
  linkedinUrl: string;
  githubUrl: string;
  updatedAt: string | null;
}

export interface LeaderArchetype {
  id: string;
  title: string;
  tagline: string;
  superpower: string;
  growthHint: string;
  iconKey: PortfolioIconKey;
}

export interface PortfolioBadge {
  id: string;
  title: string;
  description: string;
  category: "Kompetencje" | "TeenBond" | "Wyzwania" | "Mentoring" | "Paszport";
  current: number;
  target: number;
  unlocked: boolean;
  progressPercent: number;
  hintHref: string;
  hintLabel: string;
  iconKey: PortfolioIconKey;
}

export interface CompletenessItem {
  id: string;
  label: string;
  done: boolean;
  href: string;
  ctaLabel: string;
}

export interface PortfolioCompleteness {
  percent: number;
  completedCount: number;
  totalCount: number;
  items: CompletenessItem[];
}

export interface PortfolioSnapshot {
  profile: LeaderProfile;
  skillScores: SkillScores;
  motivatorOrder: MotivatorId[];
  topMotivators: MotivatorCard[];
  challenges: MicroChallengesState;
  xpTotal: number;
  levelInfo: {
    current: UserLevel;
    next: UserLevel | null;
    progressPercent: number;
    xpToNext: number;
  };
  mentoring: MentoringWorkspaceState;
  focusSprintsCompleted: number;
  hasCustomSkills: boolean;
  hasCustomMotivators: boolean;
}

export const DEFAULT_LEADER_PROFILE: LeaderProfile = {
  displayName: "",
  schoolOrCity: "",
  bio: "",
  projectLink: "",
  linkedinUrl: "",
  githubUrl: "",
  updatedAt: null,
};

export function readLeaderProfile(): LeaderProfile {
  if (typeof window === "undefined") {
    return { ...DEFAULT_LEADER_PROFILE };
  }

  try {
    const raw = window.localStorage.getItem(LEADER_PORTFOLIO_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_LEADER_PROFILE };
    const parsed = JSON.parse(raw) as Partial<LeaderProfile>;

    return {
      displayName: typeof parsed.displayName === "string" ? parsed.displayName.slice(0, 80) : "",
      schoolOrCity:
        typeof parsed.schoolOrCity === "string" ? parsed.schoolOrCity.slice(0, 100) : "",
      bio: typeof parsed.bio === "string" ? parsed.bio.slice(0, 400) : "",
      projectLink: typeof parsed.projectLink === "string" ? parsed.projectLink.slice(0, 200) : "",
      linkedinUrl: typeof parsed.linkedinUrl === "string" ? parsed.linkedinUrl.slice(0, 200) : "",
      githubUrl: typeof parsed.githubUrl === "string" ? parsed.githubUrl.slice(0, 200) : "",
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
    };
  } catch {
    return { ...DEFAULT_LEADER_PROFILE };
  }
}

export function writeLeaderProfile(profile: LeaderProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LEADER_PORTFOLIO_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function readFocusSprintsCount(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(FOCUS_SPRINTS_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { history?: unknown; completedSprints?: unknown };
    if (Array.isArray(parsed.history)) return parsed.history.length;
    if (typeof parsed.completedSprints === "number" && Number.isFinite(parsed.completedSprints)) {
      return Math.max(0, Math.round(parsed.completedSprints));
    }
    return 0;
  } catch {
    return 0;
  }
}

export function loadPortfolioSnapshot(): PortfolioSnapshot {
  const profile = readLeaderProfile();
  const skillScores = readSkillScores();
  const motivatorOrder = readMotivatorOrder();
  const topMotivators = motivatorOrder.slice(0, 3).map((id) => getMotivatorById(id));
  const challenges = readChallengesState();
  const mentoring = loadMentoringWorkspace();
  const focusSprintsCompleted = readFocusSprintsCount();

  const xpTotal = MICRO_CHALLENGES.reduce(
    (sum, item) => (challenges.completedIds.includes(item.id) ? sum + item.xp : sum),
    0,
  );

  const hasCustomSkills =
    typeof window !== "undefined" && window.localStorage.getItem("lj_future_skills_v1") !== null;
  const hasCustomMotivators =
    typeof window !== "undefined" &&
    window.localStorage.getItem("lj_teenbond_motivators_v1") !== null;

  return {
    profile,
    skillScores,
    motivatorOrder,
    topMotivators,
    challenges,
    xpTotal,
    levelInfo: getLevelInfo(xpTotal),
    mentoring,
    focusSprintsCompleted,
    hasCustomSkills,
    hasCustomMotivators,
  };
}

export function getTopAndGrowthSkills(scores: SkillScores): {
  topSkillId: FutureSkillId;
  growthSkillId: FutureSkillId;
  averageScore: number;
} {
  let topSkillId: FutureSkillId = FUTURE_SKILLS[0].id;
  let growthSkillId: FutureSkillId = FUTURE_SKILLS[0].id;
  let sum = 0;

  for (const skill of FUTURE_SKILLS) {
    const val = scores[skill.id];
    sum += val;
    if (val > scores[topSkillId]) topSkillId = skill.id;
    if (val < scores[growthSkillId]) growthSkillId = skill.id;
  }

  return {
    topSkillId,
    growthSkillId,
    averageScore: Number((sum / FUTURE_SKILLS.length).toFixed(1)),
  };
}

const ARCHETYPE_MAP: Record<
  FutureSkillId,
  Omit<LeaderArchetype, "growthHint"> & { defaultGrowth: string }
> = {
  leadership: {
    id: "team-architect",
    title: "Architekt Zespołu",
    tagline: "Łączysz ludzi wokół wspólnego celu i budujesz klimat zaufania.",
    superpower: "Facylitacja współpracy, mądre delegowanie i wspieranie rówieśników.",
    defaultGrowth: "Dodaj krótką retrospektywę po każdym projekcie, by szybciej skalować nawyki grupy.",
    iconKey: "users",
  },
  innovation: {
    id: "young-founder",
    title: "Wschodzący Founder",
    tagline: "Widzisz problemy tam, gdzie inni przechodzą obojętnie, i od razu testujesz rozwiązania.",
    superpower: "Szybkie prototypowanie, rozmowy walidacyjne i przedsiębiorcza odwaga.",
    defaultGrowth: "Zadbaj o regularny rytm odpoczynku i zbieraj feedback od minimum 3 osób przed budową.",
    iconKey: "rocket",
  },
  aiLiteracy: {
    id: "ai-strategist",
    title: "Strateg AI & Danych",
    tagline: "Świadomie łączysz krytyczne myślenie z nowoczesnymi narzędziami technologicznymi.",
    superpower: "Weryfikacja źródeł, zadawanie celnych pytań i projektowanie mądrych automatyzacji.",
    defaultGrowth: "Przetestuj swoją wiedzę w wystąpieniu lub prostym prototypie dla zespołu szkolnego.",
    iconKey: "brain",
  },
  communication: {
    id: "voice-of-change",
    title: "Głos Zmiany",
    tagline: "Zamieniasz złożone pomysły w historie, które inspirują do działania.",
    superpower: "Storytelling, klarowna argumentacja i budowanie wiarygodnej marki osobistej.",
    defaultGrowth: "Połącz mocną narrację z jedną twardą metryką wpływu Twojego projektu.",
    iconKey: "mic",
  },
  wellness: {
    id: "calm-pilot",
    title: "Kapitan Spokojnej Uwagi",
    tagline: "Utrzymujesz głęboki fokus i zdrowe granice w świecie pełnym powiadomień.",
    superpower: "Konsekwencja, odporność psychiczna i dbanie o energię zespołu.",
    defaultGrowth: "Podziel się jednym sprawdzonym rytuałem głębokiej pracy ze swoim zespołem w TeenBond.",
    iconKey: "shield",
  },
  impact: {
    id: "impact-maker",
    title: "Kreator Wpływu Społecznego",
    tagline: "Przekuwasz wartości w realne projekty dla szkoły, miasta i społeczności.",
    superpower: "Sprawczość, planowanie kamieni milowych i budowanie partnerstw lokalnych.",
    defaultGrowth: "Wykorzystaj ścieżkę mentoringową, by zaprosić pierwszego partnera lub mentorować młodszych.",
    iconKey: "compass",
  },
};

export function computeLeaderArchetype(snapshot: PortfolioSnapshot): LeaderArchetype {
  const { topSkillId, growthSkillId } = getTopAndGrowthSkills(snapshot.skillScores);
  const base = ARCHETYPE_MAP[topSkillId];
  const topMotivator = snapshot.topMotivators[0];
  const growthSkill = getSkillById(growthSkillId);

  const tagline = topMotivator
    ? `${base.tagline} Twoim paliwem #1 jest „${topMotivator.name}”.`
    : base.tagline;

  const growthHint =
    growthSkillId !== topSkillId
      ? `Największy skok w 30 dni da Ci wzmocnienie obszaru „${growthSkill.shortLabel}” — ${base.defaultGrowth}`
      : base.defaultGrowth;

  return {
    id: base.id,
    title: base.title,
    tagline,
    superpower: base.superpower,
    growthHint,
    iconKey: base.iconKey,
  };
}

export function computePortfolioBadges(snapshot: PortfolioSnapshot): PortfolioBadge[] {
  const completedChallenges = snapshot.challenges.completedIds.length;
  const completedGoals = snapshot.mentoring.goals.filter((g) => g.completed).length;
  const hasEnrolledProgram = snapshot.mentoring.enrolledProgramIds.length > 0;
  const hasFounderProgram = snapshot.mentoring.enrolledProgramIds.includes(
    "akademia-mlodego-foundera",
  );
  const founderScore = snapshot.skillScores.innovation;
  const hasReflection = Object.values(snapshot.challenges.reflections).some(
    (text) => text.trim().length >= 10,
  );
  const hasProfile =
    snapshot.profile.displayName.trim().length > 0 &&
    snapshot.profile.schoolOrCity.trim().length > 0;

  const firstSeven: PortfolioBadge[] = [
    {
      id: "first-skill-step",
      title: "Pierwszy Krok Kompetencji",
      description: "Zapisz własną ocenę 6 kompetencji przyszłości w Kompasie.",
      category: "Kompetencje",
      current: snapshot.hasCustomSkills ? 1 : 0,
      target: 1,
      unlocked: snapshot.hasCustomSkills,
      progressPercent: snapshot.hasCustomSkills ? 100 : 0,
      hintHref: "/future-skills",
      hintLabel: "Otwórz Kompas",
      iconKey: "compass",
    },
    {
      id: "motivator-architect",
      title: "Architekt Motywacji TeenBond",
      description: "Ułóż swój osobisty ranking 10 Kart Motywatorów.",
      category: "TeenBond",
      current: snapshot.hasCustomMotivators ? 1 : 0,
      target: 1,
      unlocked: snapshot.hasCustomMotivators,
      progressPercent: snapshot.hasCustomMotivators ? 100 : 0,
      hintHref: "/future-skills",
      hintLabel: "Ułóż karty",
      iconKey: "sparkles",
    },
    {
      id: "challenge-hunter",
      title: "Łowca Wyzwań",
      description: "Ukończ co najmniej 3 mikro-wyzwania kompetencji przyszłości.",
      category: "Wyzwania",
      current: Math.min(3, completedChallenges),
      target: 3,
      unlocked: completedChallenges >= 3,
      progressPercent: Math.min(100, Math.round((completedChallenges / 3) * 100)),
      hintHref: "/future-skills",
      hintLabel: "Zobacz wyzwania",
      iconKey: "flame",
    },
    {
      id: "rising-founder",
      title: "Wschodzący Founder",
      description: "Osiągnij poziom 4+ w Innowacyjności lub dołącz do Akademii Młodego Foundera.",
      category: "Kompetencje",
      current: hasFounderProgram ? 4 : Math.min(4, founderScore),
      target: 4,
      unlocked: hasFounderProgram || founderScore >= 4,
      progressPercent: hasFounderProgram ? 100 : Math.min(100, Math.round((founderScore / 4) * 100)),
      hintHref: "/mentoring",
      hintLabel: "Akademia Foundera",
      iconKey: "rocket",
    },
    {
      id: "mentoring-plan-ready",
      title: "Plan Mentoringowy Gotowy",
      description: "Zapisz się na program mentoringowy i ukończ min. 1 cel SMART.",
      category: "Mentoring",
      current: (hasEnrolledProgram ? 1 : 0) + (completedGoals >= 1 ? 1 : 0),
      target: 2,
      unlocked: hasEnrolledProgram && completedGoals >= 1,
      progressPercent: Math.round(
        (((hasEnrolledProgram ? 1 : 0) + (completedGoals >= 1 ? 1 : 0)) / 2) * 100,
      ),
      hintHref: "/mentoring",
      hintLabel: "Przejdź do mentoringu",
      iconKey: "target",
    },
    {
      id: "knowledge-ambassador",
      title: "Ambasador Wiedzy",
      description: "Zapisz refleksję po wyzwaniu lub notatkę z sesji mentoringowej.",
      category: "Mentoring",
      current: hasReflection || snapshot.mentoring.sessionNotes.length >= 2 ? 1 : 0,
      target: 1,
      unlocked: hasReflection || snapshot.mentoring.sessionNotes.length >= 2,
      progressPercent: hasReflection || snapshot.mentoring.sessionNotes.length >= 2 ? 100 : 0,
      hintHref: "/future-skills",
      hintLabel: "Dodaj refleksję",
      iconKey: "book",
    },
    {
      id: "consistency-master",
      title: "Mistrz Konsekwencji",
      description: "Zdobądź minimum 250 XP w mikro-wyzwaniach lub ukończ 3 sprinty Focus.",
      category: "Wyzwania",
      current: Math.max(Math.min(250, snapshot.xpTotal), snapshot.focusSprintsCompleted >= 3 ? 250 : 0),
      target: 250,
      unlocked: snapshot.xpTotal >= 250 || snapshot.focusSprintsCompleted >= 3,
      progressPercent:
        snapshot.focusSprintsCompleted >= 3
          ? 100
          : Math.min(100, Math.round((snapshot.xpTotal / 250) * 100)),
      hintHref: "/focus-lab",
      hintLabel: "Otwórz Focus Lab",
      iconKey: "award",
    },
  ];

  const unlockedCount = firstSeven.filter((b) => b.unlocked).length + (hasProfile ? 1 : 0);
  const fullPassportTarget = 8;

  const passportBadge: PortfolioBadge = {
    id: "passport-100",
    title: "Paszport Lidera 100%",
    description: "Uzupełnij profil lidera i zdobądź wszystkie 7 pozostałych odznak.",
    category: "Paszport",
    current: Math.min(fullPassportTarget, unlockedCount),
    target: fullPassportTarget,
    unlocked: hasProfile && firstSeven.every((b) => b.unlocked),
    progressPercent: Math.min(100, Math.round((unlockedCount / fullPassportTarget) * 100)),
    hintHref: "/courses",
    hintLabel: "Rozwijaj się w kursach",
    iconKey: "trophy",
  };

  return [...firstSeven, passportBadge];
}

export function computeCompleteness(snapshot: PortfolioSnapshot): PortfolioCompleteness {
  const hasProfile =
    snapshot.profile.displayName.trim().length > 0 &&
    snapshot.profile.schoolOrCity.trim().length > 0;
  const hasGoal = snapshot.mentoring.goals.some((g) => g.completed);
  const hasProgram = snapshot.mentoring.enrolledProgramIds.length > 0;
  const hasChallenge = snapshot.challenges.completedIds.length > 0;
  const hasFocus = snapshot.focusSprintsCompleted > 0;

  const items: CompletenessItem[] = [
    {
      id: "profile",
      label: "Uzupełnij imię / pseudonim oraz szkołę lub miasto w Paszporcie",
      done: hasProfile,
      href: "/portfolio",
      ctaLabel: "Edytuj profil",
    },
    {
      id: "compass",
      label: "Oceń 6 kompetencji w Kompasie Kompetencji Przyszłości",
      done: snapshot.hasCustomSkills,
      href: "/future-skills",
      ctaLabel: "Otwórz Kompas",
    },
    {
      id: "motivators",
      label: "Ułóż własne Karty Motywatorów w Strefie TeenBond",
      done: snapshot.hasCustomMotivators,
      href: "/future-skills",
      ctaLabel: "Strefa TeenBond",
    },
    {
      id: "challenge",
      label: "Ukończ przynajmniej 1 mikro-wyzwanie XP",
      done: hasChallenge,
      href: "/future-skills",
      ctaLabel: "Mikro-wyzwania",
    },
    {
      id: "mentoring",
      label: "Wybierz program mentoringowy lub zapisz rekomendację z matchera",
      done: hasProgram,
      href: "/mentoring",
      ctaLabel: "Mentoring",
    },
    {
      id: "smart-goal",
      label: "Oznacz jako ukończony pierwszy cel SMART",
      done: hasGoal,
      href: "/mentoring",
      ctaLabel: "Dziennik celów",
    },
    {
      id: "focus",
      label: "Przetestuj pierwszy sprint w Focus Lab & Kanwie Projektu",
      done: hasFocus,
      href: "/focus-lab",
      ctaLabel: "Focus Lab",
    },
    {
      id: "courses",
      label: "Sprawdź powiązane kursy Liderów Jutra i wybierz kolejną lekcję",
      done: snapshot.xpTotal >= 100 || snapshot.hasCustomSkills,
      href: "/courses",
      ctaLabel: "Kursy",
    },
  ];

  const completedCount = items.filter((item) => item.done).length;
  return {
    percent: Math.round((completedCount / items.length) * 100),
    completedCount,
    totalCount: items.length,
    items,
  };
}

export function exportPortfolioToMarkdown(snapshot: PortfolioSnapshot): string {
  const archetype = computeLeaderArchetype(snapshot);
  const badges = computePortfolioBadges(snapshot);
  const unlockedBadges = badges.filter((b) => b.unlocked);
  const enrolledPrograms = MENTORING_PROGRAMS.filter((p) =>
    snapshot.mentoring.enrolledProgramIds.includes(p.id),
  );
  const completedGoals = snapshot.mentoring.goals.filter((g) => g.completed);
  const name = snapshot.profile.displayName.trim() || "Młody Lider Jutra";
  const today = new Date().toLocaleDateString("pl-PL");

  const lines: string[] = [
    `# Paszport i Portfolio Lidera Jutra — ${name}`,
    `Data wygenerowania: ${today}`,
    ...(snapshot.profile.schoolOrCity ? [`Szkoła / miasto: ${snapshot.profile.schoolOrCity}`] : []),
    ...(snapshot.profile.bio ? ["", snapshot.profile.bio] : []),
    "",
    "## Archetyp Lidera",
    `- **${archetype.title}** — ${archetype.tagline}`,
    `- **Supermoc:** ${archetype.superpower}`,
    `- **Kolejny kierunek rozwoju:** ${archetype.growthHint}`,
    "",
    "## Kompas Kompetencji Przyszłości (skala 1–5)",
    ...FUTURE_SKILLS.map(
      (skill) => `- **${skill.title}**: ${snapshot.skillScores[skill.id]}/5 (${skill.frameworkTag})`,
    ),
    "",
    "## TOP 3 Motywatory TeenBond",
    ...snapshot.topMotivators.map((m, idx) => `${idx + 1}. **${m.name}** — ${m.meaning}`),
    "",
    `## Postępy i Odznaki (${snapshot.xpTotal} XP • Poziom: ${snapshot.levelInfo.current.name})`,
    `- Zdobyte odznaki: ${unlockedBadges.length}/${badges.length}`,
    `- Ukończone mikro-wyzwania: ${snapshot.challenges.completedIds.length}/${MICRO_CHALLENGES.length}`,
    `- Ukończone cele SMART: ${completedGoals.length}/${snapshot.mentoring.goals.length}`,
    ...(unlockedBadges.length > 0
      ? ["", ...unlockedBadges.map((b) => `- [x] **${b.title}** — ${b.description}`)]
      : []),
    "",
    "## Programy mentoringowe",
    ...(enrolledPrograms.length > 0
      ? enrolledPrograms.map((p) => `- **${p.title}** (${p.durationLabel})`)
      : ["- W trakcie wyboru ścieżki mentoringowej."]),
    "",
    ...(snapshot.profile.projectLink || snapshot.profile.linkedinUrl || snapshot.profile.githubUrl
      ? [
          "## Linki",
          ...(snapshot.profile.projectLink ? [`- Projekt: ${snapshot.profile.projectLink}`] : []),
          ...(snapshot.profile.linkedinUrl ? [`- LinkedIn: ${snapshot.profile.linkedinUrl}`] : []),
          ...(snapshot.profile.githubUrl ? [`- GitHub: ${snapshot.profile.githubUrl}`] : []),
        ]
      : []),
  ];

  return lines.join("\n");
}

export function buildLinkedInBioText(snapshot: PortfolioSnapshot): string {
  const archetype = computeLeaderArchetype(snapshot);
  const { topSkillId } = getTopAndGrowthSkills(snapshot.skillScores);
  const topSkill = getSkillById(topSkillId);
  const motivatorNames = snapshot.topMotivators.map((m) => m.name).join(", ");
  const badgesCount = computePortfolioBadges(snapshot).filter((b) => b.unlocked).length;

  const intro = snapshot.profile.displayName.trim()
    ? `Cześć! Jestem ${snapshot.profile.displayName.trim()}`
    : "Cześć! Jestem młodym liderem";
  const place = snapshot.profile.schoolOrCity.trim()
    ? ` (${snapshot.profile.schoolOrCity.trim()})`
    : "";

  return [
    `${intro}${place} i rozwijam kompetencje przyszłości na platformie Liderzy Jutra.`,
    `Mój archetyp lidera: ${archetype.title} — najsilniejszy obszar to ${topSkill.shortLabel}.`,
    `W pracy zespołowej najbardziej napędzają mnie: ${motivatorNames}.`,
    `Na koncie: ${snapshot.xpTotal} XP (poziom ${snapshot.levelInfo.current.name}) oraz ${badgesCount}/8 odznak w Paszporcie Lidera.`,
    snapshot.profile.projectLink ? `Mój projekt: ${snapshot.profile.projectLink}` : "",
  ]
    .filter(Boolean)
    .join(" ");
}
