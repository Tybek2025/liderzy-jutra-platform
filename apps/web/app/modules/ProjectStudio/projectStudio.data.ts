import { readProjectCanvas } from "../FocusLab/focusLab.data";

import type { ProjectCanvasState } from "../FocusLab/focusLab.data";

export type MilestoneId = "start" | "prototype" | "testing" | "final";

export type SquadRoleId = "leader" | "researcher" | "builder" | "storyteller";

export type CheckInMood = "high" | "steady" | "tired";

export interface MilestoneTask {
  id: string;
  milestoneId: MilestoneId;
  title: string;
  done: boolean;
}

export interface MilestoneMeta {
  id: MilestoneId;
  order: number;
  dayRange: string;
  title: string;
  subtitle: string;
  accentColor: string;
}

export interface SquadRoleMeta {
  id: SquadRoleId;
  title: string;
  shortLabel: string;
  mission: string;
  keyDeliverable: string;
  motivatorHint: string;
  accentBg: string;
}

export interface SquadAssignment {
  memberAlias: string;
  focusNote: string;
}

export interface CheckInEntry {
  id: string;
  date: string; // YYYY-MM-DD
  note: string;
  blocker: string;
  mood: CheckInMood;
  minutes: number;
}

export interface StarterMission {
  id: string;
  name: string;
  tag: string;
  projectTitle: string;
  summary: string;
  targetAudience: string;
  impactMetric: string;
  tasks: Array<{ milestoneId: MilestoneId; title: string }>;
}

export interface ProjectStudioState {
  projectTitle: string;
  summary: string;
  problem: string;
  targetAudience: string;
  mvpSummary: string;
  impactMetric: string;
  activeMissionId: string | null;
  importedFromFocusLabAt: string | null;
  tasks: MilestoneTask[];
  squad: Record<SquadRoleId, SquadAssignment>;
  checkIns: CheckInEntry[];
}

export const PROJECT_STUDIO_STORAGE_KEY = "lj_project_studio_v1";
export const TEENBOND_LIVE_URL = "https://teenbond.com";

export const MILESTONES: readonly MilestoneMeta[] = [
  {
    id: "start",
    order: 1,
    dayRange: "Dni 1–7",
    title: "Start & problem",
    subtitle: "Zdefiniuj problem, rolę w zespole i cel pierwszych 30 dni.",
    accentColor: "#6C5CFF",
  },
  {
    id: "prototype",
    order: 2,
    dayRange: "Dni 8–15",
    title: "Prototyp / MVP",
    subtitle: "Zbuduj pierwszą prostą wersję możliwą do przetestowania bez budżetu.",
    accentColor: "#3C22A9",
  },
  {
    id: "testing",
    order: 3,
    dayRange: "Dni 16–23",
    title: "Testy & feedback",
    subtitle: "Pokaż projekt realnym odbiorcom, popraw słabe punkty i zbierz liczby.",
    accentColor: "#E86FA3",
  },
  {
    id: "final",
    order: 4,
    dayRange: "Dni 24–30",
    title: "Finał & case study",
    subtitle: "Podsumuj wpływ społeczny, przygotuj prezentację i wpis do portfolio.",
    accentColor: "#2E1C2E",
  },
];

export const SQUAD_ROLES: readonly SquadRoleMeta[] = [
  {
    id: "leader",
    title: "Lider Projektu",
    shortLabel: "Lider",
    mission: "Pilnuje rytmu 30 dni, podziału zadań i usuwa blokery zespołu.",
    keyDeliverable: "Cotygodniowy check-in i kontakt z partnerami",
    motivatorHint: "Wpływ / Cel / Porządek",
    accentBg: "linear-gradient(135deg, #2e1c2e 0%, #6c5cff 100%)",
  },
  {
    id: "researcher",
    title: "Researcher",
    shortLabel: "Researcher",
    mission: "Rozmawia z odbiorcami, weryfikuje fakty i pilnuje realnych danych.",
    keyDeliverable: "Min. 5 krótkich notatek z wywiadów lub ankiet",
    motivatorHint: "Ciekawość / Mistrzostwo",
    accentBg: "linear-gradient(135deg, #3a2046 0%, #8b5cf6 100%)",
  },
  {
    id: "builder",
    title: "Builder / Maker",
    shortLabel: "Builder",
    mission: "Składa działający prototyp, materiały warsztatowe lub landing page.",
    keyDeliverable: "Klikalna makieta, prezentacja lub scenariusz akcji",
    motivatorHint: "Wolność / Mistrzostwo",
    accentBg: "linear-gradient(135deg, #3c22a9 0%, #6c5cff 100%)",
  },
  {
    id: "storyteller",
    title: "Storyteller & Social",
    shortLabel: "Storyteller",
    mission: "Dokumentuje proces, tworzy posty, pitch i finalne case study.",
    keyDeliverable: "3 krótkie podsumowania + pitch 60 sekund",
    motivatorHint: "Relacje / Akceptacja / Status",
    accentBg: "linear-gradient(135deg, #6c5cff 0%, #ffa6cc 100%)",
  },
];

export const STARTER_MISSIONS: readonly StarterMission[] = [
  {
    id: "hackathon-szkolny",
    name: "Hackathon Szkolny",
    tag: "Edukacja & Tech",
    projectTitle: "Mini-Hackathon Szkolny: Pomysły dla Miasta",
    summary:
      "Jednodniowe wydarzenie dla 30–50 uczniów, podczas którego zespoły w 5 godzin projektują rozwiązania lokalnych wyzwań z pomocą mentorów.",
    targetAudience: "Uczniowie klas 2–4 liceum i technikum w naszym mieście",
    impactMetric: "Min. 6 zespołów projektowych i 80% pozytywnego feedbacku po wydarzeniu",
    tasks: [
      { milestoneId: "start", title: "Ustalić temat przewodni i porozmawiać z dyrekcją / samorządem" },
      { milestoneId: "start", title: "Podzielić role w zespole i zrobić 15-min rundę na TeenBond" },
      { milestoneId: "prototype", title: "Przygotować regulamin, agendę 5h i formularz zapisów" },
      { milestoneId: "prototype", title: "Zaprosić 2–3 mentorów lub absolwentów do oceny pomysłów" },
      { milestoneId: "testing", title: "Przeprowadzić próbę zapisów na 1 klasie i poprawić opis" },
      { milestoneId: "testing", title: "Wypuścić 2 krótkie posty/rolki z konkretnymi datami" },
      { milestoneId: "final", title: "Poprowadzić hackathon, zebrać zdjęcia i krótką ankietę" },
      { milestoneId: "final", title: "Wygenerować case study i wysłać podziękowania partnerom" },
    ],
  },
  {
    id: "akcja-dobrostanu",
    name: "Akcja Cyfrowego Dobrostanu",
    tag: "Digital Wellness",
    projectTitle: "Tydzień Uważnej Uwagi w Szkole",
    summary:
      "Praktyczna kampania inspirowana Digital Wellness Academy: 45-minutowe wyzwania offline, krótkie warsztaty i proste zasady higieny ekranowej dla rówieśników.",
    targetAudience: "Klasy 1–3 szkoły średniej i koła młodzieżowe",
    impactMetric: "Min. 40 osób testujących 3-dniowe wyzwanie bez powiadomień",
    tasks: [
      { milestoneId: "start", title: "Zrobić krótką anonimową ankietę o nawykach ekranowych (10 pytań)" },
      { milestoneId: "start", title: "Wybrać 3 najczęstsze problemy uwagi zgłaszane przez uczniów" },
      { milestoneId: "prototype", title: "Stworzyć jednostronicową kartę wyzwania offline (PDF / druk)" },
      { milestoneId: "prototype", title: "Napisać scenariusz 25-minutowego warsztatu dla klasy" },
      { milestoneId: "testing", title: "Przetestować warsztat w małej grupie i skrócić teorię o 30%" },
      { milestoneId: "testing", title: "Zebrać 3 cytaty uczestników o tym, co realnie zadziałało" },
      { milestoneId: "final", title: "Przeprowadzić finałowe wyzwanie i zliczyć uczestników" },
      { milestoneId: "final", title: "Opublikować podsumowanie wyników i dodać do Paszportu Lidera" },
    ],
  },
  {
    id: "pierwszy-mikroprodukt",
    name: "Pierwszy Mikro-Produkt",
    tag: "Startup & MVP",
    projectTitle: "Narzędzie / Serwis dla Młodych Projektów",
    summary:
      "Walidacja pomysłu startupowego od 5 wywiadów problemowych do prostej strony z zapisami lub klikalnego prototypu no-code w 30 dni.",
    targetAudience: "Młodzi twórcy, samorządy szkolne i zespoły Zwolnionych z Teorii",
    impactMetric: "Min. 20 testerów i 5 konkretnych feedbacków wdrożonych w v2",
    tasks: [
      { milestoneId: "start", title: "Zapisać hipotezę problemu w 1 zdaniu i przygotować pytania" },
      { milestoneId: "start", title: "Przeprowadzić 5 rozmów problemowych bez sprzedawania pomysłu" },
      { milestoneId: "prototype", title: "Zrobić prosty landing page lub klikalną makietę w Figmie/no-code" },
      { milestoneId: "prototype", title: "Opisać główną wartość w 3 punktach i dodać formularz waitlisty" },
      { milestoneId: "testing", title: "Udostępnić link 15–20 osobom z grupy docelowej" },
      { milestoneId: "testing", title: "Wybrać 3 najczęstsze uwagi i zaktualizować prototyp" },
      { milestoneId: "final", title: "Nagrać 60-sekundowe demo i przygotować 5-slajdowy pitch" },
      { milestoneId: "final", title: "Wyeksportować case study z metrykami do CV / LinkedIn" },
    ],
  },
];

function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayIsoDate(): string {
  return formatIsoDate(new Date());
}

export function buildLast30Days(): string[] {
  const days: string[] = [];
  const today = new Date();
  for (let offset = 29; offset >= 0; offset -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    days.push(formatIsoDate(d));
  }
  return days;
}

function buildTasksFromMission(mission: StarterMission): MilestoneTask[] {
  return mission.tasks.map((task, idx) => ({
    id: `task-${mission.id}-${idx + 1}`,
    milestoneId: task.milestoneId,
    title: task.title,
    done: idx < 1,
  }));
}

function buildDefaultCheckIns(): CheckInEntry[] {
  const days = buildLast30Days();
  return [
    {
      id: "checkin-seed-1",
      date: days[27] ?? getTodayIsoDate(),
      note: "Zapisaliśmy pierwszy szkic celu i rozmawialiśmy o podziale ról.",
      blocker: "",
      mood: "steady",
      minutes: 25,
    },
    {
      id: "checkin-seed-2",
      date: days[28] ?? getTodayIsoDate(),
      note: "Udało się skonsultować pomysł z dwoma rówieśnikami ze szkoły.",
      blocker: "Trzeba jeszcze zawęzić zakres na pierwsze 2 tygodnie.",
      mood: "high",
      minutes: 35,
    },
  ];
}

export function createDefaultStudioState(): ProjectStudioState {
  const starter = STARTER_MISSIONS[0];
  return {
    projectTitle: starter.projectTitle,
    summary: starter.summary,
    problem: "Młodzi ludzie mają świetne pomysły, ale brakuje im prostej przestrzeni do zrobienia pierwszego sprintu w zespole.",
    targetAudience: starter.targetAudience,
    mvpSummary: "Jednodniowy mini-hackathon z prostym szablonem kanwy i wsparciem mentorów.",
    impactMetric: starter.impactMetric,
    activeMissionId: starter.id,
    importedFromFocusLabAt: null,
    tasks: buildTasksFromMission(starter),
    squad: {
      leader: { memberAlias: "", focusNote: "Harmonogram i kontakt z opiekunem" },
      researcher: { memberAlias: "", focusNote: "Krótka ankieta wśród uczniów" },
      builder: { memberAlias: "", focusNote: "Agenda i formularz zapisów" },
      storyteller: { memberAlias: "", focusNote: "Plakat i 2 rolki zapowiadające" },
    },
    checkIns: buildDefaultCheckIns(),
  };
}

export function readProjectStudioState(): ProjectStudioState {
  if (typeof window === "undefined") {
    return createDefaultStudioState();
  }

  try {
    const raw = window.localStorage.getItem(PROJECT_STUDIO_STORAGE_KEY);
    if (!raw) return createDefaultStudioState();

    const parsed = JSON.parse(raw) as Partial<ProjectStudioState>;
    const fallback = createDefaultStudioState();

    return {
      projectTitle:
        typeof parsed.projectTitle === "string" ? parsed.projectTitle : fallback.projectTitle,
      summary: typeof parsed.summary === "string" ? parsed.summary : fallback.summary,
      problem: typeof parsed.problem === "string" ? parsed.problem : fallback.problem,
      targetAudience:
        typeof parsed.targetAudience === "string" ? parsed.targetAudience : fallback.targetAudience,
      mvpSummary: typeof parsed.mvpSummary === "string" ? parsed.mvpSummary : fallback.mvpSummary,
      impactMetric:
        typeof parsed.impactMetric === "string" ? parsed.impactMetric : fallback.impactMetric,
      activeMissionId:
        typeof parsed.activeMissionId === "string" ? parsed.activeMissionId : null,
      importedFromFocusLabAt:
        typeof parsed.importedFromFocusLabAt === "string" ? parsed.importedFromFocusLabAt : null,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
      squad: parsed.squad
        ? {
            leader: parsed.squad.leader ?? fallback.squad.leader,
            researcher: parsed.squad.researcher ?? fallback.squad.researcher,
            builder: parsed.squad.builder ?? fallback.squad.builder,
            storyteller: parsed.squad.storyteller ?? fallback.squad.storyteller,
          }
        : fallback.squad,
      checkIns: Array.isArray(parsed.checkIns) ? parsed.checkIns : fallback.checkIns,
    };
  } catch {
    return createDefaultStudioState();
  }
}

export function writeProjectStudioState(state: ProjectStudioState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROJECT_STUDIO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / privacy-mode errors gracefully.
  }
}

export function applyStarterMission(
  prev: ProjectStudioState,
  mission: StarterMission,
): ProjectStudioState {
  return {
    ...prev,
    projectTitle: mission.projectTitle,
    summary: mission.summary,
    targetAudience: mission.targetAudience,
    impactMetric: mission.impactMetric,
    activeMissionId: mission.id,
    tasks: buildTasksFromMission(mission),
  };
}

export function hasSavedFocusLabCanvas(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem("lj_project_canvas_v1") !== null;
  } catch {
    return false;
  }
}

export function mergeFocusLabCanvasIntoStudio(
  prev: ProjectStudioState,
  canvas: ProjectCanvasState,
): { nextState: ProjectStudioState; importedFields: number } {
  let importedFields = 0;
  const next = { ...prev };

  if (canvas.projectTitle.trim()) {
    next.projectTitle = canvas.projectTitle.trim();
    importedFields += 1;
  }
  if (canvas.values.problem.trim()) {
    next.problem = canvas.values.problem.trim();
    importedFields += 1;
  }
  if (canvas.values.audience.trim()) {
    next.targetAudience = canvas.values.audience.trim();
    importedFields += 1;
  }
  if (canvas.values.mvp.trim()) {
    next.mvpSummary = canvas.values.mvp.trim();
    importedFields += 1;
  }
  if (canvas.values.metric.trim()) {
    next.impactMetric = canvas.values.metric.trim();
    importedFields += 1;
  }
  if (canvas.values.team.trim()) {
    next.squad = {
      ...next.squad,
      leader: {
        ...next.squad.leader,
        focusNote: canvas.values.team.trim().slice(0, 120),
      },
    };
    importedFields += 1;
  }

  if (canvas.values.action48h.trim()) {
    const actionTitle = `Akcja 48h z Focus Lab: ${canvas.values.action48h.trim().slice(0, 90)}`;
    const alreadyExists = next.tasks.some((t) => t.title === actionTitle);
    if (!alreadyExists) {
      next.tasks = [
        {
          id: `task-focuslab-${Date.now()}`,
          milestoneId: "start",
          title: actionTitle,
          done: false,
        },
        ...next.tasks,
      ];
      importedFields += 1;
    }
  }

  next.importedFromFocusLabAt = new Date().toLocaleDateString("pl-PL");
  return { nextState: next, importedFields };
}

export function importFromFocusLab(prev: ProjectStudioState): {
  nextState: ProjectStudioState;
  importedFields: number;
} {
  const canvas = readProjectCanvas();
  return mergeFocusLabCanvasIntoStudio(prev, canvas);
}

export function getMilestoneProgress(state: ProjectStudioState): {
  totalTasks: number;
  completedTasks: number;
  overallPercent: number;
  byMilestone: Record<MilestoneId, { total: number; done: number; percent: number }>;
} {
  const byMilestone: Record<MilestoneId, { total: number; done: number; percent: number }> = {
    start: { total: 0, done: 0, percent: 0 },
    prototype: { total: 0, done: 0, percent: 0 },
    testing: { total: 0, done: 0, percent: 0 },
    final: { total: 0, done: 0, percent: 0 },
  };

  for (const task of state.tasks) {
    byMilestone[task.milestoneId].total += 1;
    if (task.done) byMilestone[task.milestoneId].done += 1;
  }

  for (const milestone of MILESTONES) {
    const bucket = byMilestone[milestone.id];
    bucket.percent = bucket.total > 0 ? Math.round((bucket.done / bucket.total) * 100) : 0;
  }

  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter((t) => t.done).length;
  const overallPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return { totalTasks, completedTasks, overallPercent, byMilestone };
}

export function computeCheckInStats(checkIns: CheckInEntry[]): {
  activeDays: number;
  totalMinutes: number;
  currentStreak: number;
  minutesByDate: Record<string, number>;
  countByDate: Record<string, number>;
} {
  const minutesByDate: Record<string, number> = {};
  const countByDate: Record<string, number> = {};
  let totalMinutes = 0;

  for (const entry of checkIns) {
    minutesByDate[entry.date] = (minutesByDate[entry.date] ?? 0) + entry.minutes;
    countByDate[entry.date] = (countByDate[entry.date] ?? 0) + 1;
    totalMinutes += entry.minutes;
  }

  const activeDays = Object.keys(countByDate).length;

  // Streak ending today or yesterday (forgiving like Duolingo)
  let currentStreak = 0;
  const today = new Date();
  let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!countByDate[formatIsoDate(cursor)]) {
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
  }
  while (countByDate[formatIsoDate(cursor)]) {
    currentStreak += 1;
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
  }

  return { activeDays, totalMinutes, currentStreak, minutesByDate, countByDate };
}

export function buildStandupMessage(state: ProjectStudioState): string {
  const progress = getMilestoneProgress(state);
  const latest = [...state.checkIns].sort((a, b) => b.date.localeCompare(a.date))[0];
  const nextTask = state.tasks.find((t) => !t.done);
  const doneLine = latest
    ? latest.note
    : `Mamy ukończone ${progress.completedTasks}/${progress.totalTasks} zadań (${progress.overallPercent}%).`;
  const blockerLine = latest?.blocker.trim() ? latest.blocker.trim() : "brak blokerów";
  const nextLine = nextTask ? nextTask.title : "Podsumowanie i publikacja case study!";

  return [
    `**Daily standup — ${state.projectTitle}** (${progress.overallPercent}%)`,
    `• Wczoraj / ostatnio: ${doneLine}`,
    `• Następny krok: ${nextLine}`,
    `• Bloker: ${blockerLine}`,
  ].join("\n");
}

export function buildSquadInviteMessage(state: ProjectStudioState): string {
  const rolesText = SQUAD_ROLES.map((role) => {
    const alias = state.squad[role.id].memberAlias.trim() || "wolna rola";
    return `- ${role.title}: ${alias}`;
  }).join("\n");

  return [
    `Hej! Robimy projekt „${state.projectTitle}” w 30-dniowym sprincie (Platforma Liderzy Jutra).`,
    `Nasze role w zespole:`,
    rolesText,
    `Na start zróbmy 20-minutową rundę zespołową na ${TEENBOND_LIVE_URL} (Karty Motywatorów / Księżyc), żeby dobrze się zgrać!`,
  ].join("\n");
}

export function exportCaseStudyToMarkdown(state: ProjectStudioState): string {
  const progress = getMilestoneProgress(state);
  const stats = computeCheckInStats(state.checkIns);
  const today = new Date().toLocaleDateString("pl-PL");

  const lines: string[] = [
    `# Case Study Projektu: ${state.projectTitle}`,
    `> Przygotowano w Studio Projektów 30 Dni (Platforma Liderzy Jutra) · ${today}`,
    "",
    "## 1. Podsumowanie projektu",
    state.summary.trim() || "_Do uzupełnienia_",
    "",
    "## 2. Problem i odbiorcy",
    `- **Problem:** ${state.problem.trim() || "_Do uzupełnienia_"}`,
    `- **Grupa docelowa:** ${state.targetAudience.trim() || "_Do uzupełnienia_"}`,
    `- **Rozwiązanie / MVP:** ${state.mvpSummary.trim() || "_Do uzupełnienia_"}`,
    `- **Miernik sukcesu:** ${state.impactMetric.trim() || "_Do uzupełnienia_"}`,
    "",
    `## 3. Postęp realizacji (${progress.completedTasks}/${progress.totalTasks} zadań • ${progress.overallPercent}%)`,
    ...MILESTONES.flatMap((milestone) => {
      const mTasks = state.tasks.filter((t) => t.milestoneId === milestone.id);
      return [
        `### ${milestone.order}. ${milestone.title} (${milestone.dayRange})`,
        ...(mTasks.length > 0
          ? mTasks.map((t) => `- [${t.done ? "x" : " "}] ${t.title}`)
          : ["- Brak zadań w tym etapie."]),
        "",
      ];
    }),
    "## 4. Role w zespole",
    ...SQUAD_ROLES.map((role) => {
      const assigned = state.squad[role.id];
      const who = assigned.memberAlias.trim() || "Do przydzielenia";
      return `- **${role.title}** (${who}) — ${assigned.focusNote || role.mission}`;
    }),
    "",
    `## 5. Dziennik 30 dni (${stats.activeDays} aktywnych dni • ${stats.totalMinutes} min pracy • streak: ${stats.currentStreak})`,
    ...state.checkIns
      .slice(0, 12)
      .map(
        (c) =>
          `- **${c.date}** (${c.minutes} min): ${c.note}${c.blocker.trim() ? ` *(bloker: ${c.blocker.trim()})*` : ""}`,
      ),
    "",
    "---",
    "_Gotowe do dołączenia do wniosku stypendialnego, podsumowania Zwolnionych z Teorii lub Paszportu Lidera (/portfolio)._",
  ];

  return lines.join("\n");
}
