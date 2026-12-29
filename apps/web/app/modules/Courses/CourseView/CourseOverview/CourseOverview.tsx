import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@remix-run/react";
import {
  COURSE_ORIGIN_TYPES,
  ENTITY_TYPES,
  MAX_COURSE_TRAILER_VIDEO_SIZE_BYTES,
  PERMISSIONS,
} from "@repo/shared";
import { Settings, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useToggleCourseStudentMode } from "~/api/mutations";
import useGenerateMissingTranslations from "~/api/mutations/admin/useGenerateMissingTranslations";
import { useInitVideoUpload } from "~/api/mutations/admin/useInitVideoUpload";
import { useUpdateCourse } from "~/api/mutations/admin/useUpdateCourse";
import { useUpdateCourseMedia } from "~/api/mutations/admin/useUpdateCourseMedia";
import { useCategories, useCurrentUser } from "~/api/queries";
import { hasPermission } from "~/common/permissions/permission.utils";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "~/components/ui/dialog";
import { useToast } from "~/components/ui/use-toast";
import { useTusVideoUpload } from "~/hooks/useTusVideoUpload";
import { cn } from "~/lib/utils";
import { useObjectUrl } from "~/modules/Admin/AddCourse/hooks/useObjectUrl";
import { LessonType } from "~/modules/Admin/EditCourse/EditCourse.types";
import { useCourseAccessProvider } from "~/modules/Courses/context/CourseAccessProvider";
import { navigateToNextLesson } from "~/modules/Courses/utils/navigateToNextLesson";

import {
  COURSE_LANGUAGE_DIALOG_HANDLES,
  COURSE_OVERVIEW_HANDLES,
} from "../../../../../e2e/data/courses/handles";

import CourseCategoryEditor from "./CourseCategoryEditor";
import { CourseHeroMeta } from "./CourseHeroMeta";
import { COURSE_HERO_PLACEHOLDER_BACKGROUND } from "./courseHeroPlaceholder";
import CourseHeroProgress from "./CourseHeroProgress";
import CourseMediaModal from "./CourseMediaModal";
import { courseOverviewFormSchema, type CourseOverviewFormValues } from "./CourseOverview.schema";
import CourseOverviewActions from "./CourseOverviewActions";
import CourseSettingsDrawer from "./CourseSettingsDrawer";
import CourseTitleEditor from "./CourseTitleEditor";

import type { SupportedLanguages } from "@repo/shared";
import type { ReactNode } from "react";

const WIDE_BANNER_RATIO_THRESHOLD = 2.05;

type CourseOverviewHeroCoverProps = {
  alt: string;
  children?: ReactNode;
  imagePosition?: number;
  imageUrl?: string;
};

function CourseOverviewHeroCover({
  alt,
  children,
  imagePosition = 50,
  imageUrl,
}: CourseOverviewHeroCoverProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [isWideBanner, setIsWideBanner] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalHeight > 0) {
      setIsWideBanner(img.naturalWidth / img.naturalHeight > WIDE_BANNER_RATIO_THRESHOLD);
      return;
    }

    setIsWideBanner(false);
  }, [imageUrl]);

  return (
    <div
      className={cn(
        "relative aspect-video w-full min-w-0 overflow-hidden rounded-mds-card shadow-md ring-1 ring-inset ring-black/10 dark:ring-white/15",
        isWideBanner && "bg-[#070714]",
      )}
    >
      <div
        role="img"
        aria-label={alt}
        style={
          isWideBanner
            ? undefined
            : {
                backgroundImage: COURSE_HERO_PLACEHOLDER_BACKGROUND,
                backgroundPosition: `center ${imagePosition}%`,
              }
        }
        className={cn(
          "absolute inset-0 size-full",
          isWideBanner ? "bg-[#070714]" : "bg-cover bg-no-repeat",
        )}
      >
        {imageUrl && (
          <img
            ref={imgRef}
            src={imageUrl}
            alt=""
            aria-hidden="true"
            loading="eager"
            className={cn("size-full", isWideBanner ? "object-contain p-3" : "object-cover")}
            style={
              isWideBanner
                ? { objectPosition: "center center" }
                : { objectPosition: `center ${imagePosition}%` }
            }
            onLoad={(event) => {
              const { naturalWidth, naturalHeight } = event.currentTarget;
              setIsWideBanner(
                naturalHeight > 0 && naturalWidth / naturalHeight > WIDE_BANNER_RATIO_THRESHOLD,
              );
            }}
            onError={() => {
              setIsWideBanner(false);
            }}
          />
        )}
      </div>
      {children}
    </div>
  );
}

type CourseHeroProps = {
  idOrSlug: string;
  language: SupportedLanguages;
  openGenerateTranslationModal: boolean;
  setOpenGenerateTranslationModal: (open: boolean) => void;
};

export default function CourseOverview({
  idOrSlug,
  language,
  openGenerateTranslationModal,
  setOpenGenerateTranslationModal,
}: CourseHeroProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const navigate = useNavigate();
  const {
    course,
    isAdminExperience,
    isCourseStudentModeActive,
    isEffectiveStudentExperience,
    isPreviewMode,
  } = useCourseAccessProvider();

  const isSharedCourse = course.originType === COURSE_ORIGIN_TYPES.EXPORTED;
  const canEditCourseMetadata = isAdminExperience && !isSharedCourse;

  const { data: currentUser } = useCurrentUser();
  const { data: categories = [] } = useCategories({
    language,
  });
  const canManageCategories = hasPermission(
    currentUser?.permissions ?? [],
    PERMISSIONS.CATEGORY_MANAGE,
  );
  const { mutate: toggleLearningMode, isPending: isTogglingLearningMode } =
    useToggleCourseStudentMode(course.id);
  const { mutateAsync: updateCourse, isPending: isUpdatingCourse } = useUpdateCourse();
  const { mutateAsync: updateCourseMedia, isPending: isUpdatingMedia } = useUpdateCourseMedia();
  const { mutateAsync: initVideoUpload, isPending: isInitializingTrailer } = useInitVideoUpload();
  const { mutate: generateTranslations, isPending: isGeneratingTranslations } =
    useGenerateMissingTranslations();
  const { getSessionForFile, uploadVideo, isUploading: isUploadingTrailer } = useTusVideoUpload();

  const showHeroProgress = isEffectiveStudentExperience && !isAdminExperience;

  const savedImagePosition = course.thumbnailPositionY ?? 50;
  const heroImageUrl = course.thumbnailUrl;

  const imageInputRef = useRef<HTMLInputElement>(null);
  const trailerInputRef = useRef<HTMLInputElement>(null);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingCategory, setIsEditingCategory] = useState(false);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);

  const { handleSubmit, reset, setValue, watch } = useForm<CourseOverviewFormValues>({
    resolver: zodResolver(courseOverviewFormSchema),
    defaultValues: {
      categoryId: course.categoryId ?? "",
      heroImagePosition: savedImagePosition,
      imageFile: null,
      title: course.title,
      trailerFile: null,
    },
  });
  const { categoryId, heroImagePosition, imageFile, title, trailerFile } = watch();

  const selectedImagePreviewUrl = useObjectUrl(imageFile);
  const imagePreviewUrl = selectedImagePreviewUrl ?? heroImageUrl;
  const selectedCategoryTitle =
    categories.find((category) => category.id === categoryId)?.title ?? course.category;
  const supportedScormLessonTypes = new Set<LessonType>([
    LessonType.CONTENT,
    LessonType.QUIZ,
    LessonType.EMBED,
    LessonType.SCORM,
  ]);
  const unsupportedScormExportLessonCount = course.chapters.reduce(
    (total, chapter) =>
      total +
      chapter.lessons.filter((lesson) => !supportedScormLessonTypes.has(lesson.type)).length,
    0,
  );

  useEffect(() => {
    reset({
      categoryId: course.categoryId ?? "",
      heroImagePosition: savedImagePosition,
      imageFile: null,
      title: course.title,
      trailerFile: null,
    });
  }, [course.categoryId, course.title, reset, savedImagePosition]);

  const resetMediaDraft = () => {
    setValue("imageFile", null);
    setValue("trailerFile", null);
    setValue("heroImagePosition", savedImagePosition);

    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }

    if (trailerInputRef.current) {
      trailerInputRef.current.value = "";
    }
  };

  const handleImageSelection = (file: File) => {
    setValue("imageFile", file, { shouldDirty: true, shouldValidate: true });
  };

  const handleTrailerSelection = (file: File) => {
    if (file.size > MAX_COURSE_TRAILER_VIDEO_SIZE_BYTES) {
      toast({
        description: t("uploadFile.toast.videoTooLarge"),
        variant: "destructive",
      });

      if (trailerInputRef.current) trailerInputRef.current.value = "";

      return;
    }

    setValue("trailerFile", file, { shouldDirty: true, shouldValidate: true });
  };

  const openMediaModal = () => {
    resetMediaDraft();
    setIsMediaModalOpen(true);
  };

  const closeMediaModal = () => {
    resetMediaDraft();
    setIsMediaModalOpen(false);
  };

  const saveMediaSettings = handleSubmit(async (values) => {
    const selectedTrailer = values.trailerFile;

    if (selectedTrailer) {
      const session = await getSessionForFile({
        file: selectedTrailer,
        init: () =>
          initVideoUpload({
            filename: selectedTrailer.name,
            sizeBytes: selectedTrailer.size,
            mimeType: selectedTrailer.type,
            title: selectedTrailer.name,
            resource: ENTITY_TYPES.COURSE,
            entityId: course.id,
            entityType: ENTITY_TYPES.COURSE,
            relationshipType: "trailer",
          }),
      });

      await uploadVideo({ file: selectedTrailer, session });
    }

    await updateCourseMedia({
      courseId: course.id,
      data: {
        language,
        thumbnailPositionY: values.heroImagePosition,
        ...(values.imageFile ? { image: values.imageFile } : {}),
      },
    });

    resetMediaDraft();
    setIsMediaModalOpen(false);
  });

  const isSavingMedia = isUpdatingMedia || isInitializingTrailer || isUploadingTrailer;

  const handleToggleLearningMode = () => {
    toggleLearningMode({ enabled: !isCourseStudentModeActive });
  };

  const handleContinueLearning = () => {
    navigateToNextLesson(course, navigate, { openFirstLesson: isPreviewMode });
  };

  const handleEnrollmentCompleted = () => {
    navigateToNextLesson(course, navigate, { openFirstLesson: true });
  };

  const handleGenerateTranslations = () => {
    generateTranslations({ courseId: course.id, language });
    setOpenGenerateTranslationModal(false);
  };

  const handleCancelTitleEdit = () => {
    setValue("title", course.title);
    setIsEditingTitle(false);
  };

  const handleCategoryChange = async (nextCategoryId: string) => {
    if (nextCategoryId === course.categoryId) {
      setIsEditingCategory(false);
      return;
    }

    const nextCategoryTitle =
      categories.find((category) => category.id === nextCategoryId)?.title ?? course.category;

    // Shown at once; a failed save puts the old category back and shows an error toast.
    setValue("categoryId", nextCategoryId);
    setIsEditingCategory(false);

    await updateCourse({
      courseId: course.id,
      data: {
        categoryId: nextCategoryId,
        language,
      },
      courseOverviewCache: {
        categoryTitle: nextCategoryTitle,
        idOrSlug,
        language,
      },
    }).catch(() => {});
  };

  const handleSaveCourseTitle = async () => {
    const normalizedTitle = title.trim();

    if (!normalizedTitle) {
      handleCancelTitleEdit();
      return;
    }

    if (normalizedTitle === course.title) {
      setIsEditingTitle(false);
      return;
    }

    // Shown at once; a failed save puts the old title back and shows an error toast.
    setValue("title", normalizedTitle);
    setIsEditingTitle(false);

    await updateCourse({
      courseId: course.id,
      data: {
        title: normalizedTitle,
        language,
      },
      courseOverviewCache: { idOrSlug, language },
    }).catch(() => {});
  };

  return (
    <section
      data-testid={COURSE_OVERVIEW_HANDLES.HERO}
      className="grid w-full min-w-0 max-w-full gap-mds-24 rounded-mds-card bg-primary-700 p-mds-24 text-white md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:items-center"
    >
      <div
        data-testid={COURSE_OVERVIEW_HANDLES.HERO_CONTENT}
        className="flex min-w-0 max-w-full flex-col items-start gap-mds-8"
      >
        <CourseCategoryEditor
          categoryId={categoryId}
          categoryTitle={selectedCategoryTitle}
          categories={categories}
          canEdit={canEditCourseMetadata}
          canManageCategories={canManageCategories}
          disabled={isUpdatingCourse}
          isEditing={isEditingCategory}
          onChange={handleCategoryChange}
          onClose={() => setIsEditingCategory(false)}
          onEdit={() => setIsEditingCategory(true)}
        />

        <CourseTitleEditor
          title={title}
          canEdit={canEditCourseMetadata}
          disabled={isUpdatingCourse}
          isEditing={isEditingTitle}
          onCancel={handleCancelTitleEdit}
          onChange={(nextTitle) =>
            setValue("title", nextTitle, { shouldDirty: true, shouldValidate: true })
          }
          onEdit={() => setIsEditingTitle(true)}
          onSave={handleSaveCourseTitle}
          placeholder={t("modernCourseView.overview.titlePlaceholder")}
        />

        <CourseHeroMeta />

        <div className="mt-mds-8 flex flex-wrap items-center gap-mds-12">
          <CourseOverviewActions
            isTogglingLearningMode={isTogglingLearningMode}
            onToggleLearningMode={handleToggleLearningMode}
            onContinueLearning={handleContinueLearning}
            onEnrollmentCompleted={handleEnrollmentCompleted}
          />

          {isAdminExperience && (
            <Button
              variant="outline-inverse"
              size="lg"
              data-testid={COURSE_OVERVIEW_HANDLES.SETTINGS_BUTTON}
              onClick={() => setShowSettingsDrawer(true)}
              className="flex max-w-full items-center gap-2 px-mds-16 sm:px-[var(--mds-space-32)]"
            >
              <Settings aria-hidden className="size-4 shrink-0" />
              <span
                data-testid={COURSE_OVERVIEW_HANDLES.SETTINGS_BUTTON_LABEL}
                className="min-w-0 truncate"
              >
                {t("modernCourseView.overview.courseSettings")}
              </span>
            </Button>
          )}
        </div>
      </div>

      <div className="relative min-w-0">
        <CourseOverviewHeroCover
          alt={course.title}
          imageUrl={heroImageUrl}
          imagePosition={course.thumbnailPositionY}
        >
          {canEditCourseMetadata && (
            <Button
              variant="outline"
              size="sm"
              onClick={openMediaModal}
              data-testid={COURSE_OVERVIEW_HANDLES.EDIT_MEDIA_BUTTON}
              className="absolute right-mds-12 top-mds-12 z-10 flex items-center gap-2"
            >
              <Upload aria-hidden className="size-4 shrink-0" />
              <span data-testid={COURSE_OVERVIEW_HANDLES.EDIT_MEDIA_BUTTON_LABEL}>
                {t("modernCourseView.overview.editMedia")}
              </span>
            </Button>
          )}
        </CourseOverviewHeroCover>

        {showHeroProgress && (
          <CourseHeroProgress
            completedChapterCount={course.completedChapterCount ?? 0}
            courseChapterCount={course.courseChapterCount}
            progressPercentage={course.progressPercentage}
            className="mt-mds-16 md:absolute md:-left-mds-24 md:bottom-mds-24 md:mt-0"
          />
        )}
      </div>

      {isMediaModalOpen && (
        <CourseMediaModal
          imagePreviewUrl={imagePreviewUrl}
          heroImagePositionDraft={heroImagePosition}
          imageInputRef={imageInputRef}
          trailerInputRef={trailerInputRef}
          isSaving={isSavingMedia}
          onClose={closeMediaModal}
          onSave={saveMediaSettings}
          onPositionChange={(position) =>
            setValue("heroImagePosition", position, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          onImageSelection={handleImageSelection}
          onTrailerSelection={handleTrailerSelection}
          selectedTrailerFile={trailerFile}
        />
      )}

      <Dialog open={openGenerateTranslationModal} onOpenChange={setOpenGenerateTranslationModal}>
        <DialogContent data-testid={COURSE_LANGUAGE_DIALOG_HANDLES.GENERATE_DIALOG}>
          <DialogTitle>{t("adminCourseView.common.generateMissingTranslations")}</DialogTitle>
          <DialogDescription>
            {t("adminCourseView.common.generateMissingTranslationsDescription")}
          </DialogDescription>
          <DialogFooter>
            <DialogClose asChild>
              <Button
                data-testid={COURSE_LANGUAGE_DIALOG_HANDLES.GENERATE_CANCEL_BUTTON}
                variant="outline"
              >
                {t("contentCreatorView.button.cancel")}
              </Button>
            </DialogClose>
            <Button
              data-testid={COURSE_LANGUAGE_DIALOG_HANDLES.GENERATE_CONFIRM_BUTTON}
              type="button"
              onClick={handleGenerateTranslations}
              disabled={isGeneratingTranslations}
            >
              {t("contentCreatorView.button.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CourseSettingsDrawer
        currency={course.currency}
        courseId={course.id}
        isArchived={course.isArchived ?? false}
        language={language}
        isSharedCourse={isSharedCourse}
        onOpenChange={setShowSettingsDrawer}
        open={showSettingsDrawer}
        priceInCents={course.priceInCents}
        status={course.status}
        title={t("modernCourseView.overview.courseSettings")}
        unsupportedLessonCount={unsupportedScormExportLessonCount}
      />
    </section>
  );
}
