import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  ListChecks,
  Video,
} from "lucide-react";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { match } from "ts-pattern";

import Viewer from "~/components/RichText/Viever";
import { RICH_TEXT_VIEWER_VARIANT } from "~/components/RichText/viewerTypes";
import { cn } from "~/lib/utils";
import { useOptionalCourseAccessProvider } from "~/modules/Courses/context/CourseAccessProvider";

import AiMentorLesson from "./AiMentorLesson/AiMentorLesson";
import { EmbedLesson } from "./EmbedLesson/EmbedLesson";
import { LiveTrainingLesson } from "./LiveTrainingLesson/LiveTrainingLesson";
import { InteractiveCheckpointsPanel } from "./MicroActivity/InteractiveCheckpointsPanel";
import { MicroActivityPlayer } from "./MicroActivity/MicroActivityPlayer";
import { Quiz } from "./Quiz";
import { ScormLesson } from "./ScormLesson/ScormLesson";
import { enhanceRichLesson } from "./utils/richLessonEnhancer";

import type { ExtractedLoomVideo } from "./utils/richLessonEnhancer";
import type { SupportedLanguages } from "@repo/shared";
import type { CurrentUserResponse, GetLessonByIdResponse } from "~/api/generated-api";
import type { VideoCoverageSnapshotChange } from "~/components/VideoPlayer/videoCoverage.types";
import type { LessonPreviewUser } from "~/modules/Courses/Lesson/types";

type LessonContentRendererProps = {
  lesson: GetLessonByIdResponse["data"];
  user: CurrentUserResponse["data"] | undefined;
  previewUser?: LessonPreviewUser;
  hideControls?: boolean;
  lessonLoading: boolean;
  onVideoEnded?: (index: number | null) => void;
  onMicroActivityCompleted?: () => void;
  onNextLesson?: () => void;
  videoCoverageTracking?: {
    enabled: boolean;
    showCoverageMarkers?: boolean;
    lessonId: string;
    language: SupportedLanguages;
    onSnapshotChange?: (change: VideoCoverageSnapshotChange) => void;
    onVideoActivated?: (resourceEntityId: string) => void;
  };
  audioCoverageTracking?: {
    enabled: boolean;
    showCoverageMarkers?: boolean;
    lessonId: string;
    learningStateId?: string | null;
    language: SupportedLanguages;
    onSnapshotChange?: (change: VideoCoverageSnapshotChange) => void;
    onAudioActivated?: (resourceEntityId: string) => void;
  };
};

export const LessonContentRenderer = memo(
  ({
    lesson,
    user,
    previewUser,
    hideControls = false,
    lessonLoading,
    onVideoEnded,
    onMicroActivityCompleted,
    onNextLesson,
    videoCoverageTracking,
    audioCoverageTracking,
  }: LessonContentRendererProps) => {
    const courseExperience = useOptionalCourseAccessProvider();
    const isPreviewMode = Boolean(courseExperience?.isPreviewMode);
    const isGuestScormPreview = lesson.type === "scorm" && !user;
    const isRestrictedPreviewActivity =
      isPreviewMode && (lesson.type === "live_training" || isGuestScormPreview);

    if (isRestrictedPreviewActivity) {
      return (
        <Viewer variant={RICH_TEXT_VIEWER_VARIANT.CONTENT} content={lesson.description ?? ""} />
      );
    }

    return match(lesson.type)
      .with("content", () => (
        <>
          <EnhancedRichContentLesson
            lesson={lesson}
            onVideoEnded={onVideoEnded}
            videoCoverageTracking={videoCoverageTracking}
            audioCoverageTracking={audioCoverageTracking}
          />
          {lesson.interactiveCheckpoints && lesson.interactiveCheckpoints.length > 0 && (
            <InteractiveCheckpointsPanel checkpoints={lesson.interactiveCheckpoints} />
          )}
        </>
      ))
      .with("micro_activity", () => (
        <MicroActivityPlayer
          key={lesson.id}
          config={lesson.microActivityConfig}
          isCompleted={Boolean(lesson.lessonCompleted)}
          isPreview={isPreviewMode}
          onComplete={onMicroActivityCompleted}
          onNext={onNextLesson}
        />
      ))
      .with("quiz", () => (
        <Quiz
          key={`${lesson.id}:${lesson.learningStateId ?? "current"}`}
          lesson={lesson}
          userId={user?.id || ""}
        />
      ))
      .with("ai_mentor", () => (
        <AiMentorLesson
          lesson={lesson}
          lessonLoading={lessonLoading}
          previewUser={previewUser}
          hideControls={hideControls}
        />
      ))
      .with("embed", () => (
        <EmbedLesson lessonResources={lesson.lessonResources ?? []} lesson={lesson} />
      ))
      .with("scorm", () => (
        <ScormLesson
          lessonId={lesson.id}
          learningStateId={lesson.learningStateId}
          isPreview={isPreviewMode}
        />
      ))
      .with("live_training", () => <LiveTrainingLesson lesson={lesson} />)
      .otherwise(() => null);
  },
);

LessonContentRenderer.displayName = "LessonContentRenderer";

const LOOM_SANDBOX = "allow-same-origin allow-scripts allow-presentation allow-popups";

type LoomVideoPlayerCardProps = {
  video: ExtractedLoomVideo;
  index: number;
  total: number;
  lessonTitle: string;
};

const LoomVideoPlayerCard = ({ video, index, total, lessonTitle }: LoomVideoPlayerCardProps) => {
  const iframeTitle = total > 1 ? `${lessonTitle} — ${index + 1}/${total}` : lessonTitle;
  const headerLabel =
    total > 1 ? `Wideo do lekcji ${index + 1}/${total} · Loom` : "Wideo do lekcji · Loom";

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E4DDF5] bg-[#1C1221] shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3 text-white">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span className="inline-flex size-7 items-center justify-center rounded-lg bg-[#6C5CFF]/25 text-[#D8D2FF]">
            <Video className="size-4" aria-hidden="true" />
          </span>
          <span>{headerLabel}</span>
        </div>
        <a
          href={video.shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
        >
          Otwórz w nowej karcie
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      </div>
      <div className="relative aspect-video w-full bg-black">
        <iframe
          src={video.embedUrl}
          title={iframeTitle}
          loading="lazy"
          allowFullScreen
          allow="fullscreen; picture-in-picture"
          sandbox={LOOM_SANDBOX}
          className="absolute inset-0 size-full border-0"
        />
      </div>
    </div>
  );
};

type LessonChecklistCardProps = {
  lessonId: string;
  items: string[];
};

const getChecklistStorageKey = (lessonId: string) => `lj:lesson-checklist:${lessonId}`;

const LessonChecklistCard = ({ lessonId, items }: LessonChecklistCardProps) => {
  const [checkedIndexes, setCheckedIndexes] = useState<number[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(getChecklistStorageKey(lessonId));
      if (!saved) {
        setCheckedIndexes([]);
        return;
      }
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        setCheckedIndexes(parsed.filter((value): value is number => typeof value === "number"));
      }
    } catch {
      setCheckedIndexes([]);
    }
  }, [lessonId]);

  const toggleItem = useCallback(
    (index: number) => {
      setCheckedIndexes((prev) => {
        const next = prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index];
        try {
          window.localStorage.setItem(getChecklistStorageKey(lessonId), JSON.stringify(next));
        } catch {
          // Ignore storage quota / privacy mode errors
        }
        return next;
      });
    },
    [lessonId],
  );

  const clearAll = useCallback(() => {
    setCheckedIndexes([]);
    try {
      window.localStorage.removeItem(getChecklistStorageKey(lessonId));
    } catch {
      // Ignore storage errors
    }
  }, [lessonId]);

  const completedCount = checkedIndexes.filter((index) => index >= 0 && index < items.length).length;
  const progressPct = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const headingId = `lesson-checklist-heading-${lessonId}`;

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-2xl border border-[#DDD4F7] bg-[#FAF8FF] p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-8 items-center justify-center rounded-xl bg-[#3C22A9] text-white">
            <ListChecks className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h3 id={headingId} className="text-base font-bold text-[#2E1C2E]">
              Checklista wdrożeniowa
            </h3>
            <p className="text-xs text-[#6B5A73]">
              Odznaczaj wykonane kroki — zapisujemy je w Twojej przeglądarce.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold",
              completedCount === items.length && items.length > 0
                ? "bg-emerald-100 text-emerald-800"
                : "bg-[#3C22A9]/10 text-[#3C22A9]",
            )}
          >
            {completedCount}/{items.length} gotowe
          </span>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-medium text-[#6B5A73] underline underline-offset-2 hover:text-[#2E1C2E]"
            >
              Wyczyść
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E8E1FA]">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            completedCount === items.length ? "bg-emerald-500" : "bg-[#6C5CFF]",
          )}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <ul className="mt-4 space-y-2">
        {items.map((item, index) => {
          const isChecked = checkedIndexes.includes(index);
          return (
            <li key={`${index}-${item.slice(0, 24)}`}>
              <button
                type="button"
                role="checkbox"
                aria-checked={isChecked}
                onClick={() => toggleItem(index)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition",
                  isChecked
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                    : "border-[#E8E1FA] bg-white text-[#2E1C2E] hover:border-[#6C5CFF]/50",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-md border transition",
                    isChecked
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-[#C7BCE3] bg-white",
                  )}
                >
                  {isChecked && <Check className="size-3.5" aria-hidden="true" />}
                </span>
                <span className={cn("leading-relaxed", isChecked && "line-through opacity-75")}>
                  {item}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

type EnhancedRichContentLessonProps = {
  lesson: GetLessonByIdResponse["data"];
  onVideoEnded?: (index: number | null) => void;
  videoCoverageTracking?: LessonContentRendererProps["videoCoverageTracking"];
  audioCoverageTracking?: LessonContentRendererProps["audioCoverageTracking"];
};

const EnhancedRichContentLesson = ({
  lesson,
  onVideoEnded,
  videoCoverageTracking,
  audioCoverageTracking,
}: EnhancedRichContentLessonProps) => {
  const enhanced = useMemo(() => enhanceRichLesson(lesson?.description ?? ""), [lesson?.description]);

  const [openSectionIds, setOpenSectionIds] = useState<Set<string>>(
    () => new Set(enhanced.sections.slice(0, 2).map((section) => section.id)),
  );

  useEffect(() => {
    setOpenSectionIds(new Set(enhanced.sections.slice(0, 2).map((section) => section.id)));
  }, [lesson.id, enhanced.sections]);

  const allSectionsExpanded =
    enhanced.sections.length > 0 && openSectionIds.size >= enhanced.sections.length;

  const toggleSection = useCallback((sectionId: string) => {
    setOpenSectionIds((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  }, []);

  const toggleExpandAll = useCallback(() => {
    setOpenSectionIds((prev) => {
      if (prev.size >= enhanced.sections.length) {
        return new Set(enhanced.sections.slice(0, 2).map((section) => section.id));
      }
      return new Set(enhanced.sections.map((section) => section.id));
    });
  }, [enhanced.sections]);

  const showMetaBar =
    enhanced.readingMinutes > 0 ||
    enhanced.shouldUseCards ||
    enhanced.loomVideos.length > 0 ||
    enhanced.checklistItems.length > 0;

  const renderBody = () => {
    if (enhanced.shouldUseCards) {
      return (
        <div className="space-y-4">
          {enhanced.introHtml && (
            <div className="rounded-2xl border border-[#EAE2F5] bg-white p-5 sm:p-6">
              <Viewer
                variant={RICH_TEXT_VIEWER_VARIANT.CONTENT}
                content={enhanced.introHtml}
                onVideoEnded={onVideoEnded}
                videoTitle={lesson.title}
                videoCoverageTracking={videoCoverageTracking}
                audioCoverageTracking={audioCoverageTracking}
              />
            </div>
          )}

          {enhanced.sections.map((section, index) => {
            const isOpen = openSectionIds.has(section.id);
            const numberLabel = String(index + 1).padStart(2, "0");

            return (
              <section
                key={section.id}
                className={cn(
                  "overflow-hidden rounded-2xl border bg-white transition",
                  isOpen
                    ? "border-[#D8CCF2] shadow-sm"
                    : "border-[#EAE2F5] hover:border-[#C9B9EE]",
                )}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleSection(section.id)}
                  className="flex w-full items-start justify-between gap-3 px-5 py-4 text-left transition hover:bg-[#FAF8FF]"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={cn(
                        "mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                        isOpen ? "bg-[#3C22A9] text-white" : "bg-[#3C22A9]/10 text-[#3C22A9]",
                      )}
                    >
                      {numberLabel}
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-base font-bold leading-snug text-[#2E1C2E] sm:text-lg">
                        {section.title}
                      </h2>
                      {!isOpen && section.previewText && (
                        <p className="mt-1 line-clamp-1 text-xs text-[#6B5A73]">
                          {section.previewText}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {section.readingMinutes > 0 && (
                      <span className="hidden rounded-full bg-[#F3EFFA] px-2 py-0.5 text-[11px] font-medium text-[#5E4C66] sm:inline-flex">
                        ~{section.readingMinutes} min
                      </span>
                    )}
                    <span className="inline-flex size-7 items-center justify-center rounded-lg bg-[#F5F1FC] text-[#3C22A9]">
                      {isOpen ? (
                        <ChevronUp className="size-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="size-4" aria-hidden="true" />
                      )}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-[#F0E9FA] px-5 pb-6 pt-4 sm:px-6">
                    <Viewer
                      variant={RICH_TEXT_VIEWER_VARIANT.CONTENT}
                      content={section.html}
                      onVideoEnded={onVideoEnded}
                      videoTitle={lesson.title}
                      videoCoverageTracking={videoCoverageTracking}
                      audioCoverageTracking={audioCoverageTracking}
                    />
                  </div>
                )}
              </section>
            );
          })}
        </div>
      );
    }

    if (enhanced.bodyHtml) {
      return (
        <Viewer
          variant={RICH_TEXT_VIEWER_VARIANT.CONTENT}
          content={enhanced.bodyHtml}
          onVideoEnded={onVideoEnded}
          videoTitle={lesson.title}
          videoCoverageTracking={videoCoverageTracking}
          audioCoverageTracking={audioCoverageTracking}
        />
      );
    }

    return null;
  };

  return (
    <div className="space-y-6">
      {enhanced.loomVideos.length > 0 && (
        <div className="space-y-4">
          {enhanced.loomVideos.map((video, index) => (
            <LoomVideoPlayerCard
              key={video.id}
              video={video}
              index={index}
              total={enhanced.loomVideos.length}
              lessonTitle={lesson.title}
            />
          ))}
        </div>
      )}

      {showMetaBar && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAE2F5] bg-[#FAF7FC] px-4 py-2.5 text-xs text-[#5E4C66]">
          <div className="flex flex-wrap items-center gap-3">
            {enhanced.readingMinutes > 0 && (
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="size-3.5 text-[#6C5CFF]" aria-hidden="true" />
                ~{enhanced.readingMinutes} min czytania
              </span>
            )}
            {enhanced.shouldUseCards && (
              <span className="rounded-full bg-[#3C22A9]/10 px-2.5 py-0.5 font-semibold text-[#3C22A9]">
                {enhanced.sections.length} sekcje
              </span>
            )}
            {enhanced.checklistItems.length > 0 && (
              <span className="inline-flex items-center gap-1 font-medium text-[#3C22A9]">
                <ListChecks className="size-3.5" aria-hidden="true" />
                Checklista ({enhanced.checklistItems.length})
              </span>
            )}
          </div>

          {enhanced.shouldUseCards && (
            <button
              type="button"
              onClick={toggleExpandAll}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DCD2EE] bg-white px-2.5 py-1 font-semibold text-[#3C22A9] transition hover:border-[#6C5CFF] hover:bg-[#F5F1FF]"
            >
              {allSectionsExpanded ? (
                <>
                  Widok kart
                  <ChevronUp className="size-3.5" aria-hidden="true" />
                </>
              ) : (
                <>
                  Rozwiń wszystkie sekcje
                  <ChevronDown className="size-3.5" aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </div>
      )}

      {renderBody()}

      {enhanced.checklistItems.length > 0 && (
        <LessonChecklistCard lessonId={lesson.id} items={enhanced.checklistItems} />
      )}
    </div>
  );
};
