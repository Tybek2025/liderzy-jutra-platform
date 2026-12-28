import { Link } from "@remix-run/react";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  Loader2,
  Lock,
  Plus,
  Sparkles,
  Trash2,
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
  createCourseSubmission,
  fetchCourseSubmissionEligibility,
  fetchMyCourseSubmissions,
  formatSocialDate,
  getSubmissionStatusMeta,
} from "./social.api";

import type { CourseEligibility, CourseLessonDraft, CourseSubmission } from "./social.api";
import type { MetaFunction } from "@remix-run/react";
import type { FormEvent } from "react";

export const meta: MetaFunction = ({ matches }) =>
  setPageTitle(matches, "pages.studentCourseCreator");

const MIN_LESSONS = 2;
const MAX_LESSONS = 6;

const createEmptyLesson = (): CourseLessonDraft => ({ title: "", content: "" });

export default function StudentCourseCreatorPage() {
  const [eligibility, setEligibility] = useState<CourseEligibility | null>(null);
  const [submissions, setSubmissions] = useState<CourseSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryName, setCategoryName] = useState<string>(STUDENT_COURSE_CATEGORIES[0]);
  const [estimatedMinutes, setEstimatedMinutes] = useState("20");
  const [coverKey, setCoverKey] = useState<string>(STUDENT_COURSE_COVERS[0].key);
  const [lessons, setLessons] = useState<CourseLessonDraft[]>([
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
        fetchCourseSubmissionEligibility(),
        fetchMyCourseSubmissions(),
      ]);
      setEligibility(eligibilityData);
      setSubmissions(mineData.submissions ?? []);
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

  const handleLessonChange = (
    index: number,
    field: keyof CourseLessonDraft,
    value: string,
  ) => {
    setLessons((prev) =>
      prev.map((lesson, currentIndex) =>
        currentIndex === index ? { ...lesson, [field]: value } : lesson,
      ),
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
    const cleanedLessons = lessons.map((item) => ({
      title: item.title.trim(),
      content: item.content.trim(),
    }));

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

    const incompleteLesson = cleanedLessons.findIndex(
      (lesson) => lesson.title.length < 3 || lesson.content.length < 20,
    );
    if (incompleteLesson >= 0) {
      setSubmitError(
        `Uzupełnij lekcję ${incompleteLesson + 1} (tytuł min. 3 znaki i treść min. 20 znaków).`,
      );
      return;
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
      const result = await createCourseSubmission({
        title: trimmedTitle,
        description: trimmedDescription,
        categoryName,
        estimatedMinutes: Math.round(parsedMinutes),
        coverKey,
        lessons: cleanedLessons,
      });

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

  const renderMainContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center gap-2 rounded-3xl border border-[#E8DCE8] bg-white p-12 text-sm text-[#6B5A73]">
          <Loader2 className="size-5 animate-spin text-[#6C5CFF]" />
          <span>Sprawdzamy Twoje ukończone kursy...</span>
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

    const completedCount = eligibility?.completedCoursesCount ?? 0;
    const requiredCount = eligibility?.requiredCount ?? 1;
    const eligible = Boolean(eligibility?.eligible || completedCount >= requiredCount);

    if (!eligible) {
      return (
        <section
          className="overflow-hidden rounded-3xl p-8 text-white shadow-xl sm:p-10"
          style={{
            background: "linear-gradient(135deg, #2E1C2E 0%, #3E2150 52%, #6C5CFF 100%)",
          }}
        >
          <div className="mx-auto max-w-2xl text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#FFA6CC] text-[#2E1C2E] shadow-lg">
              <Lock className="size-8" />
            </div>
            <h2 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Kreator kursów odblokuje się po ukończeniu 1 kursu
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#EFE3F7]">
              Chcemy, żeby kursy tworzone przez uczniów trzymały super jakość! Najpierw przejdź
              dowolny kurs na platformie, zobacz jak działają lekcje i wróć tutaj, aby podzielić
              się własną wiedzą.
            </p>

            <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-white/20 bg-white/10 p-4">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Postęp odblokowania</span>
                <span className="text-[#FFA6CC]">
                  {completedCount} / {requiredCount} ukończonych kursów
                </span>
              </div>
              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-[#FFA6CC]"
                  style={{ width: `${Math.min(100, (completedCount / requiredCount) * 100)}%` }}
                />
              </div>
            </div>

            <Button
              asChild
              size="lg"
              className="mt-7 gap-2 rounded-2xl bg-[#FFA6CC] px-6 font-extrabold text-[#2E1C2E] hover:bg-[#ff94c2]"
            >
              <Link to="/courses">
                <span>Wybierz pierwszy kurs →</span>
              </Link>
            </Button>
          </div>
        </section>
      );
    }

    return (
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="space-y-6 rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-start gap-3 rounded-2xl border border-[#D4C7F8] bg-[#F5F2FF] p-4 text-xs leading-relaxed text-[#3C22A9]">
          <Info className="mt-0.5 size-4 shrink-0 text-[#6C5CFF]" />
          <p>
            Po wysłaniu kurs trafi do akceptacji administratora. Po zatwierdzeniu pojawi się w
            katalogu kursów, a Ty otrzymasz odznakę{" "}
            <strong className="font-extrabold">Twórca kursów</strong>!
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
                        <Check className="size-3.5" />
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
                Lekcje ({lessons.length}/{MAX_LESSONS})
              </h2>
              <p className="text-xs text-[#6B5A73]">
                Dodaj od {MIN_LESSONS} do {MAX_LESSONS} krótkich, konkretnych lekcji.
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
              <Plus className="size-3.5" />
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
                      <Trash2 className="size-3.5" />
                      <span>Usuń</span>
                    </button>
                  )}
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
                    onChange={(event) => handleLessonChange(index, "title", event.target.value)}
                    maxLength={120}
                    placeholder={`Np. Krok ${index + 1}: Najważniejsza zasada`}
                    className="rounded-xl border-[#E2D6E8] bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor={`lesson-content-${index}`}
                    className="text-xs font-bold text-[#2E1C2E]"
                  >
                    Treść lekcji
                  </Label>
                  <Textarea
                    id={`lesson-content-${index}`}
                    value={lesson.content}
                    onChange={(event) => handleLessonChange(index, "content", event.target.value)}
                    rows={4}
                    maxLength={4000}
                    placeholder="Wyjaśnij temat krok po kroku, podaj konkretny przykład albo krótkie ćwiczenie do zrobienia..."
                    className="rounded-xl border-[#E2D6E8] bg-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {submitError && (
          <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {submitSuccess && (
          <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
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
            autorskich osób trzecich) i udzielam Liderom Jutra bezpłatnej, niewyłącznej licencji na
            publikację na platformie zgodnie z{" "}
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
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}
            <span>{submitPending ? "Wysyłanie..." : "Wyślij do akceptacji administratora"}</span>
          </Button>
        </div>
      </form>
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
              <Award className="size-3.5" />
              <span>Kreator Kursów Ucznia</span>
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Stwórz własny kurs dla społeczności
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-[#EFE3F7] sm:text-sm">
              Ucz innych tego, na czym najlepiej się znasz. Najlepsze kursy uczniów trafiają do
              oficjalnego katalogu Liderów Jutra.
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
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      </header>

      {renderMainContent()}

      <section className="rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm sm:p-7">
        <div className="flex items-center gap-2">
          <BookOpen className="size-5 text-[#6C5CFF]" />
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
                        <Clock className="size-3" />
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
                          <ExternalLink className="size-3.5" />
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
