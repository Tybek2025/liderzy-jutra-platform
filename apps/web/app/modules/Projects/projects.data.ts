import { TRASA_CITIES } from "~/modules/Trasa/trasa.data";

export type ProjectOption = { id: string; label: string };

export const PROJECT_TYPES: readonly ProjectOption[] = [
  { id: "startup", label: "Startup" },
  { id: "zwolnieni-z-teorii", label: "Zwolnieni z Teorii" },
  { id: "ai-prototyp", label: "Prototyp AI" },
  { id: "akcja-spoleczna", label: "Akcja społeczna" },
  { id: "aplikacja", label: "Aplikacja / strona" },
  { id: "inne", label: "Inny projekt" },
];

export const PROJECT_STAGES: readonly ProjectOption[] = [
  { id: "pomysl", label: "Pomysł" },
  { id: "prototyp", label: "Prototyp" },
  { id: "mvp", label: "MVP" },
  { id: "testy", label: "Testy z użytkownikami" },
];

export const PROJECT_MODES: readonly ProjectOption[] = [
  { id: "online", label: "Online" },
  { id: "stacjonarnie", label: "Stacjonarnie" },
];

export const PROJECT_HOURS: readonly ProjectOption[] = [
  { id: "1-3", label: "1–3 h / tydz." },
  { id: "3-5", label: "3–5 h / tydz." },
  { id: "5-10", label: "5–10 h / tydz." },
  { id: "10+", label: "10+ h / tydz." },
];

export const PROJECT_ROLES: readonly string[] = [
  "Programista",
  "Grafik / UI-UX",
  "Marketing / Social media",
  "Pitch / Wystąpienia",
  "Badania / Research",
  "Organizator / Lider",
  "Copywriter",
  "Video / Montaż",
  "Finanse / Biznes plan",
];

export const PROJECT_CITIES: readonly string[] = TRASA_CITIES.map((city) => city.city);

export const PROJECT_ONE_LINER_MAX = 140;
export const PROJECT_MIN_TEAM_SIZE = 2;
export const PROJECT_MAX_TEAM_SIZE = 6;

export const PROJECT_LEGAL_BANNER =
  "Tablica projektów edukacyjnych — platforma nie jest pośrednikiem pracy i nie odpowiada za ustalenia między uczestnikami. Zakaz ofert zarobkowych, krypto i MLM. Osoby <18 lat do działań komercyjnych potrzebują zgody rodzica.";

export const PROJECT_REPORT_REASONS: readonly string[] = [
  "Oferta pracy lub zarobkowa",
  "Krypto / MLM / oszustwo",
  "Dane osobowe lub nękanie",
  "Nieodpowiednia treść",
  "Spam",
];

function findLabel(options: readonly ProjectOption[], id: string): string {
  return options.find((option) => option.id === id)?.label ?? id;
}

export function getProjectTypeLabel(id: string): string {
  return findLabel(PROJECT_TYPES, id);
}

export function getProjectStageLabel(id: string): string {
  return findLabel(PROJECT_STAGES, id);
}

export function getProjectModeLabel(id: string): string {
  return findLabel(PROJECT_MODES, id);
}

export function getProjectHoursLabel(id: string): string {
  return findLabel(PROJECT_HOURS, id);
}
