import { memo } from "react";
import { match } from "ts-pattern";

import Viewer from "~/components/RichText/Viever";
import { RICH_TEXT_VIEWER_VARIANT } from "~/components/RichText/viewerTypes";
import { useOptionalCourseAccessProvider } from "~/modules/Courses/context/CourseAccessProvider";

import AiMentorLesson from "./AiMentorLesson/AiMentorLesson";
import { EmbedLesson } from "./EmbedLesson/EmbedLesson";
import { LiveTrainingLesson } from "./LiveTrainingLesson/LiveTrainingLesson";
import { InteractiveCheckpointsPanel } from "./MicroActivity/InteractiveCheckpointsPanel";
import { MicroActivityPlayer } from "./MicroActivity/MicroActivityPlayer";
import { Quiz } from "./Quiz";
import { ScormLesson } from "./ScormLesson/ScormLesson";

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
          <Viewer
            variant={RICH_TEXT_VIEWER_VARIANT.CONTENT}
            content={lesson?.description ?? ""}
            onVideoEnded={onVideoEnded}
            videoTitle={lesson.title}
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
