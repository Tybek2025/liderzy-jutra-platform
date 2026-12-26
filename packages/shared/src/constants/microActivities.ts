export const MICRO_ACTIVITY_TYPES = {
  STORY_DECK: "story_deck",
  DILEMMA_SWIPE: "dilemma_swipe",
  CHAT_SCENARIO: "chat_scenario",
  FACT_CHECK: "fact_check",
  DOCUMENT_AUDITOR: "document_auditor",
  ERROR_HUNTER: "error_hunter",
  CONNECTIONS_MATRIX: "connections_matrix",
  ALWAYS_SOMETIMES_NEVER: "always_sometimes_never",
} as const;

export type MicroActivityType =
  (typeof MICRO_ACTIVITY_TYPES)[keyof typeof MICRO_ACTIVITY_TYPES];

// ============================================================================
// 1. Story Deck (#1 Wizualna Talia Opowieści)
// ============================================================================
export interface StoryDeckMicroCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StoryDeckCard {
  id: string;
  badge?: string;
  emoji?: string;
  accentColor?: string;
  title: string;
  body: string;
  bullets?: string[];
  takeaway?: string;
  audioUrl?: string;
  microCheck?: StoryDeckMicroCheck;
}

export interface StoryDeckConfig {
  activityType: typeof MICRO_ACTIVITY_TYPES.STORY_DECK;
  subtitle?: string;
  estimatedMinutes?: number;
  cards: StoryDeckCard[];
}

// ============================================================================
// 2. Dilemma Swipe (#2 Karty Dylematów Swipe — Reigns)
// ============================================================================
export interface DilemmaMeter {
  id: string;
  label: string;
  emoji: string;
  initialValue: number;
}

export interface DilemmaChoice {
  label: string;
  effects: Record<string, number>;
  consequence: string;
}

export interface DilemmaCard {
  id: string;
  speaker: string;
  role?: string;
  emoji?: string;
  situation: string;
  leftChoice: DilemmaChoice;
  rightChoice: DilemmaChoice;
}

export interface DilemmaSwipeConfig {
  activityType: typeof MICRO_ACTIVITY_TYPES.DILEMMA_SWIPE;
  intro: string;
  estimatedMinutes?: number;
  meters: DilemmaMeter[];
  cards: DilemmaCard[];
  summaryTitle?: string;
}

// ============================================================================
// 3. Chat Scenario (#7/#8/#9 Fikcyjny Czat + Branch & Bottleneck + Fail-Forward)
// ============================================================================
export interface ChatCharacter {
  id: string;
  name: string;
  role: string;
  avatarEmoji: string;
}

export interface ChatMessageItem {
  senderId: string;
  text: string;
  tag?: string;
}

export interface ChatChoiceItem {
  id: string;
  label: string;
  nextNodeId?: string;
  isMistake?: boolean;
  mistakeFeedback?: string;
  setFlags?: string[];
  requiredFlags?: string[];
}

export interface ChatNode {
  id: string;
  messages: ChatMessageItem[];
  choices?: ChatChoiceItem[];
  isEnding?: boolean;
  endingTitle?: string;
  endingSummary?: string;
  endingBadge?: string;
}

export interface ChatScenarioConfig {
  activityType: typeof MICRO_ACTIVITY_TYPES.CHAT_SCENARIO;
  channelName: string;
  intro: string;
  estimatedMinutes?: number;
  characters: ChatCharacter[];
  startNodeId: string;
  nodes: ChatNode[];
}

// ============================================================================
// 4. Fact Check (#32/#33 Zdemaskuj Halucynację AI / Feed Fact-Check)
// ============================================================================
export interface FactCheckSegment {
  id: string;
  text: string;
  isSuspicious: boolean;
  issueLabel?: string;
  correction?: string;
  explanation?: string;
}

export interface FactCheckSource {
  title: string;
  snippet: string;
}

export interface FactCheckItem {
  id: string;
  headerTitle: string;
  headerMeta: string;
  promptOrContext: string;
  segments: FactCheckSegment[];
  sources: FactCheckSource[];
  fallacyQuestion?: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface FactCheckConfig {
  activityType: typeof MICRO_ACTIVITY_TYPES.FACT_CHECK;
  mode: "ai_hallucination" | "social_feed";
  intro: string;
  estimatedMinutes?: number;
  items: FactCheckItem[];
}

// ============================================================================
// 5. Document Auditor (#22 Audytor Dokumentów — Papers, Please)
// ============================================================================
export interface AuditorRule {
  id: string;
  code: string;
  text: string;
}

export interface AuditorCaseField {
  label: string;
  value: string;
}

export interface AuditorCase {
  id: string;
  title: string;
  subtitle?: string;
  fields: AuditorCaseField[];
  isValid: boolean;
  violatedRuleId?: string;
  explanation: string;
}

export interface DocumentAuditorConfig {
  activityType: typeof MICRO_ACTIVITY_TYPES.DOCUMENT_AUDITOR;
  intro: string;
  estimatedMinutes?: number;
  rules: AuditorRule[];
  cases: AuditorCase[];
}

// ============================================================================
// 6. Error Hunter (#20/#23 Znajdź i Napraw Błąd / Korektor Wywodu)
// ============================================================================
export interface ErrorHunterLine {
  id: string;
  text: string;
  isError: boolean;
}

export interface ErrorHunterFixOption {
  id: string;
  label: string;
  isCorrect: boolean;
  explanation: string;
}

export interface ErrorHunterChallenge {
  id: string;
  title: string;
  context: string;
  lines: ErrorHunterLine[];
  hintAfterFirstMiss: string;
  fixQuestion: string;
  fixOptions: ErrorHunterFixOption[];
}

export interface ErrorHunterConfig {
  activityType: typeof MICRO_ACTIVITY_TYPES.ERROR_HUNTER;
  intro: string;
  estimatedMinutes?: number;
  challenges: ErrorHunterChallenge[];
}

// ============================================================================
// 7. Connections Matrix (#6 Macierz Skojarzeń 4×4)
// ============================================================================
export interface ConnectionsGroup {
  id: string;
  title: string;
  difficulty: 1 | 2 | 3 | 4;
  explanation: string;
  items: [string, string, string, string];
}

export interface ConnectionsMatrixConfig {
  activityType: typeof MICRO_ACTIVITY_TYPES.CONNECTIONS_MATRIX;
  intro: string;
  estimatedMinutes?: number;
  maxMistakes?: number;
  groups: ConnectionsGroup[];
}

// ============================================================================
// 8. Always / Sometimes / Never (#5 Sortownik „Zawsze – Czasem – Nigdy”)
// ============================================================================
export type AlwaysSometimesNeverBucket = "always" | "sometimes" | "never";

export interface AlwaysSometimesNeverStatement {
  id: string;
  text: string;
  correctBucket: AlwaysSometimesNeverBucket;
  explanation: string;
  conditionPrompt?: string;
  conditionOptions?: string[];
  correctConditionIndex?: number;
}

export interface AlwaysSometimesNeverConfig {
  activityType: typeof MICRO_ACTIVITY_TYPES.ALWAYS_SOMETIMES_NEVER;
  intro: string;
  estimatedMinutes?: number;
  statements: AlwaysSometimesNeverStatement[];
}

// ============================================================================
// Discriminated Union + Interactive Checkpoints (Wideo/Audio)
// ============================================================================
export type MicroActivityConfig =
  | StoryDeckConfig
  | DilemmaSwipeConfig
  | ChatScenarioConfig
  | FactCheckConfig
  | DocumentAuditorConfig
  | ErrorHunterConfig
  | ConnectionsMatrixConfig
  | AlwaysSometimesNeverConfig;

export interface InteractiveCheckpoint {
  id: string;
  timestampSec: number;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

// ============================================================================
// Validation (Zero-dependency, deterministic)
// ============================================================================
export interface ValidationResult<T> {
  valid: boolean;
  errors: string[];
  data?: T;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isNonEmptyString = (v: unknown): v is string =>
  typeof v === "string" && v.trim().length > 0;

export function validateMicroActivityConfig(
  raw: unknown,
): ValidationResult<MicroActivityConfig> {
  const errors: string[] = [];

  if (!isRecord(raw)) {
    return { valid: false, errors: ["Konfiguracja musi być obiektem JSON."] };
  }

  const activityType = raw.activityType;
  if (
    !isNonEmptyString(activityType) ||
    !(Object.values(MICRO_ACTIVITY_TYPES) as string[]).includes(activityType)
  ) {
    return {
      valid: false,
      errors: [
        `Nieprawidłowy activityType. Dozwolone: ${Object.values(MICRO_ACTIVITY_TYPES).join(", ")}.`,
      ],
    };
  }

  switch (activityType as MicroActivityType) {
    case MICRO_ACTIVITY_TYPES.STORY_DECK: {
      if (!Array.isArray(raw.cards) || raw.cards.length === 0) {
        errors.push("Pole 'cards' musi być niepustą tablicą kart.");
      } else {
        raw.cards.forEach((card, i) => {
          if (!isRecord(card)) {
            errors.push(`Karta #${i + 1} musi być obiektem.`);
            return;
          }
          if (!isNonEmptyString(card.id)) errors.push(`Karta #${i + 1}: brak 'id'.`);
          if (!isNonEmptyString(card.title)) errors.push(`Karta #${i + 1}: brak 'title'.`);
          if (!isNonEmptyString(card.body)) errors.push(`Karta #${i + 1}: brak 'body'.`);
          if (card.microCheck !== undefined) {
            const mc = card.microCheck;
            if (!isRecord(mc)) {
              errors.push(`Karta #${i + 1}: 'microCheck' musi być obiektem.`);
            } else {
              if (!isNonEmptyString(mc.question))
                errors.push(`Karta #${i + 1}: microCheck wymaga 'question'.`);
              if (!Array.isArray(mc.options) || mc.options.length < 2)
                errors.push(`Karta #${i + 1}: microCheck wymaga min. 2 opcji.`);
              else if (
                typeof mc.correctIndex !== "number" ||
                mc.correctIndex < 0 ||
                mc.correctIndex >= mc.options.length
              ) {
                errors.push(`Karta #${i + 1}: nieprawidłowy 'correctIndex' w microCheck.`);
              }
              if (!isNonEmptyString(mc.explanation))
                errors.push(`Karta #${i + 1}: microCheck wymaga 'explanation'.`);
            }
          }
        });
      }
      break;
    }

    case MICRO_ACTIVITY_TYPES.DILEMMA_SWIPE: {
      if (!isNonEmptyString(raw.intro)) errors.push("Brak pola 'intro'.");
      if (!Array.isArray(raw.meters) || raw.meters.length < 2) {
        errors.push("Pole 'meters' musi zawierać min. 2 wskaźniki.");
      }
      const meterIds = new Set<string>();
      if (Array.isArray(raw.meters)) {
        raw.meters.forEach((m, i) => {
          if (!isRecord(m) || !isNonEmptyString(m.id) || !isNonEmptyString(m.label)) {
            errors.push(`Wskaźnik #${i + 1}: wymaga 'id' i 'label'.`);
          } else {
            meterIds.add(m.id);
          }
        });
      }
      if (!Array.isArray(raw.cards) || raw.cards.length === 0) {
        errors.push("Pole 'cards' musi być niepustą tablicą dylematów.");
      } else {
        raw.cards.forEach((c, i) => {
          if (!isRecord(c)) {
            errors.push(`Karta dylematu #${i + 1} musi być obiektem.`);
            return;
          }
          if (!isNonEmptyString(c.id)) errors.push(`Karta #${i + 1}: brak 'id'.`);
          if (!isNonEmptyString(c.situation)) errors.push(`Karta #${i + 1}: brak 'situation'.`);
          for (const side of ["leftChoice", "rightChoice"] as const) {
            const ch = c[side];
            if (!isRecord(ch) || !isNonEmptyString(ch.label) || !isNonEmptyString(ch.consequence)) {
              errors.push(`Karta #${i + 1}: '${side}' wymaga 'label' i 'consequence'.`);
            } else if (!isRecord(ch.effects)) {
              errors.push(`Karta #${i + 1}: '${side}.effects' musi być obiektem.`);
            }
          }
        });
      }
      break;
    }

    case MICRO_ACTIVITY_TYPES.CHAT_SCENARIO: {
      if (!isNonEmptyString(raw.channelName)) errors.push("Brak pola 'channelName'.");
      if (!isNonEmptyString(raw.intro)) errors.push("Brak pola 'intro'.");
      if (!Array.isArray(raw.characters) || raw.characters.length === 0) {
        errors.push("Pole 'characters' musi zawierać min. 1 postać.");
      }
      if (!Array.isArray(raw.nodes) || raw.nodes.length === 0) {
        errors.push("Pole 'nodes' musi zawierać min. 1 węzeł.");
      } else {
        const nodeIds = new Set<string>();
        raw.nodes.forEach((n, i) => {
          if (isRecord(n) && isNonEmptyString(n.id)) nodeIds.add(n.id);
          else errors.push(`Węzeł #${i + 1}: brak 'id'.`);
        });
        if (!isNonEmptyString(raw.startNodeId) || !nodeIds.has(raw.startNodeId)) {
          errors.push(`'startNodeId' (${String(raw.startNodeId)}) nie wskazuje istniejącego węzła.`);
        }
        raw.nodes.forEach((n, i) => {
          if (!isRecord(n)) return;
          if (!Array.isArray(n.messages) || n.messages.length === 0) {
            errors.push(`Węzeł '${String(n.id ?? i + 1)}': wymaga min. 1 wiadomości.`);
          }
          if (Array.isArray(n.choices)) {
            n.choices.forEach((ch, ci) => {
              if (!isRecord(ch) || !isNonEmptyString(ch.id) || !isNonEmptyString(ch.label)) {
                errors.push(`Węzeł '${String(n.id)}', wybór #${ci + 1}: wymaga 'id' i 'label'.`);
                return;
              }
              if (ch.nextNodeId !== undefined && (!isNonEmptyString(ch.nextNodeId) || !nodeIds.has(ch.nextNodeId))) {
                errors.push(
                  `Węzeł '${String(n.id)}', wybór '${ch.id}': 'nextNodeId' (${String(ch.nextNodeId)}) nie istnieje.`,
                );
              }
              if (!ch.isMistake && !ch.nextNodeId && !n.isEnding) {
                errors.push(
                  `Węzeł '${String(n.id)}', wybór '${ch.id}': poprawny wybór musi mieć 'nextNodeId'.`,
                );
              }
            });
          } else if (!n.isEnding) {
            errors.push(
              `Węzeł '${String(n.id)}': musi być zakończeniem (isEnding: true) albo mieć wybory.`,
            );
          }
        });
      }
      break;
    }

    case MICRO_ACTIVITY_TYPES.FACT_CHECK: {
      if (raw.mode !== "ai_hallucination" && raw.mode !== "social_feed") {
        errors.push("Pole 'mode' musi mieć wartość 'ai_hallucination' lub 'social_feed'.");
      }
      if (!isNonEmptyString(raw.intro)) errors.push("Brak pola 'intro'.");
      if (!Array.isArray(raw.items) || raw.items.length === 0) {
        errors.push("Pole 'items' musi zawierać min. 1 wpis do sprawdzenia.");
      } else {
        raw.items.forEach((item, i) => {
          if (!isRecord(item)) {
            errors.push(`Wpis #${i + 1} musi być obiektem.`);
            return;
          }
          if (!isNonEmptyString(item.id) || !isNonEmptyString(item.headerTitle)) {
            errors.push(`Wpis #${i + 1}: wymaga 'id' i 'headerTitle'.`);
          }
          if (!Array.isArray(item.segments) || item.segments.length === 0) {
            errors.push(`Wpis #${i + 1}: wymaga niepustej tablicy 'segments'.`);
          } else if (!item.segments.some((s) => isRecord(s) && s.isSuspicious === true)) {
            errors.push(`Wpis #${i + 1}: musi zawierać min. 1 podejrzany segment (isSuspicious: true).`);
          }
          if (!Array.isArray(item.sources) || item.sources.length === 0) {
            errors.push(`Wpis #${i + 1}: wymaga min. 1 źródła w 'sources'.`);
          }
          if (item.fallacyQuestion !== undefined) {
            const fq = item.fallacyQuestion;
            if (
              !isRecord(fq) ||
              !isNonEmptyString(fq.question) ||
              !Array.isArray(fq.options) ||
              fq.options.length < 2 ||
              typeof fq.correctIndex !== "number" ||
              fq.correctIndex < 0 ||
              fq.correctIndex >= fq.options.length
            ) {
              errors.push(`Wpis #${i + 1}: nieprawidłowe pole 'fallacyQuestion'.`);
            }
          }
        });
      }
      break;
    }

    case MICRO_ACTIVITY_TYPES.DOCUMENT_AUDITOR: {
      if (!isNonEmptyString(raw.intro)) errors.push("Brak pola 'intro'.");
      if (!Array.isArray(raw.rules) || raw.rules.length === 0) {
        errors.push("Pole 'rules' musi zawierać min. 1 regułę.");
      }
      const ruleIds = new Set<string>();
      if (Array.isArray(raw.rules)) {
        raw.rules.forEach((r, i) => {
          if (!isRecord(r) || !isNonEmptyString(r.id) || !isNonEmptyString(r.code) || !isNonEmptyString(r.text)) {
            errors.push(`Reguła #${i + 1}: wymaga 'id', 'code' i 'text'.`);
          } else {
            ruleIds.add(r.id);
          }
        });
      }
      if (!Array.isArray(raw.cases) || raw.cases.length === 0) {
        errors.push("Pole 'cases' musi zawierać min. 1 przypadek do audytu.");
      } else {
        raw.cases.forEach((c, i) => {
          if (!isRecord(c) || !isNonEmptyString(c.id) || !isNonEmptyString(c.title)) {
            errors.push(`Przypadek #${i + 1}: wymaga 'id' i 'title'.`);
            return;
          }
          if (typeof c.isValid !== "boolean") {
            errors.push(`Przypadek #${i + 1}: wymaga logicznego pola 'isValid'.`);
          }
          if (c.isValid === false) {
            if (!isNonEmptyString(c.violatedRuleId) || !ruleIds.has(c.violatedRuleId)) {
              errors.push(
                `Przypadek #${i + 1}: odrzucony przypadek musi wskazywać istniejące 'violatedRuleId'.`,
              );
            }
          }
          if (!isNonEmptyString(c.explanation)) {
            errors.push(`Przypadek #${i + 1}: wymaga 'explanation'.`);
          }
        });
      }
      break;
    }

    case MICRO_ACTIVITY_TYPES.ERROR_HUNTER: {
      if (!isNonEmptyString(raw.intro)) errors.push("Brak pola 'intro'.");
      if (!Array.isArray(raw.challenges) || raw.challenges.length === 0) {
        errors.push("Pole 'challenges' musi zawierać min. 1 wyzwanie.");
      } else {
        raw.challenges.forEach((ch, i) => {
          if (!isRecord(ch) || !isNonEmptyString(ch.id) || !isNonEmptyString(ch.title)) {
            errors.push(`Wyzwanie #${i + 1}: wymaga 'id' i 'title'.`);
            return;
          }
          if (!Array.isArray(ch.lines) || ch.lines.length < 2) {
            errors.push(`Wyzwanie #${i + 1}: wymaga min. 2 linii w 'lines'.`);
          } else if (!ch.lines.some((l) => isRecord(l) && l.isError === true)) {
            errors.push(`Wyzwanie #${i + 1}: musi zawierać min. 1 błędną linię (isError: true).`);
          }
          if (!Array.isArray(ch.fixOptions) || ch.fixOptions.length < 2) {
            errors.push(`Wyzwanie #${i + 1}: wymaga min. 2 opcji poprawki w 'fixOptions'.`);
          } else if (!ch.fixOptions.some((o) => isRecord(o) && o.isCorrect === true)) {
            errors.push(`Wyzwanie #${i + 1}: musi zawierać min. 1 poprawną poprawkę (isCorrect: true).`);
          }
        });
      }
      break;
    }

    case MICRO_ACTIVITY_TYPES.CONNECTIONS_MATRIX: {
      if (!isNonEmptyString(raw.intro)) errors.push("Brak pola 'intro'.");
      if (!Array.isArray(raw.groups) || raw.groups.length !== 4) {
        errors.push("Macierz 4×4 musi zawierać dokładnie 4 grupy w 'groups'.");
      } else {
        raw.groups.forEach((g, i) => {
          if (!isRecord(g) || !isNonEmptyString(g.id) || !isNonEmptyString(g.title)) {
            errors.push(`Grupa #${i + 1}: wymaga 'id' i 'title'.`);
            return;
          }
          if (!Array.isArray(g.items) || g.items.length !== 4 || !g.items.every(isNonEmptyString)) {
            errors.push(`Grupa '${g.title}': musi zawierać dokładnie 4 niepuste elementy w 'items'.`);
          }
        });
      }
      break;
    }

    case MICRO_ACTIVITY_TYPES.ALWAYS_SOMETIMES_NEVER: {
      if (!isNonEmptyString(raw.intro)) errors.push("Brak pola 'intro'.");
      if (!Array.isArray(raw.statements) || raw.statements.length === 0) {
        errors.push("Pole 'statements' musi zawierać min. 1 twierdzenie.");
      } else {
        raw.statements.forEach((s, i) => {
          if (!isRecord(s) || !isNonEmptyString(s.id) || !isNonEmptyString(s.text)) {
            errors.push(`Twierdzenie #${i + 1}: wymaga 'id' i 'text'.`);
            return;
          }
          if (s.correctBucket !== "always" && s.correctBucket !== "sometimes" && s.correctBucket !== "never") {
            errors.push(`Twierdzenie #${i + 1}: 'correctBucket' musi być 'always', 'sometimes' lub 'never'.`);
          }
          if (
            s.correctBucket === "sometimes" &&
            s.conditionOptions !== undefined &&
            (!Array.isArray(s.conditionOptions) ||
              typeof s.correctConditionIndex !== "number" ||
              s.correctConditionIndex < 0 ||
              s.correctConditionIndex >= s.conditionOptions.length)
          ) {
            errors.push(`Twierdzenie #${i + 1}: nieprawidłowy 'correctConditionIndex' dla warunku 'czasem'.`);
          }
          if (!isNonEmptyString(s.explanation)) {
            errors.push(`Twierdzenie #${i + 1}: wymaga 'explanation'.`);
          }
        });
      }
      break;
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: [], data: raw as unknown as MicroActivityConfig };
}

export function validateInteractiveCheckpoints(
  raw: unknown,
): ValidationResult<InteractiveCheckpoint[]> {
  if (!Array.isArray(raw)) {
    return { valid: false, errors: ["Lista punktów kontrolnych musi być tablicą JSON."] };
  }
  const errors: string[] = [];
  raw.forEach((cp, i) => {
    if (!isRecord(cp)) {
      errors.push(`Punkt #${i + 1} musi być obiektem.`);
      return;
    }
    if (!isNonEmptyString(cp.id)) errors.push(`Punkt #${i + 1}: brak 'id'.`);
    if (typeof cp.timestampSec !== "number" || cp.timestampSec < 0) {
      errors.push(`Punkt #${i + 1}: 'timestampSec' musi być liczbą >= 0.`);
    }
    if (!isNonEmptyString(cp.question)) errors.push(`Punkt #${i + 1}: brak 'question'.`);
    if (!Array.isArray(cp.options) || cp.options.length < 2) {
      errors.push(`Punkt #${i + 1}: wymaga min. 2 opcji w 'options'.`);
    } else if (
      typeof cp.correctOptionIndex !== "number" ||
      cp.correctOptionIndex < 0 ||
      cp.correctOptionIndex >= cp.options.length
    ) {
      errors.push(`Punkt #${i + 1}: nieprawidłowy 'correctOptionIndex'.`);
    }
    if (!isNonEmptyString(cp.explanation)) errors.push(`Punkt #${i + 1}: brak 'explanation'.`);
  });

  if (errors.length > 0) {
    return { valid: false, errors };
  }
  return { valid: true, errors: [], data: raw as InteractiveCheckpoint[] };
}

// ============================================================================
// Metadata, Default Templates & "Bring Your Own AI" Prompts
// ============================================================================
export interface MicroActivityMeta {
  type: MicroActivityType;
  label: string;
  shortLabel: string;
  tagline: string;
  description: string;
  iconName: string;
  estimatedMinutes: number;
  byoAiPrompt: string;
  defaultConfig: MicroActivityConfig;
}

export const INTERACTIVE_CHECKPOINTS_BYO_AI_PROMPT = `Wygeneruj tablicę JSON z 3 punktami kontrolnymi (pauza predykcyjna) do lekcji wideo/audio lub artykułu dla młodzieży (14–19 lat).
Temat lekcji: [WPISZ TEMAT]

Zwróć WYŁĄCZNIE poprawny JSON w tym schemacie:
[
  {
    "id": "cp-1",
    "timestampSec": 45,
    "question": "Co wydarzy się dalej / która decyzja jest lepsza?",
    "options": ["Opcja A", "Opcja B", "Opcja C"],
    "correctOptionIndex": 1,
    "explanation": "Krótkie, konkretne wyjaśnienie w 1–2 zdaniach."
  }
]`;

export const MICRO_ACTIVITY_META: Record<MicroActivityType, MicroActivityMeta> = {
  [MICRO_ACTIVITY_TYPES.STORY_DECK]: {
    type: MICRO_ACTIVITY_TYPES.STORY_DECK,
    label: "Wizualna Talia Opowieści",
    shortLabel: "Talia Stories",
    tagline: "Pionowe karty w stylu Imprint + mikro-pytania",
    description:
      "6–8 dynamicznych kart z jedną klarowną myślą, punktami i pytaniem sprawdzającym co kilka kart.",
    iconName: "Layers",
    estimatedMinutes: 3,
    byoAiPrompt: `Stwórz JSON dla mikroaktywności typu "story_deck" (Wizualna Talia Opowieści dla młodzieży 14–19 lat, styl Imprint).
Temat: [WPISZ TEMAT]
Wymagania: 6 kart po polsku, max 35 słów w "body", dodaj "microCheck" w 2 wybranych kartach.
Zwróć WYŁĄCZNIE poprawny JSON:
{
  "activityType": "story_deck",
  "subtitle": "Krótki podtytuł",
  "estimatedMinutes": 3,
  "cards": [
    {
      "id": "c1",
      "badge": "Krok 1/6",
      "emoji": "💡",
      "accentColor": "#6C5CFF",
      "title": "Mocny nagłówek",
      "body": "Jedna klarowna myśl.",
      "bullets": ["Punkt 1", "Punkt 2"],
      "takeaway": "Wniosek do zapamiętania",
      "microCheck": {
        "question": "Krótkie pytanie?",
        "options": ["A", "B", "C"],
        "correctIndex": 0,
        "explanation": "Dlaczego A jest poprawne."
      }
    }
  ]
}`,
    defaultConfig: {
      activityType: "story_deck",
      subtitle: "Krótka talia wprowadzająca",
      estimatedMinutes: 3,
      cards: [
        {
          id: "c1",
          badge: "Karta 1/2",
          emoji: "🚀",
          accentColor: "#6C5CFF",
          title: "Zacznij od konkretu",
          body: "Każda karta przekazuje jedną kompletną myśl bez ściany tekstu.",
          bullets: ["Krótkie zdania", "Konkretny przykład"],
          takeaway: "Mniej tekstu = wyższe zapamiętanie.",
        },
        {
          id: "c2",
          badge: "Karta 2/2",
          emoji: "🧠",
          accentColor: "#FFA6CC",
          title: "Sprawdź w działaniu",
          body: "Co 2–3 karty wstaw mikro-pytanie, które zmusza do decyzji.",
          microCheck: {
            question: "Co najlepiej wzmacnia zapamiętywanie?",
            options: ["Ponowne czytanie", "Aktywne przywoływanie i decyzja", "Highlightowanie wszystkiego"],
            correctIndex: 1,
            explanation: "Efekt testowania znacznie przewyższa bierne powtarzanie.",
          },
        },
      ],
    },
  },
  [MICRO_ACTIVITY_TYPES.DILEMMA_SWIPE]: {
    type: MICRO_ACTIVITY_TYPES.DILEMMA_SWIPE,
    label: "Karty Dylematów Swipe",
    shortLabel: "Swipe Dylematy",
    tagline: "Mechanika decyzji Lewo/Prawo + 4 paski równowagi",
    description:
      "Uczeń przesuwa karty i balansuje 3–4 wskaźniki (np. Budżet, Zespół, Produkt, Etyka). Zero jednej słusznej odpowiedzi.",
    iconName: "ArrowLeftRight",
    estimatedMinutes: 4,
    byoAiPrompt: `Stwórz JSON dla mikroaktywności typu "dilemma_swipe" (styl gry Reigns dla młodzieży 14–19 lat).
Temat: [WPISZ TEMAT]
Wymagania: 4 paski równowagi ("meters", initialValue 50), 6–8 kart z realnymi kompromisami (wartości zmian od -25 do +25).
Zwróć WYŁĄCZNIE poprawny JSON:
{
  "activityType": "dilemma_swipe",
  "intro": "Krótkie wprowadzenie do roli gracza.",
  "estimatedMinutes": 4,
  "meters": [
    { "id": "cash", "label": "Budżet", "emoji": "💰", "initialValue": 50 },
    { "id": "product", "label": "Produkt", "emoji": "🛠️", "initialValue": 50 },
    { "id": "team", "label": "Zespół", "emoji": "🤝", "initialValue": 50 },
    { "id": "ethics", "label": "Wiarygodność", "emoji": "⚖️", "initialValue": 50 }
  ],
  "cards": [
    {
      "id": "d1",
      "speaker": "Anna",
      "role": "Współzałożycielka",
      "emoji": "👩‍💻",
      "situation": "Opis dylematu w 1–2 zdaniach.",
      "leftChoice": {
        "label": "Opcja w lewo",
        "effects": { "cash": 15, "product": -10, "team": 0, "ethics": -5 },
        "consequence": "Co się wydarzyło po decyzji."
      },
      "rightChoice": {
        "label": "Opcja w prawo",
        "effects": { "cash": -15, "product": 15, "team": 10, "ethics": 5 },
        "consequence": "Co się wydarzyło po decyzji."
      }
    }
  ]
}`,
    defaultConfig: {
      activityType: "dilemma_swipe",
      intro: "Balansuj 4 kluczowe wskaźniki. Każda decyzja ma swoją cenę.",
      estimatedMinutes: 3,
      meters: [
        { id: "cash", label: "Budżet", emoji: "💰", initialValue: 50 },
        { id: "product", label: "Produkt", emoji: "🛠️", initialValue: 50 },
        { id: "team", label: "Zespół", emoji: "🤝", initialValue: 50 },
        { id: "trust", label: "Zaufanie", emoji: "⭐", initialValue: 50 },
      ],
      cards: [
        {
          id: "d1",
          speaker: "Kasia",
          role: "Marketing",
          emoji: "📣",
          situation: "Influencer chce 50% naszego budżetu za jedną rolkę jeszcze przed premierą.",
          leftChoice: {
            label: "Wchodzimy w to",
            effects: { cash: -20, trust: 10, product: -10, team: 0 },
            consequence: "Zasięg wystrzelił, ale brakuje środków na poprawki produktu.",
          },
          rightChoice: {
            label: "Najpierw testy MVP",
            effects: { cash: 10, product: 15, trust: -5, team: 5 },
            consequence: "Produkt jest stabilniejszy, choć premiera zaczęła się ciszej.",
          },
        },
      ],
    },
  },
  [MICRO_ACTIVITY_TYPES.CHAT_SCENARIO]: {
    type: MICRO_ACTIVITY_TYPES.CHAT_SCENARIO,
    label: "Fikcyjny Czat & Scenariusz",
    shortLabel: "Czat Scenariusz",
    tagline: "Branch & Bottleneck + Fail-Forward bez kosztów AI",
    description:
      "Realistyczna rozmowa w stylu komunikatora z flagami stanu, bezpiecznym cofaniem po błędzie i różnymi zakończeniami.",
    iconName: "MessageSquare",
    estimatedMinutes: 4,
    byoAiPrompt: `Stwórz JSON dla mikroaktywności typu "chat_scenario" (Fikcyjny Czat w strukturze Branch & Bottleneck + Fail-Forward).
Temat: [WPISZ TEMAT]
Wymagania: 2–3 postacie, 4–5 węzłów, błędy mają "isMistake": true i "mistakeFeedback" (bez utraty wątku), użyj "setFlags" i min. 1 zakończenia ("isEnding": true).
Zwróć WYŁĄCZNIE poprawny JSON:
{
  "activityType": "chat_scenario",
  "channelName": "#rozmowa-projektowa",
  "intro": "Krótki opis sytuacji.",
  "estimatedMinutes": 4,
  "characters": [
    { "id": "marta", "name": "Marta", "role": "Mentor", "avatarEmoji": "🧑‍💼" }
  ],
  "startNodeId": "n1",
  "nodes": [
    {
      "id": "n1",
      "messages": [{ "senderId": "marta", "text": "Wiadomość startowa..." }],
      "choices": [
        { "id": "c1", "label": "Dobra odpowiedź", "nextNodeId": "end", "setFlags": ["konkret"] },
        { "id": "c2", "label": "Błędna odpowiedź", "isMistake": true, "mistakeFeedback": "Dlaczego warto inaczej." }
      ]
    },
    {
      "id": "end",
      "isEnding": true,
      "endingTitle": "Świetna rozmowa!",
      "endingSummary": "Podsumowanie decyzji.",
      "endingBadge": "Gotowy do działania",
      "messages": [{ "senderId": "marta", "text": "Gratulacje, mamy plan." }]
    }
  ]
}`,
    defaultConfig: {
      activityType: "chat_scenario",
      channelName: "#projekt-start",
      intro: "Wybieraj odpowiedzi w rozmowie i sprawdź ich konsekwencje.",
      estimatedMinutes: 3,
      characters: [
        { id: "mentor", name: "Marta", role: "Inwestorka", avatarEmoji: "🧑‍💼" },
      ],
      startNodeId: "start",
      nodes: [
        {
          id: "start",
          messages: [
            { senderId: "mentor", text: "Hej! Masz 20 sekund: jaki konkretny problem rozwiązuje Twój projekt?" },
          ],
          choices: [
            {
              id: "c-good",
              label: "Uczniowie tracą 4h/tydz. na szukanie notatek — łączymy je w 1 wyszukiwarkę.",
              nextNodeId: "end",
              setFlags: ["konkret"],
            },
            {
              id: "c-bad",
              label: "To rewolucyjna platforma nowej generacji dla każdego.",
              isMistake: true,
              mistakeFeedback: "Zbyt ogólnie! Inwestor chce usłyszeć konkretnego użytkownika i mierzalny ból.",
            },
          ],
        },
        {
          id: "end",
          isEnding: true,
          endingTitle: "Pierwsze wrażenie zaliczone",
          endingSummary: "Konkretny problem + grupa docelowa od razu otwierają drzwi do rozmowy.",
          endingBadge: "Konkretny Pitch",
          messages: [
            { senderId: "mentor", text: "Super konkret! Pokaż liczby z pierwszych testów i umawiamy call." },
          ],
        },
      ],
    },
  },
  [MICRO_ACTIVITY_TYPES.FACT_CHECK]: {
    type: MICRO_ACTIVITY_TYPES.FACT_CHECK,
    label: "Fact-Check / Halucynacja AI",
    shortLabel: "Fact-Check",
    tagline: "Zdemaskuj zmyślone fakty AI lub manipulacje w feedzie",
    description:
      "Uczeń porównuje krótki tekst (odpowiedź chatbota lub post) z 2 źródłami, klika podejrzane fragmenty i nazywa błąd.",
    iconName: "ShieldAlert",
    estimatedMinutes: 3,
    byoAiPrompt: `Stwórz JSON dla mikroaktywności typu "fact_check" (tryb "ai_hallucination" lub "social_feed").
Temat: [WPISZ TEMAT]
Wymagania: 2 wpisy, w każdym podziel tekst na "segments" (min. 2 z "isSuspicious": true) oraz dodaj 2 krótkie "sources" i opcjonalne "fallacyQuestion".
Zwróć WYŁĄCZNIE poprawny JSON:
{
  "activityType": "fact_check",
  "mode": "ai_hallucination",
  "intro": "Znajdź subtelne błędy i halucynacje na podstawie źródeł.",
  "estimatedMinutes": 3,
  "items": [
    {
      "id": "fc1",
      "headerTitle": "Odpowiedź chatbota",
      "headerMeta": "Do weryfikacji",
      "promptOrContext": "Pytanie zadane AI...",
      "segments": [
        { "id": "s1", "text": "Prawdziwe zdanie.", "isSuspicious": false },
        { "id": "s2", "text": "Zmyślony fakt lub liczba.", "isSuspicious": true, "issueLabel": "Halucynacja liczbowa", "correction": "Prawdziwa wartość", "explanation": "Wyjaśnienie ze źródła." }
      ],
      "sources": [
        { "title": "Źródło 1", "snippet": "Faktyczny cytat..." }
      ]
    }
  ]
}`,
    defaultConfig: {
      activityType: "fact_check",
      mode: "ai_hallucination",
      intro: "Kliknij podejrzane fragmenty tekstu i porównaj je ze źródłami poniżej.",
      estimatedMinutes: 3,
      items: [
        {
          id: "fc1",
          headerTitle: "Podsumowanie rynku",
          headerMeta: "Wygenerowane przez AI",
          promptOrContext: "Podaj kluczowe dane o starcie projektu edukacyjnego.",
          segments: [
            { id: "s1", text: "Przed budową produktu warto przeprowadzić wywiady problemowe z użytkownikami.", isSuspicious: false },
            {
              id: "s2",
              text: "Raport OECD 2025 dowodzi, że 98% nastolatków natychmiast płaci za aplikacje po pierwszym dniu.",
              isSuspicious: true,
              issueLabel: "Zmyślona statystyka",
              correction: "Brak takich danych — konwersja na płatny plan w aplikacjach to zwykle kilka procent.",
              explanation: "Gładko napisana liczba bez potwierdzenia w załączonym źródle.",
            },
          ],
          sources: [
            { title: "Notatka z testów rynku", snippet: "Większość aplikacji edukacyjnych ma konwersję darmowy -> płatny na poziomie 2–6%." },
          ],
        },
      ],
    },
  },
  [MICRO_ACTIVITY_TYPES.DOCUMENT_AUDITOR]: {
    type: MICRO_ACTIVITY_TYPES.DOCUMENT_AUDITOR,
    label: "Audytor Dokumentów",
    shortLabel: "Audytor",
    tagline: "3 zasady na górze + pieczęć OK / ODRZUĆ",
    description:
      "Styl Papers, Please: uczeń weryfikuje krótkie przypadki (pitch decki, konspekty, maile) i wskazuje złamaną regułę.",
    iconName: "ClipboardCheck",
    estimatedMinutes: 4,
    byoAiPrompt: `Stwórz JSON dla mikroaktywności typu "document_auditor".
Temat: [WPISZ TEMAT]
Wymagania: 3 zwięzłe reguły ("rules") oraz 4 krótkie przypadki ("cases") — po 2 poprawne (isValid: true) i 2 odrzucone (isValid: false + violatedRuleId).
Zwróć WYŁĄCZNIE poprawny JSON:
{
  "activityType": "document_auditor",
  "intro": "Zastosuj 3 reguły i zdecyduj: OK czy ODRZUĆ.",
  "estimatedMinutes": 4,
  "rules": [
    { "id": "r1", "code": "R1", "text": "Reguła 1" },
    { "id": "r2", "code": "R2", "text": "Reguła 2" },
    { "id": "r3", "code": "R3", "text": "Reguła 3" }
  ],
  "cases": [
    {
      "id": "k1",
      "title": "Przypadek 1",
      "fields": [{ "label": "Treść", "value": "Krótki przykład..." }],
      "isValid": false,
      "violatedRuleId": "r1",
      "explanation": "Dlaczego łamie R1."
    }
  ]
}`,
    defaultConfig: {
      activityType: "document_auditor",
      intro: "Postaw pieczęć OK lub ODRZUĆ i wskaż złamaną zasadę.",
      estimatedMinutes: 3,
      rules: [
        { id: "r1", code: "R1", text: "Konkretny odbiorca (nie „dla wszystkich”)." },
        { id: "r2", code: "R2", text: "Mierzalny problem lub liczba." },
        { id: "r3", code: "R3", text: "Jasne wezwanie do działania (CTA)." },
      ],
      cases: [
        {
          id: "k1",
          title: "Slajd #1 — Aplikacja do nauki",
          fields: [
            { label: "Grupa", value: "Uczniowie klas 7–8 przed E8" },
            { label: "Problem", value: "Tracą 3h tygodniowo na szukanie arkuszy" },
            { label: "CTA", value: "Zapisz się na 14-dniowy pilotaż" },
          ],
          isValid: true,
          explanation: "Spełnia wszystkie trzy zasady.",
        },
        {
          id: "k2",
          title: "Slajd #2 — Ekosystem wellness",
          fields: [
            { label: "Grupa", value: "Dla każdego człowieka na świecie" },
            { label: "Problem", value: "Ludzie chcą się czuć lepiej" },
            { label: "CTA", value: "Umów rozmowę z zespołem" },
          ],
          isValid: false,
          violatedRuleId: "r1",
          explanation: "Grupa docelowa „dla każdego” narusza zasadę R1.",
        },
      ],
    },
  },
  [MICRO_ACTIVITY_TYPES.ERROR_HUNTER]: {
    type: MICRO_ACTIVITY_TYPES.ERROR_HUNTER,
    label: "Znajdź i Napraw Błąd",
    shortLabel: "Znajdź Błąd",
    tagline: "Diagnoza błędnego przykładu + progresywna podpowiedź",
    description:
      "Uczeń wciela się w recenzenta: klika wadliwą linijkę, w razie potrzeby dostaje podpowiedź i wybiera poprawkę.",
    iconName: "SearchCheck",
    estimatedMinutes: 3,
    byoAiPrompt: `Stwórz JSON dla mikroaktywności typu "error_hunter".
Temat: [WPISZ TEMAT]
Wymagania: 2 wyzwania, każde ma 4 krótkie linijki ("lines", dokładnie 1 z "isError": true), "hintAfterFirstMiss" oraz 3 "fixOptions" (1 poprawna).
Zwróć WYŁĄCZNIE poprawny JSON:
{
  "activityType": "error_hunter",
  "intro": "Kliknij błędną linijkę i wybierz najlepszą poprawkę.",
  "estimatedMinutes": 3,
  "challenges": [
    {
      "id": "e1",
      "title": "Tytuł przykładu",
      "context": "Krótki kontekst zadania.",
      "lines": [
        { "id": "l1", "text": "Linia 1...", "isError": false },
        { "id": "l2", "text": "Błędna linia 2...", "isError": true },
        { "id": "l3", "text": "Linia 3...", "isError": false }
      ],
      "hintAfterFirstMiss": "Podpowiedź po 1. pomyłce.",
      "fixQuestion": "Która wersja naprawia ten błąd?",
      "fixOptions": [
        { "id": "f1", "label": "Poprawna wersja", "isCorrect": true, "explanation": "Dlaczego działa." },
        { "id": "f2", "label": "Słabsza wersja", "isCorrect": false, "explanation": "Dlaczego nie działa." }
      ]
    }
  ]
}`,
    defaultConfig: {
      activityType: "error_hunter",
      intro: "Kliknij najsłabszą linijkę i wskaż lepszą wersję.",
      estimatedMinutes: 3,
      challenges: [
        {
          id: "e1",
          title: "Otwarcie wystąpienia",
          context: "Pierwsze 15 sekund na scenie szkolnego TEDx.",
          lines: [
            { id: "l1", text: "„Dzień dobry, nazywam się Jan i dziś przeczytam Wam moją prezentację o śnie.”", isError: true },
            { id: "l2", text: "„Wczoraj 7 na 10 osób w tej sali przespało mniej niż 6 godzin.”", isError: false },
            { id: "l3", text: "„Pokażę Wam, co dzieje się z pamięcią w trakcie takiego tygodnia.”", isError: false },
          ],
          hintAfterFirstMiss: "Zastanów się, które zdanie zabija ciekawość w pierwszych sekundach.",
          fixQuestion: "Jak lepiej zacząć wystąpienie?",
          fixOptions: [
            { id: "f1", label: "Zacznij od konkretnego pytania lub sceny, a dopiero potem się przedstaw.", isCorrect: true, explanation: "Mocny hak (hook) od razu buduje uwagę słuchaczy." },
            { id: "f2", label: "Przeproś za tremę i opowiedz cały plan slajd po slajdzie.", isCorrect: false, explanation: "Przepraszanie obniża autorytet i spowalnia otwarcie." },
          ],
        },
      ],
    },
  },
  [MICRO_ACTIVITY_TYPES.CONNECTIONS_MATRIX]: {
    type: MICRO_ACTIVITY_TYPES.CONNECTIONS_MATRIX,
    label: "Macierz Skojarzeń 4×4",
    shortLabel: "Macierz 4×4",
    tagline: "Grupowanie 16 pojęć w 4 ukryte kategorie (NYT Connections)",
    description:
      "Elegancka łamigłówka taksonomiczna z subtelnymi zmyłkami. Świetna jako 2-minutowa powtórka działu.",
    iconName: "Grid2X2",
    estimatedMinutes: 3,
    byoAiPrompt: `Stwórz JSON dla mikroaktywności typu "connections_matrix" (dokładnie 4 grupy po 4 krótkie pojęcia = 16 kafelków).
Temat: [WPISZ TEMAT]
Zwróć WYŁĄCZNIE poprawny JSON:
{
  "activityType": "connections_matrix",
  "intro": "Zgrupuj 16 pojęć w 4 ukryte kategorie. Masz 4 szanse.",
  "estimatedMinutes": 3,
  "maxMistakes": 4,
  "groups": [
    { "id": "g1", "title": "Nazwa grupy 1", "difficulty": 1, "explanation": "Dlaczego pasują razem.", "items": ["A", "B", "C", "D"] },
    { "id": "g2", "title": "Nazwa grupy 2", "difficulty": 2, "explanation": "Wyjaśnienie.", "items": ["E", "F", "G", "H"] },
    { "id": "g3", "title": "Nazwa grupy 3", "difficulty": 3, "explanation": "Wyjaśnienie.", "items": ["I", "J", "K", "L"] },
    { "id": "g4", "title": "Nazwa grupy 4", "difficulty": 4, "explanation": "Wyjaśnienie.", "items": ["M", "N", "O", "P"] }
  ]
}`,
    defaultConfig: {
      activityType: "connections_matrix",
      intro: "Zaznacz 4 pasujące kafelki, aby odkryć kategorię. Masz 4 próby na błąd.",
      estimatedMinutes: 3,
      maxMistakes: 4,
      groups: [
        { id: "g1", title: "Modele przychodowe", difficulty: 1, explanation: "Sposoby zarabiania.", items: ["SaaS", "Freemium", "Prowizja", "Licencja"] },
        { id: "g2", title: "Metryki startupowe", difficulty: 2, explanation: "Liczby mierzące wzrost.", items: ["MRR", "CAC", "LTV", "Churn"] },
        { id: "g3", title: "Kanały dotarcia", difficulty: 3, explanation: "Jak pozyskujesz klientów.", items: ["TikTok", "SEO", "Cold mail", "Polecenia"] },
        { id: "g4", title: "Pułapki foundera", difficulty: 4, explanation: "Typowe błędy na starcie.", items: ["Overbuilding", "Brak wywiadów", "Zły timing", "Pivot w ciemno"] },
      ],
    },
  },
  [MICRO_ACTIVITY_TYPES.ALWAYS_SOMETIMES_NEVER]: {
    type: MICRO_ACTIVITY_TYPES.ALWAYS_SOMETIMES_NEVER,
    label: "Sortownik Zawsze / Czasem / Nigdy",
    shortLabel: "Zawsze/Czasem/Nigdy",
    tagline: "Sprawdź granice reguł i znajdź kontrprzykłady",
    description:
      "Uczeń przypisuje twierdzenia do 3 koszyków; dla kategorii „Czasem” wskazuje warunek lub wyjątek.",
    iconName: "Scale",
    estimatedMinutes: 3,
    byoAiPrompt: `Stwórz JSON dla mikroaktywności typu "always_sometimes_never".
Temat: [WPISZ TEMAT]
Wymagania: 6 twierdzeń (mieszanka "always", "sometimes", "never"). Dla "sometimes" podaj conditionPrompt, conditionOptions i correctConditionIndex.
Zwróć WYŁĄCZNIE poprawny JSON:
{
  "activityType": "always_sometimes_never",
  "intro": "Oceń każde twierdzenie: Zawsze, Czasem czy Nigdy?",
  "estimatedMinutes": 3,
  "statements": [
    {
      "id": "st1",
      "text": "Twierdzenie do oceny...",
      "correctBucket": "sometimes",
      "explanation": "Krótkie wyjaśnienie.",
      "conditionPrompt": "Kiedy to jest prawdą?",
      "conditionOptions": ["Warunek A", "Warunek B"],
      "correctConditionIndex": 0
    }
  ]
}`,
    defaultConfig: {
      activityType: "always_sometimes_never",
      intro: "Przypisz twierdzenie do właściwego koszyka i zwróć uwagę na wyjątki.",
      estimatedMinutes: 3,
      statements: [
        {
          id: "st1",
          text: "Startup powinien brać inwestora od pierwszego dnia.",
          correctBucket: "sometimes",
          explanation: "Bootstrap często jest lepszy, gdy możesz rosnąć z przychodów.",
          conditionPrompt: "Kiedy inwestor ma najwięcej sensu?",
          conditionOptions: ["Gdy kapitał kupuje szybkość na dużym rynku", "Gdy nie masz jeszcze pomysłu na problem"],
          correctConditionIndex: 0,
        },
        {
          id: "st2",
          text: "Dobra prezentacja musi mieć minimum 20 slajdów.",
          correctBucket: "never",
          explanation: "Liczy się klarowność jednej idei, nie liczba slajdów.",
        },
      ],
    },
  },
};
