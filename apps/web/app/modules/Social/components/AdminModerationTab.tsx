import { Link } from "@remix-run/react";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Loader2,
  RefreshCw,
  Rocket,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import {
  fetchAdminReportedProjects,
  resolveAdminProject,
} from "~/modules/Projects/projects.api";
import { getProjectStageLabel, getProjectTypeLabel } from "~/modules/Projects/projects.data";

import {
  SocialApiError,
  fetchAdminModeration,
  formatSocialDate,
  getCategoryMeta,
  getFullName,
  resolveAdminPost,
  reviewAdminCourseSubmission,
} from "../social.api";

import type {
  AdminPostResolveAction,
  AdminReportedPost,
  CourseSubmission,
} from "../social.api";
import type { AdminReportedProject } from "~/modules/Projects/projects.api";

export function AdminModerationTab() {
  const [reportedPosts, setReportedPosts] = useState<AdminReportedPost[]>([]);
  const [reportedProjects, setReportedProjects] = useState<AdminReportedProject[]>([]);
  const [courseSubmissions, setCourseSubmissions] = useState<CourseSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [expandedSubmissionIds, setExpandedSubmissionIds] = useState<Record<string, boolean>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [postReasonMap, setPostReasonMap] = useState<Record<string, string>>({});
  const [projectReasonMap, setProjectReasonMap] = useState<Record<string, string>>({});
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const loadModerationQueue = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const [data, projectsData] = await Promise.all([
        fetchAdminModeration(),
        fetchAdminReportedProjects().catch(() => ({ reportedProjects: [] })),
      ]);
      setReportedPosts(data.reportedPosts ?? []);
      setCourseSubmissions(data.courseSubmissions ?? []);
      setReportedProjects(projectsData.reportedProjects ?? []);
    } catch (error) {
      const message =
        error instanceof SocialApiError
          ? error.message
          : "Nie udało się pobrać kolejki moderacji.";
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadModerationQueue();
  }, [loadModerationQueue]);

  const toggleSubmissionPreview = (id: string) => {
    setExpandedSubmissionIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleReviewSubmission = async (
    submissionId: string,
    action: "approve" | "reject",
  ) => {
    const key = `submission-${submissionId}`;
    setBusyKey(key);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const feedback = feedbackMap[submissionId] ?? "";
      const result = await reviewAdminCourseSubmission(submissionId, action, feedback);
      setCourseSubmissions((prev) =>
        prev.map((item) =>
          item.id === submissionId
            ? {
                ...item,
                ...result.submission,
                publishedCourseId: result.publishedCourseId ?? result.submission.publishedCourseId,
              }
            : item,
        ),
      );
      if (action === "approve") {
        setStatusMessage("Kurs został zatwierdzony i opublikowany w katalogu!");
      } else {
        setStatusMessage("Kurs został odrzucony wraz z informacją zwrotną.");
      }
    } catch (error) {
      const message =
        error instanceof SocialApiError
          ? error.message
          : "Nie udało się zaktualizować statusu kursu.";
      setErrorMessage(message);
    } finally {
      setBusyKey(null);
    }
  };

  const handleResolvePost = async (postId: string, action: AdminPostResolveAction) => {
    const key = `post-${postId}`;
    setBusyKey(key);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const reason = postReasonMap[postId] ?? "";
      await resolveAdminPost(postId, action, reason);
      setReportedPosts((prev) => prev.filter((item) => item.id !== postId));
      setPostReasonMap((prev) => {
        const next = { ...prev };
        delete next[postId];
        return next;
      });
      if (action === "restore") {
        setStatusMessage("Post został przywrócony do społeczności.");
      } else if (action === "hide") {
        setStatusMessage("Post został ukryty przed użytkownikami.");
      } else {
        setStatusMessage("Post został usunięty przez moderatora.");
      }
    } catch (error) {
      const message =
        error instanceof SocialApiError
          ? error.message
          : "Nie udało się wykonać akcji moderacyjnej.";
      setErrorMessage(message);
    } finally {
      setBusyKey(null);
    }
  };

  const handleResolveProject = async (projectId: string, action: "restore" | "remove") => {
    const key = `project-${projectId}`;
    setBusyKey(key);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const reason = projectReasonMap[projectId] ?? "";
      await resolveAdminProject(projectId, action, reason);
      setReportedProjects((prev) => prev.filter((item) => item.id !== projectId));
      setProjectReasonMap((prev) => {
        const next = { ...prev };
        delete next[projectId];
        return next;
      });
      setStatusMessage(
        action === "restore"
          ? "Projekt został przywrócony do Co-Founder Match."
          : "Projekt został usunięty przez moderatora.",
      );
    } catch (error) {
      const message =
        error instanceof SocialApiError
          ? error.message
          : "Nie udało się wykonać akcji moderacyjnej na projekcie.";
      setErrorMessage(message);
    } finally {
      setBusyKey(null);
    }
  };

  const pendingSubmissionsCount = courseSubmissions.filter(
    (item) => item.status === "pending_review",
  ).length;

  const renderSubmissionsList = () => {
    if (loading && courseSubmissions.length === 0) {
      return (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[#E2D6E8] p-10 text-sm text-[#6B5A73]">
          <Loader2 className="size-4 animate-spin text-[#6C5CFF]" />
          <span>Ładowanie zgłoszonych kursów...</span>
        </div>
      );
    }

    if (courseSubmissions.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-[#E2D6E8] bg-[#FAF6FA] p-10 text-center text-sm text-[#6B5A73]">
          Brak zgłoszeń kursów od uczniów.
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {courseSubmissions.map((submission) => {
          const authorName = getFullName(
            submission.author?.firstName,
            submission.author?.lastName,
          );
          const isExpanded = Boolean(expandedSubmissionIds[submission.id]);
          const isBusy = busyKey === `submission-${submission.id}`;
          const isPending = submission.status === "pending_review";

          return (
            <article
              key={submission.id}
              className="space-y-4 rounded-2xl border border-[#ECE2F0] bg-[#FCFAFD] p-5"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <img
                  src={submission.coverKey}
                  alt=""
                  className="h-24 w-full shrink-0 rounded-xl object-cover sm:w-36"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-[#3C22A9]/10 px-2.5 py-0.5 font-bold text-[#3C22A9]">
                        {submission.categoryName}
                      </span>
                      <span className="font-semibold text-[#6B5A73]">Autor: {authorName}</span>
                      <span className="text-[#7D6C85]">· {submission.estimatedMinutes} min</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-[#7D6C85]">
                      <Clock className="size-3.5" />
                      <span>{formatSocialDate(submission.createdAt)}</span>
                    </span>
                  </div>

                  <h4 className="text-base font-extrabold text-[#2E1C2E]">
                    {submission.title}
                  </h4>
                  <p className="text-sm text-[#4A374C]">{submission.description}</p>

                  <button
                    type="button"
                    onClick={() => toggleSubmissionPreview(submission.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6C5CFF] hover:underline"
                  >
                    {isExpanded ? (
                      <ChevronUp className="size-4" />
                    ) : (
                      <ChevronDown className="size-4" />
                    )}
                    <span>
                      {isExpanded
                        ? "Ukryj podgląd lekcji"
                        : `Podgląd lekcji (${submission.lessons?.length ?? 0})`}
                    </span>
                  </button>
                </div>
              </div>

              {isExpanded && submission.lessons && submission.lessons.length > 0 && (
                <div className="space-y-2.5 border-t border-[#E8DCE8] pt-4">
                  {submission.lessons.map((lesson, index) => (
                    <div
                      key={`${submission.id}-lesson-${index + 1}`}
                      className="rounded-xl border border-[#EFE6F3] bg-white p-3.5"
                    >
                      <p className="text-xs font-extrabold text-[#2E1C2E]">
                        Lekcja {index + 1}: {lesson.title}
                      </p>
                      <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-[#4A374C]">
                        {lesson.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {isPending ? (
                <div className="space-y-3 border-t border-[#E8DCE8] pt-4">
                  <label
                    htmlFor={`admin-feedback-${submission.id}`}
                    className="block text-xs font-bold text-[#2E1C2E]"
                  >
                    Opcjonalny komentarz dla autora (widoczny przy odrzuceniu)
                  </label>
                  <Textarea
                    id={`admin-feedback-${submission.id}`}
                    value={feedbackMap[submission.id] ?? ""}
                    onChange={(event) =>
                      setFeedbackMap((prev) => ({
                        ...prev,
                        [submission.id]: event.target.value,
                      }))
                    }
                    rows={2}
                    placeholder="Np. świetny temat, dopisz proszę przykład w lekcji 2..."
                    className="rounded-xl border-[#E2D6E8] bg-white text-xs"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => void handleReviewSubmission(submission.id, "approve")}
                      className="gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      {isBusy ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="size-3.5" />
                      )}
                      <span>Zatwierdź i opublikuj</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => void handleReviewSubmission(submission.id, "reject")}
                      className="gap-1.5 rounded-xl border-rose-300 text-xs font-bold text-rose-700 hover:bg-rose-50"
                    >
                      <XCircle className="size-3.5" />
                      <span>Odrzuć</span>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E8DCE8] pt-3 text-xs">
                  <span
                    className={
                      submission.status === "approved"
                        ? "font-bold text-emerald-700"
                        : "font-bold text-rose-700"
                    }
                  >
                    {submission.status === "approved" ? "Opublikowany ✓" : "Odrzucony"}
                  </span>
                  {submission.publishedCourseId && (
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="gap-1.5 rounded-xl text-xs"
                    >
                      <Link to={`/course/${encodeURIComponent(submission.publishedCourseId)}`}>
                        <span>Otwórz kurs</span>
                        <ExternalLink className="size-3.5" />
                      </Link>
                    </Button>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    );
  };

  const renderReportedPostsList = () => {
    if (loading && reportedPosts.length === 0) {
      return (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[#E2D6E8] p-10 text-sm text-[#6B5A73]">
          <Loader2 className="size-4 animate-spin text-[#6C5CFF]" />
          <span>Ładowanie zgłoszonych postów...</span>
        </div>
      );
    }

    if (reportedPosts.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-[#E2D6E8] bg-[#FAF6FA] p-10 text-center text-sm text-[#6B5A73]">
          Czysto! Brak zgłoszonych postów w kolejce moderacji.
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {reportedPosts.map((post) => {
          const authorName = getFullName(post.author.firstName, post.author.lastName);
          const categoryMeta = getCategoryMeta(post.category);
          const isBusy = busyKey === `post-${post.id}`;
          const uniqueReasons = Array.from(
            new Set((post.reports ?? []).map((entry) => entry.reason).filter(Boolean)),
          );

          return (
            <article
              key={post.id}
              className="space-y-3 rounded-2xl border border-[#F3D1DF] bg-[#FFF8FB] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${categoryMeta.badgeClass}`}
                  >
                    {categoryMeta.shortLabel}
                  </span>
                  <span className="font-bold text-[#2E1C2E]">Autor: {authorName}</span>
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-bold text-rose-800">
                    Zgłoszenia: {post.reportsCount}
                  </span>
                </div>
                <span className="text-[#7D6C85]">{formatSocialDate(post.createdAt)}</span>
              </div>

              {uniqueReasons.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {uniqueReasons.map((reason) => (
                    <span
                      key={`${post.id}-${reason}`}
                      className="rounded-full border border-[#F3B4D1] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#8E1E57]"
                    >
                      {reason}
                    </span>
                  ))}
                </div>
              )}

              <p className="whitespace-pre-wrap break-words rounded-xl border border-[#EFE6F3] bg-white p-3.5 text-sm text-[#2E1C2E]">
                {post.content}
              </p>

              {post.imageUrl && (
                <img
                  src={post.imageUrl}
                  alt=""
                  className="max-h-64 rounded-xl border border-[#ECE2F0] object-cover"
                />
              )}

              <div className="space-y-1.5 pt-1">
                <label
                  htmlFor={`post-dsa-reason-${post.id}`}
                  className="block text-xs font-bold text-[#2E1C2E]"
                >
                  Powód decyzji moderacyjnej (DSA art. 17)
                </label>
                <Input
                  id={`post-dsa-reason-${post.id}`}
                  value={postReasonMap[post.id] ?? ""}
                  onChange={(event) =>
                    setPostReasonMap((prev) => ({ ...prev, [post.id]: event.target.value }))
                  }
                  maxLength={300}
                  placeholder="Opcjonalnie: podaj uzasadnienie decyzji dla autora"
                  className="rounded-xl border-[#E2D6E8] bg-white text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => void handleResolvePost(post.id, "restore")}
                  className="gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  {isBusy ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="size-3.5" />
                  )}
                  <span>Przywróć</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => void handleResolvePost(post.id, "hide")}
                  className="gap-1.5 rounded-xl border-amber-300 text-xs font-bold text-amber-800 hover:bg-amber-50"
                >
                  <span>Ukryj</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => void handleResolvePost(post.id, "delete")}
                  className="gap-1.5 rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-700"
                >
                  <Trash2 className="size-3.5" />
                  <span>Usuń post</span>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    );
  };

  const renderReportedProjectsList = () => {
    if (loading && reportedProjects.length === 0) {
      return (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[#E2D6E8] p-10 text-sm text-[#6B5A73]">
          <Loader2 className="size-4 animate-spin text-[#6C5CFF]" />
          <span>Ładowanie zgłoszonych projektów...</span>
        </div>
      );
    }

    if (reportedProjects.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-[#E2D6E8] bg-[#FAF6FA] p-10 text-center text-sm text-[#6B5A73]">
          Czysto! Brak zgłoszonych projektów w kolejce moderacji.
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {reportedProjects.map((project) => {
          const isBusy = busyKey === `project-${project.id}`;
          const uniqueReasons = Array.from(
            new Set((project.reports ?? []).map((entry) => entry.reason).filter(Boolean)),
          );
          const ownerLabel = project.owner
            ? getFullName(project.owner.firstName, project.owner.lastName)
            : project.ownerId;

          return (
            <article
              key={project.id}
              className="space-y-3 rounded-2xl border border-[#D4C7F8] bg-[#FAF8FF] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#EDE9FF] px-2.5 py-0.5 text-[10px] font-bold text-[#4C35DE]">
                    {getProjectTypeLabel(project.projectType)}
                  </span>
                  <span className="rounded-full bg-[#FAF6FA] px-2.5 py-0.5 text-[10px] font-semibold text-[#5E4D66]">
                    {getProjectStageLabel(project.stage)}
                  </span>
                  <span className="font-bold text-[#2E1C2E]">Autor: {ownerLabel}</span>
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-bold text-rose-800">
                    Zgłoszenia: {project.reportsCount ?? 0}
                  </span>
                </div>
                <span className="text-[#7D6C85]">{formatSocialDate(project.createdAt)}</span>
              </div>

              {uniqueReasons.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {uniqueReasons.map((reason) => (
                    <span
                      key={`${project.id}-${reason}`}
                      className="rounded-full border border-[#F3B4D1] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#8E1E57]"
                    >
                      {reason}
                    </span>
                  ))}
                </div>
              )}

              <div className="space-y-1 rounded-xl border border-[#EFE6F3] bg-white p-3.5">
                <h4 className="text-sm font-extrabold text-[#2E1C2E]">{project.title}</h4>
                <p className="text-xs font-semibold text-[#4C35DE]">{project.oneLiner}</p>
                <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-[#4A374C]">
                  {project.description}
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor={`project-dsa-reason-${project.id}`}
                  className="block text-xs font-bold text-[#2E1C2E]"
                >
                  Powód decyzji moderacyjnej (DSA art. 17)
                </label>
                <Input
                  id={`project-dsa-reason-${project.id}`}
                  value={projectReasonMap[project.id] ?? ""}
                  onChange={(event) =>
                    setProjectReasonMap((prev) => ({
                      ...prev,
                      [project.id]: event.target.value,
                    }))
                  }
                  maxLength={300}
                  placeholder="Opcjonalnie: podaj uzasadnienie decyzji dla autora"
                  className="rounded-xl border-[#E2D6E8] bg-white text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => void handleResolveProject(project.id, "restore")}
                  className="gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  {isBusy ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="size-3.5" />
                  )}
                  <span>Przywróć</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => void handleResolveProject(project.id, "remove")}
                  className="gap-1.5 rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-700"
                >
                  <Trash2 className="size-3.5" />
                  <span>Usuń projekt</span>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-[#6C5CFF]" />
            <h2 className="text-xl font-bold text-[#2E1C2E]">
              Moderacja społeczności i kursy uczniów
            </h2>
          </div>
          <p className="text-sm text-[#6B5A73]">
            {pendingSubmissionsCount} kursów oczekuje na decyzję · {reportedPosts.length}{" "}
            zgłoszonych postów · {reportedProjects.length} zgłoszonych projektów
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadModerationQueue()}
          disabled={loading}
          className="gap-1.5 rounded-xl"
        >
          <RefreshCw className={loading ? "size-4 animate-spin" : "size-4"} />
          <span>Odśwież kolejkę</span>
        </Button>
      </section>

      {errorMessage && (
        <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {statusMessage && (
        <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      <section className="space-y-4 rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <BookOpen className="size-5 text-[#6C5CFF]" />
          <h3 className="text-lg font-extrabold text-[#2E1C2E]">
            Kursy uczniów do zatwierdzenia
          </h3>
        </div>

        {renderSubmissionsList()}
      </section>

      <section className="space-y-4 rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <ShieldAlert className="size-5 text-[#9E2A63]" />
          <h3 className="text-lg font-extrabold text-[#2E1C2E]">Zgłoszone posty</h3>
        </div>

        {renderReportedPostsList()}
      </section>

      <section className="space-y-4 rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Rocket className="size-5 text-[#6C5CFF]" />
          <h3 className="text-lg font-extrabold text-[#2E1C2E]">
            Zgłoszone projekty (Co-Founder Match)
          </h3>
        </div>

        {renderReportedProjectsList()}
      </section>
    </div>
  );
}
