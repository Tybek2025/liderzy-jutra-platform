import { Link } from "@remix-run/react";
import {
  AlertCircle,
  ArrowLeftRight,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Info,
  Layers,
  Loader2,
  Plus,
  Scale,
  Sparkles,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { PageWrapper } from "~/components/PageWrapper";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { setPageTitle } from "~/utils/setPageTitle";

import {
  STUDENT_COURSE_CATEGORIES,
  STUDENT_COURSE_COVERS,
  SocialApiError,
  fetchMyCourseSubmissions,
  formatSocialDate,
  getSubmissionStatusMeta,
} from "./social.api";

import type { CourseSubmission } from "./social.api";
import type { MetaFunction } from "@remix-run/react";
import type { FormEvent } from "react";

export const meta: MetaFunction = ({ matches }) =>
  setPageTitle(matches, "pages.studentCourseCreator");

const MIN_LESSONS = 2;
const MAX_LESSONS = 6;

const AVAILABILITY_OPTIONS = [
  "1-2h / tydz.",
  "3-4h / tydz.",
  "5h+ / tydz.",
  "Projektowo / w weekendy",
] as const;

type LessonBuilderKind = "content" | "story_deck" | "fact_check" | "dilemma_swipe";

type StorySlideDraft = {
  title: string;
  body: string;
};

type FactCheckStatementDraft = {
  text: string;
  verdict: "truth" | "myth";
  explanation: string;
};

type DilemmaScenarioDraft = {
  situation: string;
  optionA: string;
  feedbackA: string;
  optionB: string;
  feedbackB: string;
};

type BuilderLessonDraft = {
  title: string;
  kind: LessonBuilderKind;
  content: string;
  slides: StorySlideDraft[];
  statements: FactCheckStatementDraft[];
  scenarios: DilemmaScenarioDraft[];
};

type VolunteerApplicationInfo = {
  id: string;
  motivation: string;
  courseTopicIdea: string;
  experience: string;
  availability: string;
  status: "pending" | "approved" | "rejected" | string;
  adminNote?: string | null;
  createdAt?: string;
};

type ExtendedEligibility = {
  eligible: boolean;
  completedCoursesCount?: number;
  requiredCount?: number;
  isSuperAdmin?: boolean;
  isAdmin?: boolean;
  isContentCreator?: boolean;
  isVolunteer?: boolean;
  hasPendingApplication?: boolean;
  latestApplication?: VolunteerApplicationInfo | null;
};

type CourseSubmissionLessonPayload = {
  title: string;
  content: string;
  lessonType: "content" | "micro_activity";
  microActivityConfig?: Record<string, unknown>;
};

const createEmptyLesson = (): BuilderLessonDraft => ({
  title: "",
  kind: "content",
  content: "",
  slides: [
    { title: "", body: "" },
    { title: "", body: "" },
    { title: "", body: "" },
  ],
  statements: [
    { text: "", verdict: "myth", explanation: "" },
    { text: "", verdict: "truth", explanation: "" },
    { text: "", verdict: "myth", explanation: "" },
  ],
  scenarios: [
    { situation: "", optionA: "", feedbackA: "", optionB: "", feedbackB: "" },
    { situation: "", optionA: "", feedbackA: "", optionB: "", feedbackB: "" },
  ],
});

async function apiJsonRequest<T>(
  path: string,
  options: RequestInit,
  fallbackError: string,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...options,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new SocialApiError(
      "Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.",
      0,
    );
  }

  let json: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      json = await response.json();
    } catch {
      json = null;
    }
  }

  if (!response.ok) {
    const record = json && typeof json === "object" ? (json as Record<string, unknown>) : null;
    const rawMsg = record?.message;
    let message = fallbackError;
    if (typeof rawMsg === "string" && rawMsg.trim().length > 0) {
      message = rawMsg.trim();
    } else if (Array.isArray(rawMsg)) {
      const joined = rawMsg.filter((item): item is string => typeof item === "string").join(" ");
      if (joined.trim().length > 0) message = joined.trim();
    }
    throw new SocialApiError(message, response.status);
  }

  if (json && typeof json === "object" && "data" in (json as Record<string, unknown>)) {
    const envelope = json as { data?: T };
    if (envelope.data !== undefined) {
      return envelope.data;
    }
  }

  return json as T;
}

const LESSON_KIND_OPTIONS: Array<{
  id: LessonBuilderKind;
  label: string;
  hint: string;
  icon: typeof FileText;
}> = [
  {
    id: "content",
    label: "Lekcja tekstowa",
    hint: "Klasyczny artykuł z przykładami",
    icon: FileText,
  },
  {
    id: "story_deck",
    label: "Karty Story Deck",
    hint: "3 krótkie slajdy z myślą główną",
    icon: Layers,
  },
  {
    id: "fact_check",
    label: "Prawda czy Mit (Fact Check)",
    hint: "3 twierdzenia do zweryfikowania",
    icon: Scale,
  },
  {
    id: "dilemma_swipe",
    label: "Dylemat (Swipe)",
    hint: "2 scenariusze wyboru A lub B",
    icon: ArrowLeftRight,
  },
];

function validateAndBuildLessonPayload(
  lesson: BuilderLessonDraft,
  index: number,
): { payload?: CourseSubmissionLessonPayload; error?: string } {
  const title = lesson.title.trim();
  const label = `Lekcja ${index + 1}`;

  if (title.length < 3) {
    return { error: `Uzupełnij tytuł w sekcji ${label} (minimum 3 znaki).` };
  }

  if (lesson.kind === "content") {
    const content = lesson.content.trim();
    if (content.length < 20) {
      return { error: `Uzupełnij treść w sekcji ${label} (minimum 20 znaków).` };
    }
    return {
      payload: {
        title,
        content,
        lessonType: "content",
      },
    };
  }

  if (lesson.kind === "story_deck") {
    const cleanedSlides = lesson.slides.map((slide) => ({
      title: slide.title.trim(),
      body: slide.body.trim(),
    }));
    const incompleteSlide = cleanedSlides.findIndex(
      (slide) => slide.title.length < 3 || slide.body.length < 10,
    );
    if (incompleteSlide >= 0) {
      return {
        error: `${label} (Story Deck): uzupełnij nagłówek i treść slajdu ${incompleteSlide + 1}.`,
      };
    }

    const summary = cleanedSlides
      .map((slide, idx) => `Slajd ${idx + 1}: ${slide.title} - ${slide.body}`)
      .join("\n");

    return {
      payload: {
        title,
        content: summary,
        lessonType: "micro_activity",
        microActivityConfig: {
          activityType: "story_deck",
          subtitle: title,
          estimatedMinutes: 3,
          cards: cleanedSlides.map((slide, idx) => ({
            id: `card-${idx + 1}`,
            badge: `Slajd ${idx + 1}/${cleanedSlides.length}`,
            accentColor: idx % 2 === 0 ? "#6C5CFF" : "#EC4899",
            title: slide.title,
            body: slide.body,
          })),
        },
      },
    };
  }

  if (lesson.kind === "fact_check") {
    const cleanedStatements = lesson.statements.map((item) => ({
      text: item.text.trim(),
      verdict: item.verdict,
      explanation: item.explanation.trim(),
    }));
    const incompleteIndex = cleanedStatements.findIndex(
      (item) => item.text.length < 8 || item.explanation.length < 8,
    );
    if (incompleteIndex >= 0) {
      return {
        error: `${label} (Fact Check): uzupełnij twierdzenie i wyjaśnienie #${incompleteIndex + 1}.`,
      };
    }
    if (!cleanedStatements.some((item) => item.verdict === "myth")) {
      return {
        error: `${label} (Fact Check): oznacz co najmniej jedno twierdzenie jako Mit.`,
      };
    }

    const summary = cleanedStatements
      .map((item, idx) => {
        const tag = item.verdict === "myth" ? "Mit" : "Prawda";
        return `${idx + 1}. [${tag}] ${item.text} - ${item.explanation}`;
      })
      .join("\n");

    return {
      payload: {
        title,
        content: summary,
        lessonType: "micro_activity",
        microActivityConfig: {
          activityType: "fact_check",
          mode: "social_feed",
          intro: "Wskaż stwierdzenia, które są mitem, i sprawdź krótkie wyjaśnienie.",
          estimatedMinutes: 3,
          items: [
            {
              id: `fc-item-${index + 1}`,
              headerTitle: title,
              headerMeta: "Prawda czy Mit",
              promptOrContext: "Kliknij podejrzane twierdzenia, aby oddzielić mity od faktów.",
              segments: cleanedStatements.map((item, idx) => ({
                id: `seg-${idx + 1}`,
                text: item.text,
                isSuspicious: item.verdict === "myth",
                issueLabel: item.verdict === "myth" ? "Mit" : undefined,
                correction: item.verdict === "myth" ? item.explanation : undefined,
                explanation: item.explanation,
              })),
              sources: [
                {
                  title: "Komentarz autora kursu",
                  snippet: cleanedStatements.map((item) => item.explanation).join(" "),
                },
              ],
            },
          ],
        },
      },
    };
  }

  // dilemma_swipe
  const cleanedScenarios = lesson.scenarios.map((scenario) => ({
    situation: scenario.situation.trim(),
    optionA: scenario.optionA.trim(),
    feedbackA: scenario.feedbackA.trim(),
    optionB: scenario.optionB.trim(),
    feedbackB: scenario.feedbackB.trim(),
  }));
  const incompleteScenario = cleanedScenarios.findIndex(
    (scenario) =>
      scenario.situation.length < 10 ||
      scenario.optionA.length < 2 ||
      scenario.feedbackA.length < 8 ||
      scenario.optionB.length < 2 ||
      scenario.feedbackB.length < 8,
  );
  if (incompleteScenario >= 0) {
    return {
      error: `${label} (Dylemat Swipe): uzupełnij scenariusz ${incompleteScenario + 1} (sytuację, opcję A/B oraz oba komentarze).`,
    };
  }

  const summary = cleanedScenarios
    .map(
      (scenario, idx) =>
        `Scenariusz ${idx + 1}: ${scenario.situation} (A: ${scenario.optionA} / B: ${scenario.optionB})`,
    )
    .join("\n");

  return {
    payload: {
      title,
      content: summary,
      lessonType: "micro_activity",
      microActivityConfig: {
        activityType: "dilemma_swipe",
        intro: "Przesuń kartę w lewo lub w prawo i zobacz konsekwencje swojej decyzji.",
        estimatedMinutes: 3,
        meters: [
          { id: "impact", label: "Wpływ", emoji: "🚀", initialValue: 50 },
          { id: "trust", label: "Zaufanie", emoji: "🤝", initialValue: 50 },
        ],
        cards: cleanedScenarios.map((scenario, idx) => ({
          id: `dilemma-${idx + 1}`,
          speaker: `Scenariusz ${idx + 1}`,
          role: "Decyzja",
          situation: scenario.situation,
          leftChoice: {
            label: scenario.optionA,
            effects: { impact: 15, trust: -5 },
            consequence: scenario.feedbackA,
          },
          rightChoice: {
            label: scenario.optionB,
            effects: { impact: -5, trust: 15 },
            consequence: scenario.feedbackB,
          },
        })),
      },
    },
  };
}

export default function StudentCourseCreatorPage() {
  const [eligibility, setEligibility] = useState<ExtendedEligibility | null>(null);
  const [submissions, setSubmissions] = useState<CourseSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Volunteer application form state
  const [motivation, setMotivation] = useState("");
  const [courseTopicIdea, setCourseTopicIdea] = useState("");
  const [experience, setExperience] = useState("");
  const [availability, setAvailability] = useState<string>(AVAILABILITY_OPTIONS[0]);
  const [volunteerPending, setVolunteerPending] = useState(false);
  const [volunteerError, setVolunteerError] = useState<string | null>(null);
  const [volunteerSuccess, setVolunteerSuccess] = useState<string | null>(null);

  // Course builder form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryName, setCategoryName] = useState<string>(STUDENT_COURSE_CATEGORIES[0]);
  const [estimatedMinutes, setEstimatedMinutes] = useState("20");
  const [coverKey, setCoverKey] = useState<string>(STUDENT_COURSE_COVERS[0].key);
  const [lessons, setLessons] = useState<BuilderLessonDraft[]>([
    createEmptyLesson(),
    createEmptyLesson(),
  ]);

  const [acceptedIpLicense, setAcceptedIpLicense] = useState(false);
  const [submitPending, setSubmitPending] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const loadPageData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [eligibilityData, mineData] = await Promise.all([
        apiJsonRequest<ExtendedEligibility>(
          "/api/social/course-submissions/eligibility",
          { method: "GET" },
          "Nie udało się sprawdzić uprawnień do tworzenia kursów.",
        ),
        fetchMyCourseSubmissions(),
      ]);
      setEligibility(eligibilityData);
      setSubmissions(mineData.submissions ?? []);

      if (
        eligibilityData.latestApplication &&
        eligibilityData.latestApplication.status === "rejected"
      ) {
        setMotivation(eligibilityData.latestApplication.motivation ?? "");
        setCourseTopicIdea(eligibilityData.latestApplication.courseTopicIdea ?? "");
        setExperience(eligibilityData.latestApplication.experience ?? "");
        if (eligibilityData.latestApplication.availability) {
          setAvailability(eligibilityData.latestApplication.availability);
        }
      }
    } catch (error) {
      const message =
        error instanceof SocialApiError
          ? error.message
          : "Nie udało się wczytać danych kreatora kursów.";
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPageData();
  }, [loadPageData]);

  const handleVolunteerSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (volunteerPending) return;

    const trimmedMotivation = motivation.trim();
    const trimmedTopic = courseTopicIdea.trim();
    const trimmedExperience = experience.trim();

    if (trimmedMotivation.length < 15) {
      setVolunteerError("Napisz przynajmniej krótkie uzasadnienie motywacji (min. 15 znaków).");
      return;
    }
    if (trimmedTopic.length < 8) {
      setVolunteerError("Opisz temat swojego pierwszego kursu (min. 8 znaków).");
      return;
    }
    if (trimmedExperience.length < 10) {
      setVolunteerError("Podziel się swoim doświadczeniem lub pasją (min. 10 znaków).");
      return;
    }

    setVolunteerPending(true);
    setVolunteerError(null);
    setVolunteerSuccess(null);

    try {
      const res = await apiJsonRequest<{ application?: VolunteerApplicationInfo }>(
        "/api/platform-roles/volunteer-applications",
        {
          method: "POST",
          body: JSON.stringify({
            motivation: trimmedMotivation,
            courseTopicIdea: trimmedTopic,
            experience: trimmedExperience,
            availability,
          }),
        },
        "Nie udało się wysłać zgłoszenia na Wolontariusza.",
      );
      setVolunteerSuccess("Twoje zgłoszenie na Wolontariusza zostało wysłane!");
      setEligibility((prev) => ({
        eligible: prev?.eligible ?? false,
        completedCoursesCount: prev?.completedCoursesCount,
        requiredCount: prev?.requiredCount,
        isSuperAdmin: prev?.isSuperAdmin,
        isAdmin: prev?.isAdmin,
        isContentCreator: prev?.isContentCreator,
        isVolunteer: prev?.isVolunteer,
        hasPendingApplication: true,
        latestApplication: res.application ?? {
          id: "pending-local",
          motivation: trimmedMotivation,
          courseTopicIdea: trimmedTopic,
          experience: trimmedExperience,
          availability,
          status: "pending",
          createdAt: new Date().toISOString(),
        },
      }));
    } catch (error) {
      setVolunteerError(
        error instanceof SocialApiError
          ? error.message
          : "Nie udało się wysłać zgłoszenia na Wolontariusza.",
      );
    } finally {
      setVolunteerPending(false);
    }
  };

  const updateLesson = (index: number, updater: (lesson: BuilderLessonDraft) => BuilderLessonDraft) => {
    setLessons((prev) =>
      prev.map((lesson, currentIndex) => (currentIndex === index ? updater(lesson) : lesson)),
    );
  };

  const handleAddLesson = () => {
    if (lessons.length >= MAX_LESSONS) return;
    setLessons((prev) => [...prev, createEmptyLesson()]);
  };

  const handleRemoveLesson = (index: number) => {
    if (lessons.length <= MIN_LESSONS) return;
    setLessons((prev) => prev.filter((_, currentIndex) => currentIndex !== index));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitPending) return;

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const parsedMinutes = Number(estimatedMinutes);

    if (trimmedTitle.length < 5) {
      setSubmitError("Tytuł kursu powinien mieć co najmniej 5 znaków.");
      return;
    }

    if (trimmedDescription.length < 20) {
      setSubmitError("Napisz krótki opis (min. 20 znaków), czego uczniowie się nauczą.");
      return;
    }

    if (!Number.isFinite(parsedMinutes) || parsedMinutes < 5 || parsedMinutes > 240) {
      setSubmitError("Szacowany czas powinien mieścić się między 5 a 240 minut.");
      return;
    }

    const builtLessons: CourseSubmissionLessonPayload[] = [];
    for (const [idx, lesson] of lessons.entries()) {
      const result = validateAndBuildLessonPayload(lesson, idx);
      if (result.error || !result.payload) {
        setSubmitError(result.error ?? `Uzupełnij lekcję ${idx + 1}.`);
        return;
      }
      builtLessons.push(result.payload);
    }

    if (!acceptedIpLicense) {
      setSubmitError(
        "Potwierdź oświadczenie o prawach autorskich i licencji (§ 5 Regulaminu), aby wysłać kurs.",
      );
      return;
    }

    setSubmitPending(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      const result = await apiJsonRequest<{ submission: CourseSubmission }>(
        "/api/social/course-submissions",
        {
          method: "POST",
          body: JSON.stringify({
            title: trimmedTitle,
            description: trimmedDescription,
            categoryName,
            estimatedMinutes: Math.round(parsedMinutes),
            coverKey,
            lessons: builtLessons,
          }),
        },
        "Nie udało się wysłać kursu do akceptacji.",
      );

      setSubmissions((prev) => [result.submission, ...prev]);
      setTitle("");
      setDescription("");
      setEstimatedMinutes("20");
      setLessons([createEmptyLesson(), createEmptyLesson()]);
      setAcceptedIpLicense(false);
      setSubmitSuccess(
        "Twój kurs został wysłany do akceptacji administratora! Status sprawdzisz poniżej.",
      );
    } catch (error) {
      const message =
        error instanceof SocialApiError
          ? error.message
          : "Nie udało się wysłać kursu do akceptacji.";
      setSubmitError(message);
    } finally {
      setSubmitPending(false);
    }
  };

  const renderLessonEditorBody = (lesson: BuilderLessonDraft, lessonIndex: number) => {
    if (lesson.kind === "content") {
      return (
        <div className="space-y-1.5">
          <Label
            htmlFor={`lesson-content-${lessonIndex}`}
            className="text-xs font-bold text-[#2E1C2E]"
          >
            Treść lekcji
          </Label>
          <Textarea
            id={`lesson-content-${lessonIndex}`}
            value={lesson.content}
            onChange={(event) =>
              updateLesson(lessonIndex, (current) => ({
                ...current,
                content: event.target.value,
              }))
            }
            rows={4}
            maxLength={4000}
            placeholder="Wyjaśnij temat krok po kroku, podaj konkretny przykład albo krótkie ćwiczenie do zrobienia..."
            className="rounded-xl border-[#E2D6E8] bg-white"
          />
        </div>
      );
    }

    if (lesson.kind === "story_deck") {
      return (
        <div className="space-y-3">
          <p className="text-xs text-[#6B5A73]">
            Wypełnij 3 krótkie slajdy Story Deck (nagłówek + treść). Nie musisz znać żadnego JSON-a!
          </p>
          {lesson.slides.map((slide, slideIndex) => (
            <div
              key={`lesson-${lessonIndex}-slide-${slideIndex + 1}`}
              className="grid gap-2.5 rounded-xl border border-[#E6DAF0] bg-white p-3.5 sm:grid-cols-3"
            >
              <div className="space-y-1 sm:col-span-1">
                <Label
                  htmlFor={`slide-title-${lessonIndex}-${slideIndex}`}
                  className="text-[11px] font-bold text-[#3C22A9]"
                >
                  Slajd {slideIndex + 1} - Nagłówek
                </Label>
                <Input
                  id={`slide-title-${lessonIndex}-${slideIndex}`}
                  value={slide.title}
                  onChange={(event) =>
                    updateLesson(lessonIndex, (current) => ({
                      ...current,
                      slides: current.slides.map((item, idx) =>
                        idx === slideIndex ? { ...item, title: event.target.value } : item,
                      ),
                    }))
                  }
                  placeholder="Krótkie hasło"
                  className="rounded-lg border-[#E2D6E8]"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label
                  htmlFor={`slide-body-${lessonIndex}-${slideIndex}`}
                  className="text-[11px] font-bold text-[#2E1C2E]"
                >
                  Treść slajdu {slideIndex + 1}
                </Label>
                <Input
                  id={`slide-body-${lessonIndex}-${slideIndex}`}
                  value={slide.body}
                  onChange={(event) =>
                    updateLesson(lessonIndex, (current) => ({
                      ...current,
                      slides: current.slides.map((item, idx) =>
                        idx === slideIndex ? { ...item, body: event.target.value } : item,
                      ),
                    }))
                  }
                  placeholder="Jedna jasna myśl lub wskazówka dla ucznia..."
                  className="rounded-lg border-[#E2D6E8]"
                />
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (lesson.kind === "fact_check") {
      return (
        <div className="space-y-3">
          <p className="text-xs text-[#6B5A73]">
            Dodaj 3 twierdzenia i zaznacz, czy są Prawdą czy Mitem (przynajmniej jedno powinno być
            Mitem).
          </p>
          {lesson.statements.map((statement, stIndex) => (
            <div
              key={`lesson-${lessonIndex}-fact-${stIndex + 1}`}
              className="space-y-2.5 rounded-xl border border-[#E6DAF0] bg-white p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label
                  htmlFor={`fact-text-${lessonIndex}-${stIndex}`}
                  className="text-[11px] font-bold text-[#3C22A9]"
                >
                  Twierdzenie {stIndex + 1}
                </Label>
                <div className="inline-flex rounded-lg border border-[#E2D6E8] bg-[#FAF6FA] p-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateLesson(lessonIndex, (current) => ({
                        ...current,
                        statements: current.statements.map((item, idx) =>
                          idx === stIndex ? { ...item, verdict: "truth" } : item,
                        ),
                      }))
                    }
                    className={
                      statement.verdict === "truth"
                        ? "rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                        : "rounded-md px-2.5 py-1 text-[11px] font-semibold text-[#5E4D66]"
                    }
                  >
                    Prawda
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateLesson(lessonIndex, (current) => ({
                        ...current,
                        statements: current.statements.map((item, idx) =>
                          idx === stIndex ? { ...item, verdict: "myth" } : item,
                        ),
                      }))
                    }
                    className={
                      statement.verdict === "myth"
                        ? "rounded-md bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white"
                        : "rounded-md px-2.5 py-1 text-[11px] font-semibold text-[#5E4D66]"
                    }
                  >
                    Mit
                  </button>
                </div>
              </div>
              <Input
                id={`fact-text-${lessonIndex}-${stIndex}`}
                value={statement.text}
                onChange={(event) =>
                  updateLesson(lessonIndex, (current) => ({
                    ...current,
                    statements: current.statements.map((item, idx) =>
                      idx === stIndex ? { ...item, text: event.target.value } : item,
                    ),
                  }))
                }
                placeholder="Wpisz twierdzenie do sprawdzenia..."
                className="rounded-lg border-[#E2D6E8]"
              />
              <Input
                value={statement.explanation}
                onChange={(event) =>
                  updateLesson(lessonIndex, (current) => ({
                    ...current,
                    statements: current.statements.map((item, idx) =>
                      idx === stIndex ? { ...item, explanation: event.target.value } : item,
                    ),
                  }))
                }
                placeholder="Krótkie wyjaśnienie, dlaczego to Prawda lub Mit..."
                className="rounded-lg border-[#E2D6E8]"
              />
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <p className="text-xs text-[#6B5A73]">
          Przygotuj 2 praktyczne scenariusze wyboru (Opcja A / Opcja B) z komentarzem po wyborze.
        </p>
        {lesson.scenarios.map((scenario, scIndex) => (
          <div
            key={`lesson-${lessonIndex}-dilemma-${scIndex + 1}`}
            className="space-y-2.5 rounded-xl border border-[#E6DAF0] bg-white p-3.5"
          >
            <Label
              htmlFor={`dilemma-sit-${lessonIndex}-${scIndex}`}
              className="text-[11px] font-bold text-[#3C22A9]"
            >
              Scenariusz {scIndex + 1} - Sytuacja
            </Label>
            <Textarea
              id={`dilemma-sit-${lessonIndex}-${scIndex}`}
              rows={2}
              value={scenario.situation}
              onChange={(event) =>
                updateLesson(lessonIndex, (current) => ({
                  ...current,
                  scenarios: current.scenarios.map((item, idx) =>
                    idx === scIndex ? { ...item, situation: event.target.value } : item,
                  ),
                }))
              }
              placeholder="Opisz sytuację decyzyjną ucznia w 1-2 zdaniach..."
              className="rounded-lg border-[#E2D6E8]"
            />
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="space-y-1.5 rounded-lg border border-[#EFE6F4] bg-[#FAF6FA] p-2.5">
                <p className="text-[11px] font-bold text-[#2E1C2E]">Opcja A (w lewo)</p>
                <Input
                  value={scenario.optionA}
                  onChange={(event) =>
                    updateLesson(lessonIndex, (current) => ({
                      ...current,
                      scenarios: current.scenarios.map((item, idx) =>
                        idx === scIndex ? { ...item, optionA: event.target.value } : item,
                      ),
                    }))
                  }
                  placeholder="Etykieta opcji A"
                  className="rounded-lg border-[#E2D6E8] bg-white"
                />
                <Input
                  value={scenario.feedbackA}
                  onChange={(event) =>
                    updateLesson(lessonIndex, (current) => ({
                      ...current,
                      scenarios: current.scenarios.map((item, idx) =>
                        idx === scIndex ? { ...item, feedbackA: event.target.value } : item,
                      ),
                    }))
                  }
                  placeholder="Co się stanie po wyborze A?"
                  className="rounded-lg border-[#E2D6E8] bg-white"
                />
              </div>
              <div className="space-y-1.5 rounded-lg border border-[#EFE6F4] bg-[#FAF6FA] p-2.5">
                <p className="text-[11px] font-bold text-[#2E1C2E]">Opcja B (w prawo)</p>
                <Input
                  value={scenario.optionB}
                  onChange={(event) =>
                    updateLesson(lessonIndex, (current) => ({
                      ...current,
                      scenarios: current.scenarios.map((item, idx) =>
                        idx === scIndex ? { ...item, optionB: event.target.value } : item,
                      ),
                    }))
                  }
                  placeholder="Etykieta opcji B"
                  className="rounded-lg border-[#E2D6E8] bg-white"
                />
                <Input
                  value={scenario.feedbackB}
                  onChange={(event) =>
                    updateLesson(lessonIndex, (current) => ({
                      ...current,
                      scenarios: current.scenarios.map((item, idx) =>
                        idx === scIndex ? { ...item, feedbackB: event.target.value } : item,
                      ),
                    }))
                  }
                  placeholder="Co się stanie po wyborze B?"
                  className="rounded-lg border-[#E2D6E8] bg-white"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderVolunteerSurveySection = () => {
    const latest = eligibility?.latestApplication;
    const isPending = Boolean(eligibility?.hasPendingApplication || latest?.status === "pending");

    if (isPending) {
      return (
        <section
          className="overflow-hidden rounded-3xl border border-[#D4C7F8] bg-white p-8 shadow-sm sm:p-10"
        >
          <div className="mx-auto max-w-2xl text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#F3EFFF] text-[#6C5CFF]">
              <Clock className="size-8" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-[#2E1C2E]">
              Twoje zgłoszenie na Wolontariusza czeka na decyzję Super Admina!
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5E4D66]">
              Dziękujemy za chęć współtworzenia Liderów Jutra. Gdy Super Admin zaakceptuje Twój
              wniosek, odblokujesz tutaj pełny kreator kursów z interaktywnymi mikro-aktywnościami.
            </p>
          </div>

          {latest && (
            <div className="mx-auto mt-6 grid max-w-2xl gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#ECE2F0] bg-[#FAF6FA] p-4">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#7D6C85]">
                  Pomysł na pierwszy kurs
                </p>
                <p className="mt-1 text-sm font-semibold text-[#2E1C2E]">
                  {latest.courseTopicIdea}
                </p>
              </div>
              <div className="rounded-2xl border border-[#ECE2F0] bg-[#FAF6FA] p-4">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#7D6C85]">
                  Dostępność
                </p>
                <p className="mt-1 text-sm font-semibold text-[#3C22A9]">{latest.availability}</p>
              </div>
              <div className="rounded-2xl border border-[#ECE2F0] bg-[#FAF6FA] p-4 sm:col-span-2">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#7D6C85]">
                  Twoja motywacja
                </p>
                <p className="mt-1 text-sm text-[#2E1C2E]">{latest.motivation}</p>
              </div>
            </div>
          )}
        </section>
      );
    }

    const wasRejected = latest?.status === "rejected";

    return (
      <section className="overflow-hidden rounded-3xl border border-[#E8DCE8] bg-white shadow-sm">
        <div
          className="p-6 text-white sm:p-8"
          style={{
            background: "linear-gradient(135deg, #2E1C2E 0%, #3E2150 56%, #6C5CFF 100%)",
          }}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFA6CC] text-[#2E1C2E] shadow-md">
              <UserCheck className="size-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Ankieta kandydata na Wolontariusza (Volunteer)
              </h2>
              <p className="text-xs leading-relaxed text-[#EFE3F7] sm:text-sm">
                Tworzenie kursów dla społeczności jest dostępne dla Wolontariuszy, Adminów i
                Content Creatorów. Wypełnij krótką ankietę (ok. 2 min), a Super Admin rozpatrzy
                Twój wniosek!
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={(event) => void handleVolunteerSubmit(event)}
          className="space-y-5 p-6 sm:p-8"
        >
          {wasRejected && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <p className="font-bold">
                Poprzednie zgłoszenie nie zostało jeszcze zaakceptowane. Możesz wysłać poprawioną
                wersję poniżej!
              </p>
              {latest?.adminNote && (
                <p className="mt-1.5">
                  <strong>Wiadomość od Super Admina:</strong> {latest.adminNote}
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="vol-motivation" className="text-xs font-bold text-[#2E1C2E]">
              1. Dlaczego chcesz zostać Wolontariuszem w Liderach Jutra?
            </Label>
            <Textarea
              id="vol-motivation"
              value={motivation}
              onChange={(event) => setMotivation(event.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Opowiedz krótko, co Cię napędza do dzielenia się wiedzą z innymi..."
              className="rounded-xl border-[#E2D6E8]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="vol-topic" className="text-xs font-bold text-[#2E1C2E]">
              2. Jaki temat kursu chcesz stworzyć jako pierwszy?
            </Label>
            <Input
              id="vol-topic"
              value={courseTopicIdea}
              onChange={(event) => setCourseTopicIdea(event.target.value)}
              maxLength={250}
              placeholder="np. Pierwsze kroki z prezentacją w Canvie albo organizacja czasu przed maturą"
              className="rounded-xl border-[#E2D6E8]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="vol-experience" className="text-xs font-bold text-[#2E1C2E]">
              3. Jakie masz doświadczenie lub pasje w tym temacie?
            </Label>
            <Textarea
              id="vol-experience"
              value={experience}
              onChange={(event) => setExperience(event.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Może realizowałeś/aś projekt szkolny, konkurs, wolontariat albo po prostu świetnie się na tym znasz?"
              className="rounded-xl border-[#E2D6E8]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="vol-availability" className="text-xs font-bold text-[#2E1C2E]">
              4. Ile czasu w tygodniu możesz przeznaczyć?
            </Label>
            <select
              id="vol-availability"
              value={availability}
              onChange={(event) => setAvailability(event.target.value)}
              className="flex h-10 w-full rounded-xl border border-[#E2D6E8] bg-white px-3 text-sm font-medium text-[#2E1C2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C5CFF]"
            >
              {AVAILABILITY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          {volunteerError && (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{volunteerError}</span>
            </div>
          )}

          {volunteerSuccess && (
            <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{volunteerSuccess}</span>
            </div>
          )}

          <div className="flex justify-end border-t border-[#F1E8F5] pt-4">
            <Button
              type="submit"
              disabled={volunteerPending}
              size="lg"
              className="gap-2 rounded-2xl bg-[#6C5CFF] px-6 text-sm font-bold text-white shadow-md hover:bg-[#5947E6]"
            >
              {volunteerPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="size-4" aria-hidden="true" />
              )}
              <span>
                {volunteerPending ? "Wysyłanie..." : "Wyślij zgłoszenie na Wolontariusza"}
              </span>
            </Button>
          </div>
        </form>
      </section>
    );
  };

  const renderMainContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center gap-2 rounded-3xl border border-[#E8DCE8] bg-white p-12 text-sm text-[#6B5A73]">
          <Loader2 className="size-5 animate-spin text-[#6C5CFF]" aria-hidden="true" />
          <span>Sprawdzamy Twoje uprawnienia twórcy...</span>
        </div>
      );
    }

    if (loadError) {
      return (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          {loadError}
        </div>
      );
    }

    const isContentCreatorBanner = Boolean(
      eligibility?.isContentCreator && !eligibility?.isSuperAdmin,
    );
    const eligible = Boolean(
      eligibility?.eligible ||
        eligibility?.isVolunteer ||
        eligibility?.isAdmin ||
        eligibility?.isSuperAdmin ||
        eligibility?.isContentCreator,
    );

    if (!eligible) {
      return renderVolunteerSurveySection();
    }

    return (
      <div className="space-y-6">
        {isContentCreatorBanner && (
          <section className="flex flex-col gap-4 rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-[#F5F2FF] p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Masz rangę Content Creator!
              </div>
              <h2 className="text-lg font-extrabold text-[#2E1C2E]">
                Twoje kursy trafiają od razu do katalogu bez czekania na akceptację
              </h2>
              <p className="text-xs leading-relaxed text-[#5E4D66]">
                Jako Content Creator możesz korzystać z pełnego edytora kursów i publikować je
                bezpośrednio dla całej społeczności.
              </p>
            </div>
            <Button
              asChild
              size="lg"
              className="shrink-0 gap-2 rounded-2xl bg-[#3C22A9] font-bold text-white hover:bg-[#311b8d]"
            >
              <Link to="/admin/beta-courses/new">
                <span>Otwórz pełny kreator</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </section>
        )}

        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="space-y-6 rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex items-start gap-3 rounded-2xl border border-[#D4C7F8] bg-[#F5F2FF] p-4 text-xs leading-relaxed text-[#3C22A9]">
            <Info className="mt-0.5 size-4 shrink-0 text-[#6C5CFF]" aria-hidden="true" />
            <p>
              Po wysłaniu kurs trafi do recenzji Admina lub Super Admina. Po zatwierdzeniu pojawi
              się w katalogu kursów, a Ty otrzymasz odznakę{" "}
              <strong className="font-extrabold">Twórca kursów</strong>! Możesz łączyć zwykłe
              lekcje z interaktywnymi mikro-aktywnościami (Story Deck, Prawda czy Mit, Dylemat).
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="course-title" className="text-xs font-bold text-[#2E1C2E]">
                Tytuł kursu
              </Label>
              <Input
                id="course-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={100}
                placeholder="np. Jak przygotować pierwszy pitch na konkurs szkolny"
                className="rounded-xl border-[#E2D6E8]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="course-description" className="text-xs font-bold text-[#2E1C2E]">
                Krótki opis (czego się nauczysz)
              </Label>
              <Textarea
                id="course-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
                maxLength={600}
                placeholder="Opisz konkretnie, co uczestnik wyniesie po ukończeniu Twojego kursu..."
                className="rounded-xl border-[#E2D6E8]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="course-category" className="text-xs font-bold text-[#2E1C2E]">
                Kategoria
              </Label>
              <select
                id="course-category"
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
                className="flex h-10 w-full rounded-xl border border-[#E2D6E8] bg-white px-3 text-sm text-[#2E1C2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C5CFF]"
              >
                {STUDENT_COURSE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="course-minutes" className="text-xs font-bold text-[#2E1C2E]">
                Szacowany czas (min)
              </Label>
              <Input
                id="course-minutes"
                type="number"
                min={5}
                max={240}
                value={estimatedMinutes}
                onChange={(event) => setEstimatedMinutes(event.target.value)}
                className="rounded-xl border-[#E2D6E8]"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-bold text-[#2E1C2E]">Wybór okładki</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {STUDENT_COURSE_COVERS.map((cover) => {
                const selected = coverKey === cover.key;
                return (
                  <button
                    key={cover.key}
                    type="button"
                    onClick={() => setCoverKey(cover.key)}
                    className={
                      selected
                        ? "group relative overflow-hidden rounded-2xl border-2 border-[#6C5CFF] bg-[#F5F2FF] text-left shadow-md"
                        : "group relative overflow-hidden rounded-2xl border border-[#E8DCE8] bg-white text-left transition hover:border-[#C2B3F2]"
                    }
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#2E1C2E]">
                      <img
                        src={cover.key}
                        alt=""
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      {selected && (
                        <div className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-[#6C5CFF] text-white shadow">
                          <Check className="size-3.5" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-xs font-bold text-[#2E1C2E]">{cover.label}</p>
                      <p className="truncate text-[10px] text-[#6B5A73]">{cover.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 border-t border-[#F1E8F5] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[#2E1C2E]">
                  Lekcje i mikro-aktywności ({lessons.length}/{MAX_LESSONS})
                </h2>
                <p className="text-xs text-[#6B5A73]">
                  Dodaj od {MIN_LESSONS} do {MAX_LESSONS} lekcji. Dla każdej możesz wybrać format:
                  tekst, Story Deck, Prawda czy Mit albo Dylemat Swipe.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddLesson}
                disabled={lessons.length >= MAX_LESSONS}
                className="gap-1.5 rounded-xl border-[#D4C7F8] text-xs font-bold text-[#3C22A9] hover:bg-[#F3EFFF]"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                <span>Dodaj lekcję</span>
              </Button>
            </div>

            <div className="space-y-4">
              {lessons.map((lesson, index) => (
                <div
                  key={`lesson-${index + 1}`}
                  className="space-y-3 rounded-2xl border border-[#ECE2F0] bg-[#FCFAFD] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2E1C2E] px-2.5 py-0.5 text-[11px] font-bold text-[#FFA6CC]">
                      Lekcja {index + 1}
                    </span>
                    {lessons.length > MIN_LESSONS && (
                      <button
                        type="button"
                        onClick={() => handleRemoveLesson(index)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#7D6C85] hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        <span>Usuń</span>
                      </button>
                    )}
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {LESSON_KIND_OPTIONS.map((option) => {
                      const OptionIcon = option.icon;
                      const isSelected = lesson.kind === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() =>
                            updateLesson(index, (current) => ({ ...current, kind: option.id }))
                          }
                          className={
                            isSelected
                              ? "flex items-start gap-2 rounded-xl border-2 border-[#6C5CFF] bg-[#F5F2FF] p-2.5 text-left"
                              : "flex items-start gap-2 rounded-xl border border-[#E2D6E8] bg-white p-2.5 text-left transition hover:border-[#C2B3F2]"
                          }
                        >
                          <OptionIcon
                            className={
                              isSelected
                                ? "mt-0.5 size-4 shrink-0 text-[#6C5CFF]"
                                : "mt-0.5 size-4 shrink-0 text-[#7D6C85]"
                            }
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#2E1C2E]">{option.label}</p>
                            <p className="text-[10px] text-[#6B5A73]">{option.hint}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor={`lesson-title-${index}`}
                      className="text-xs font-bold text-[#2E1C2E]"
                    >
                      Tytuł lekcji
                    </Label>
                    <Input
                      id={`lesson-title-${index}`}
                      value={lesson.title}
                      onChange={(event) =>
                        updateLesson(index, (current) => ({
                          ...current,
                          title: event.target.value,
                        }))
                      }
                      maxLength={120}
                      placeholder={`Np. Krok ${index + 1}: Najważniejsza zasada`}
                      className="rounded-xl border-[#E2D6E8] bg-white"
                    />
                  </div>

                  {renderLessonEditorBody(lesson, index)}
                </div>
              ))}
            </div>
          </div>

          {submitError && (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          {submitSuccess && (
            <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{submitSuccess}</span>
            </div>
          )}

          <div className="flex items-start gap-2.5 rounded-2xl border border-[#D4C7F8] bg-[#FAF8FF] p-4">
            <input
              id="course-ip-license"
              type="checkbox"
              checked={acceptedIpLicense}
              onChange={(event) => {
                setAcceptedIpLicense(event.target.checked);
                if (submitError) setSubmitError(null);
              }}
              className="mt-0.5 size-4 shrink-0 accent-[#6C5CFF]"
            />
            <label
              htmlFor="course-ip-license"
              className="text-xs font-medium leading-relaxed text-[#2E1C2E]"
            >
              Oświadczam, że treść kursu jest moim autorskim opracowaniem (nie narusza praw
              autorskich osób trzecich) i udzielam Liderom Jutra bezpłatnej, niewyłącznej licencji
              na publikację na platformie zgodnie z{" "}
              <Link
                to="/legal/regulamin#par-5"
                className="font-bold text-[#3C22A9] underline hover:text-[#6C5CFF]"
              >
                § 5 Regulaminu
              </Link>
              .
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#F1E8F5] pt-4">
            <Button
              type="submit"
              disabled={submitPending || !acceptedIpLicense}
              size="lg"
              className="gap-2 rounded-2xl bg-[#6C5CFF] px-6 text-sm font-bold text-white shadow-md hover:bg-[#5947E6]"
            >
              {submitPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="size-4" aria-hidden="true" />
              )}
              <span>{submitPending ? "Wysyłanie..." : "Wyślij do akceptacji administratora"}</span>
            </Button>
          </div>
        </form>
      </div>
    );
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { title: "Społeczność", href: "/spolecznosc" },
        { title: "Stwórz własny kurs", href: "/stworz-kurs" },
      ]}
      wrapperClassName="min-h-full bg-[#FAF6FA]"
      className="mx-auto max-w-5xl space-y-6 pb-12"
    >
      <header
        className="rounded-3xl p-6 text-white shadow-lg sm:p-8"
        style={{
          background: "linear-gradient(135deg, #2E1C2E 0%, #3E2150 56%, #3C22A9 100%)",
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFA6CC] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2E1C2E]">
              <Award className="size-3.5" aria-hidden="true" />
              <span>Kreator Kursów Wolontariusza</span>
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Stwórz własny kurs dla społeczności
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-[#EFE3F7] sm:text-sm">
              Ucz innych tego, na czym najlepiej się znasz. Łącz lekcje tekstowe z interaktywnymi
              kartami Story Deck, Fact Check i Dylematami Swipe.
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="gap-1.5 rounded-xl border-white/30 bg-white/10 text-white hover:bg-white/20"
          >
            <Link to="/spolecznosc">
              <span>Wróć do społeczności</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </header>

      {renderMainContent()}

      <section className="rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm sm:p-7">
        <div className="flex items-center gap-2">
          <BookOpen className="size-5 text-[#6C5CFF]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-[#2E1C2E]">Moje zgłoszone kursy</h2>
        </div>

        {submissions.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[#DFD2EA] bg-[#FAF6FA] p-6 text-center text-xs text-[#6B5A73]">
            Nie wysłałeś/aś jeszcze żadnego kursu do recenzji.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {submissions.map((submission) => {
              const statusMeta = getSubmissionStatusMeta(submission.status);
              return (
                <article
                  key={submission.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#ECE2F0] bg-[#FCFAFD] p-4 sm:flex-row sm:items-start"
                >
                  <img
                    src={submission.coverKey}
                    alt=""
                    className="h-24 w-full shrink-0 rounded-xl object-cover sm:w-36"
                  />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#7D6C85]">
                        <Clock className="size-3" aria-hidden="true" />
                        <span>{formatSocialDate(submission.createdAt)}</span>
                      </span>
                    </div>

                    <div>
                      <h3 className="text-sm font-extrabold text-[#2E1C2E]">
                        {submission.title}
                      </h3>
                      <p className="mt-0.5 line-clamp-2 text-xs text-[#5E4D66]">
                        {submission.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#6B5A73]">
                      <span>{submission.categoryName}</span>
                      <span>· {submission.estimatedMinutes} min</span>
                      <span>· {submission.lessons?.length ?? 0} lekcji</span>
                    </div>

                    {submission.status === "rejected" && submission.adminFeedback && (
                      <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                        <strong className="font-bold">Uwagi administratora:</strong>{" "}
                        {submission.adminFeedback}
                      </div>
                    )}

                    {submission.status === "approved" && submission.publishedCourseId && (
                      <Button
                        asChild
                        size="sm"
                        className="gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Link to={`/course/${encodeURIComponent(submission.publishedCourseId)}`}>
                          <span>Zobacz opublikowany kurs</span>
                          <ExternalLink className="size-3.5" aria-hidden="true" />
                        </Link>
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </PageWrapper>
  );
}
