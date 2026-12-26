import { Link } from "@remix-run/react";
import { PERMISSIONS, stripHtmlTags } from "@repo/shared";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Award, BookOpen, Check, Clock, Play, PlusIcon } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  useAvailableCourses,
  useCurrentUser,
  useInfiniteAvailableCourseCategories,
} from "~/api/queries";
import { studentCoursesQueryOptions } from "~/api/queries/useStudentCourses";
import { studentDashboardSummaryQueryOptions } from "~/api/queries/useStudentDashboardSummary";
import DefaultPhotoCourse from "~/assets/svgs/default-photo-course.svg";
import { PageWrapper } from "~/components/PageWrapper";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";
import { usePermissions } from "~/hooks/usePermissions";
import { cn } from "~/lib/utils";
import { ADD_COURSE_FROM_CATALOGUE_PATH } from "~/modules/Admin/AddCourse/utils/addCourseOrigin";
import {
  COURSES_VIEW_ACTIONS_CLASS_NAME,
  CoursesViewToggle,
} from "~/modules/Courses/components/CoursesViewToggle";
import { CreateCourseButton } from "~/modules/Courses/components/CreateCourseButton";
import { COURSES_VIEWS } from "~/modules/Courses/utils/coursesView";
import { useLanguageStore } from "~/modules/Dashboard/Settings/Language/LanguageStore";
import { CERTIFICATES_SECTION_ID } from "~/modules/Profile/Certificates/certificates.constants";

import { COURSES_PAGE_HANDLES } from "../../../../../e2e/data/courses/handles";

import { AddCategoryRow } from "./admin/AddCategoryRow";
import { formatDuration } from "./utils";

import type {
  GetAvailableCoursesResponse,
  GetStudentCoursesResponse,
} from "~/api/generated-api";

const ALL_CATEGORIES_FILTER = "__all__";
const TOOLBAR_CATEGORY_PAGE_SIZE = 100;

type CatalogCourse =
  | GetAvailableCoursesResponse["data"][number]
  | GetStudentCoursesResponse["data"][number];

type PendingCategory = { id: string; title: string };

type CategoryFilterOption = {
  title: string;
  count: number;
};

type NextLessonInfo = {
  lessonId: string;
  slug: string;
};

const formatPolishCoursesSubtitle = (count: number): string => {
  if (count <= 0) {
    return "Krótkie, praktyczne kursy dla młodych liderek i liderów — zacznij w 1 kliknięcie.";
  }

  if (count === 1) {
    return "Rozpocznij krótki kurs praktyczny i zdobądź certyfikat ukończenia.";
  }

  const mod10 = count % 10;
  const mod100 = count % 100;
  const noun =
    mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
      ? `${count} krótkie kursy praktyczne`
      : `${count} krótkich kursów praktycznych`;

  return `Wybierz jeden z ${noun} i zdobądź certyfikat ukończenia.`;
};

const getCourseHref = (course: CatalogCourse, nextLesson?: NextLessonInfo): string => {
  if (nextLesson?.lessonId && course.enrolled && !course.isCompleted) {
    return `/course/${nextLesson.slug || course.slug || course.id}/lesson/${nextLesson.lessonId}`;
  }

  return `/course/${course.slug || course.id}`;
};

type CatalogCourseCardProps = {
  course: CatalogCourse;
  nextLesson?: NextLessonInfo;
  canManageCourses: boolean;
  lessonsLabel?: string;
};

const CatalogCourseCard = ({
  course,
  nextLesson,
  canManageCourses,
  lessonsLabel,
}: CatalogCourseCardProps) => {
  const roundedProgress = Math.min(100, Math.max(0, Math.round(course.progressPercentage ?? 0)));
  const isCompleted = Boolean(course.isCompleted || roundedProgress >= 100);
  const isInProgress = Boolean(course.enrolled && roundedProgress > 0 && !isCompleted);
  const durationLabel = formatDuration(course.estimatedDurationMinutes);
  const metaParts = [durationLabel, lessonsLabel].filter(Boolean).join(" · ");
  const plainDescription = useMemo(
    () => (course.description ? stripHtmlTags(course.description).trim() : ""),
    [course.description],
  );
  const detailHref = `/course/${course.slug || course.id}`;
  const actionHref = getCourseHref(course, nextLesson);
  const showAdminStatusBadge = canManageCourses && course.status && course.status !== "published";

  const statusLabel = course.status === "private" ? "Prywatny" : "Szkic";

  return (
    <article
      data-testid={COURSES_PAGE_HANDLES.courseCard(course.title)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3C22A9]/30 hover:shadow-md"
    >
      <Link
        to={detailHref}
        className="relative block aspect-video w-full overflow-hidden bg-[#2E1C2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3C22A9] focus-visible:ring-offset-2"
      >
        <img
          src={course.thumbnailUrl || DefaultPhotoCourse}
          alt={course.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          onError={(event) => {
            (event.currentTarget as HTMLImageElement).src = DefaultPhotoCourse;
          }}
        />

        {(isCompleted || showAdminStatusBadge) && (
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-2.5 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
                <Check className="size-3.5" aria-hidden="true" />
                Ukończono
              </span>
            )}
            {showAdminStatusBadge && (
              <span className="inline-flex items-center rounded-full bg-neutral-900/85 px-2.5 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
                {statusLabel}
              </span>
            )}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          {course.category ? (
            <span className="inline-flex max-w-full truncate rounded-full bg-[#3C22A9]/10 px-2.5 py-0.5 text-xs font-semibold text-[#3C22A9]">
              {course.category}
            </span>
          ) : (
            <span />
          )}

          {metaParts && (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-neutral-500">
              {durationLabel ? (
                <Clock className="size-3.5" aria-hidden="true" />
              ) : (
                <BookOpen className="size-3.5" aria-hidden="true" />
              )}
              {metaParts}
            </span>
          )}
        </div>

        <h3 className="line-clamp-2 text-[1.0625rem] font-semibold leading-snug text-neutral-950">
          <Link
            to={detailHref}
            className="transition-colors hover:text-[#3C22A9] focus-visible:outline-none focus-visible:underline"
          >
            {course.title}
          </Link>
        </h3>

        {plainDescription && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-600">
            {plainDescription}
          </p>
        )}

        {isInProgress && (
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-neutral-500">Postęp</span>
              <span className="font-semibold text-[#3C22A9]">{roundedProgress}%</span>
            </div>
            <div
              role="progressbar"
              aria-label={course.title}
              aria-valuenow={roundedProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1.5 overflow-hidden rounded-full bg-neutral-100"
            >
              <div
                className="h-full rounded-full bg-[#3C22A9] transition-all duration-300"
                style={{ width: `${roundedProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-auto pt-4">
          {isCompleted ? (
            <Button
              asChild
              variant="outline"
              className="h-10 w-full rounded-xl border-emerald-200 bg-emerald-50/70 font-semibold text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800"
            >
              <Link to={detailHref}>
                <Check className="mr-1.5 size-4" aria-hidden="true" />
                Powtórz kurs
              </Link>
            </Button>
          ) : isInProgress ? (
            <Button
              asChild
              className="h-10 w-full rounded-xl bg-[#3C22A9] font-semibold text-white hover:bg-[#311b8d]"
            >
              <Link to={actionHref}>
                <Play className="mr-1.5 size-4 fill-current" aria-hidden="true" />
                Kontynuuj naukę
              </Link>
            </Button>
          ) : (
            <Button
              asChild
              className="h-10 w-full rounded-xl bg-[#3C22A9] font-semibold text-white hover:bg-[#311b8d]"
            >
              <Link to={detailHref}>
                {canManageCourses ? "Otwórz kurs" : "Rozpocznij kurs"}
                <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};

const CoursesGridSkeleton = () => (
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: 6 }).map((_, index) => (
      <div
        key={index}
        className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm"
      >
        <Skeleton className="aspect-video w-full rounded-none" />
        <div className="space-y-3 p-5">
          <Skeleton className="h-5 w-28 rounded-full" />
          <Skeleton className="h-5 w-5/6" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      </div>
    ))}
  </div>
);

const ModernCoursesView = () => {
  const { t } = useTranslation();
  const { language } = useLanguageStore();
  const { data: currentUser } = useCurrentUser();

  const { hasAccess: canManageCourses } = usePermissions({
    required: [PERMISSIONS.COURSE_UPDATE, PERMISSIONS.COURSE_UPDATE_OWN, PERMISSIONS.COURSE_CREATE],
  });
  const { hasAccess: canManageCategories } = usePermissions({
    required: PERMISSIONS.CATEGORY_MANAGE,
  });
  const { hasAccess: canCreateCourse } = usePermissions({
    required: PERMISSIONS.COURSE_CREATE,
  });
  const { hasAccess: canReadAssignedCourses } = usePermissions({
    required: PERMISSIONS.COURSE_READ_ASSIGNED,
  });

  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORIES_FILTER);
  const [pendingCategories, setPendingCategories] = useState<PendingCategory[]>([]);

  const { data: availableCourses, isLoading: isAvailableCoursesLoading } = useAvailableCourses({
    language,
    userId: currentUser?.id,
  });

  const { data: studentCourses, isLoading: isStudentCoursesLoading } = useQuery(
    studentCoursesQueryOptions(
      { language },
      { enabled: Boolean(currentUser) && canReadAssignedCourses },
    ),
  );

  const { data: studentSummary } = useQuery({
    ...studentDashboardSummaryQueryOptions(language),
    enabled: Boolean(currentUser) && canReadAssignedCourses,
  });

  const { data: categoriesData } = useInfiniteAvailableCourseCategories(
    { language, userId: currentUser?.id },
    TOOLBAR_CATEGORY_PAGE_SIZE,
  );

  const handleCategoryCreated = useCallback((category: PendingCategory) => {
    setPendingCategories((current) => [...current, category]);
  }, []);

  const allCourses = useMemo(() => {
    const courseMap = new Map<string, CatalogCourse>();

    for (const course of availableCourses ?? []) {
      courseMap.set(course.id, course);
    }

    for (const course of studentCourses ?? []) {
      const existing = courseMap.get(course.id);
      courseMap.set(course.id, {
        ...(existing ?? course),
        ...course,
        description: course.description || existing?.description || "",
        thumbnailUrl: course.thumbnailUrl || existing?.thumbnailUrl || null,
        enrolled: true,
      });
    }

    return Array.from(courseMap.values());
  }, [availableCourses, studentCourses]);

  const nextLessonByCourseId = useMemo(() => {
    const map = new Map<string, NextLessonInfo>();

    for (const item of studentSummary?.continueLearningCourses ?? []) {
      if (!item.lesson?.id) continue;
      map.set(item.courseId, {
        lessonId: item.lesson.id,
        slug: item.slug,
      });
    }

    return map;
  }, [studentSummary]);

  const inProgressCourses = useMemo(() => {
    const summaryCourses = studentSummary?.continueLearningCourses ?? [];
    if (summaryCourses.length > 0) {
      return summaryCourses.map((course) => ({
        courseId: course.courseId,
        title: course.title,
        slug: course.slug,
        thumbnailUrl: course.thumbnailUrl,
        progressPercentage: Math.min(100, Math.max(0, Math.round(course.progressPercentage ?? 0))),
        href: course.lesson?.id
          ? `/course/${course.slug}/lesson/${course.lesson.id}`
          : `/course/${course.slug}`,
      }));
    }

    return allCourses
      .filter((course) => course.enrolled && !course.isCompleted)
      .map((course) => ({
        courseId: course.id,
        title: course.title,
        slug: course.slug || course.id,
        thumbnailUrl: course.thumbnailUrl,
        progressPercentage: Math.min(100, Math.max(0, Math.round(course.progressPercentage ?? 0))),
        href: getCourseHref(course, nextLessonByCourseId.get(course.id)),
      }));
  }, [allCourses, nextLessonByCourseId, studentSummary]);

  const completedCoursesCount = useMemo(
    () => allCourses.filter((course) => course.isCompleted || (course.progressPercentage ?? 0) >= 100).length,
    [allCourses],
  );

  const primaryContinueCourse = inProgressCourses[0];

  const categoryFilters = useMemo<CategoryFilterOption[]>(() => {
    const counts = new Map<string, number>();

    for (const category of categoriesData?.pages.flatMap((page) => page.data) ?? []) {
      const title = category.title.trim();
      if (title && !counts.has(title)) {
        counts.set(title, 0);
      }
    }

    for (const category of pendingCategories) {
      const title = category.title.trim();
      if (title && !counts.has(title)) {
        counts.set(title, 0);
      }
    }

    for (const course of allCourses) {
      const title = course.category?.trim();
      if (!title) continue;
      counts.set(title, (counts.get(title) ?? 0) + 1);
    }

    return Array.from(counts.entries())
      .filter(([, count]) => count > 0 || canManageCourses)
      .map(([title, count]) => ({ title, count }))
      .sort((a, b) => a.title.localeCompare(b.title, "pl"));
  }, [allCourses, canManageCourses, categoriesData, pendingCategories]);

  const filteredCourses = useMemo(() => {
    if (selectedCategory === ALL_CATEGORIES_FILTER) return allCourses;

    return allCourses.filter((course) => course.category?.trim() === selectedCategory);
  }, [allCourses, selectedCategory]);

  const isLoading =
    isAvailableCoursesLoading ||
    (Boolean(currentUser) &&
      canReadAssignedCourses &&
      isStudentCoursesLoading &&
      allCourses.length === 0);

  return (
    <PageWrapper
      isBarebones
      className="mb-8 min-h-screen w-full p-0"
      wrapperClassName="min-h-full"
    >
      <div
        className="mx-auto w-full max-w-7xl space-y-5 px-4 py-4 md:px-8 md:py-6"
        data-testid={COURSES_PAGE_HANDLES.MODERN_VIEW}
      >
        {canManageCourses && (
          <div className="flex flex-wrap items-center justify-end gap-3">
            <div className={COURSES_VIEW_ACTIONS_CLASS_NAME}>
              <CoursesViewToggle active={COURSES_VIEWS.CATALOGUE} />
              {canCreateCourse && (
                <CreateCourseButton
                  testId={COURSES_PAGE_HANDLES.CATALOGUE_CREATE_BUTTON}
                  to={ADD_COURSE_FROM_CATALOGUE_PATH}
                  className="hidden md:inline-flex"
                />
              )}
            </div>
          </div>
        )}

        <section
          className="relative overflow-hidden rounded-2xl text-white shadow-sm"
          style={{
            background: "linear-gradient(125deg, #2E1C2E 0%, #3A2046 52%, #3C22A9 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-[#6C5CFF]/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 size-56 rounded-full bg-[#FFA6CC]/15 blur-3xl"
          />

          <div className="relative flex flex-col gap-4 px-6 py-5 sm:px-8 sm:py-6 md:min-h-[148px] md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl space-y-1.5">
              <h1 className="font-mds-display text-2xl font-bold tracking-tight text-white sm:text-[1.75rem]">
                Twoje kursy Liderów Jutra
              </h1>
              <p className="text-sm text-white/80 sm:text-[0.95rem]">
                {formatPolishCoursesSubtitle(allCourses.length)}
              </p>
            </div>

            {primaryContinueCourse && (
              <div className="shrink-0">
                <Button
                  asChild
                  size="lg"
                  className="h-11 rounded-xl bg-white px-5 font-semibold text-[#2E1C2E] shadow-md transition hover:bg-white/90"
                >
                  <Link to={primaryContinueCourse.href}>
                    <Play className="mr-2 size-4 fill-current" aria-hidden="true" />
                    Kontynuuj naukę
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </section>

        {!isLoading && inProgressCourses.length > 0 && (
          <section aria-label="Kontynuuj naukę" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
                Kontynuuj naukę
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {inProgressCourses.slice(0, 3).map((item) => (
                <Link
                  key={item.courseId}
                  to={item.href}
                  className="group flex items-center gap-3 rounded-xl border border-neutral-200/80 bg-white p-2.5 shadow-sm transition hover:border-[#3C22A9]/40 hover:bg-[#3C22A9]/[0.02]"
                >
                  <img
                    src={item.thumbnailUrl || DefaultPhotoCourse}
                    alt=""
                    className="h-12 w-20 shrink-0 rounded-lg bg-[#2E1C2E] object-cover"
                    onError={(event) => {
                      (event.currentTarget as HTMLImageElement).src = DefaultPhotoCourse;
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-neutral-900 group-hover:text-[#3C22A9]">
                      {item.title}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-100">
                        <div
                          className="h-full rounded-full bg-[#3C22A9]"
                          style={{ width: `${item.progressPercentage}%` }}
                        />
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-[#3C22A9]">
                        {item.progressPercentage}%
                      </span>
                    </div>
                  </div>
                  <Play
                    className="mr-1 size-4 shrink-0 text-[#3C22A9] transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </section>
        )}

        {(categoryFilters.length > 0 || (currentUser && completedCoursesCount > 0)) && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filtruj kursy według kategorii"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === ALL_CATEGORIES_FILTER}
                onClick={() => setSelectedCategory(ALL_CATEGORIES_FILTER)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
                  selectedCategory === ALL_CATEGORIES_FILTER
                    ? "border-[#3C22A9] bg-[#3C22A9] text-white shadow-sm"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-[#3C22A9]/40 hover:text-[#3C22A9]",
                )}
              >
                Wszystkie ({allCourses.length})
              </button>

              {categoryFilters.map((category) => {
                const isActive = selectedCategory === category.title;
                return (
                  <button
                    key={category.title}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(category.title)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
                      isActive
                        ? "border-[#3C22A9] bg-[#3C22A9] text-white shadow-sm"
                        : "border-neutral-200 bg-white text-neutral-700 hover:border-[#3C22A9]/40 hover:text-[#3C22A9]",
                    )}
                  >
                    {category.title} ({category.count})
                  </button>
                );
              })}
            </div>

            {currentUser && completedCoursesCount > 0 && (
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="gap-1.5 text-[#3C22A9] hover:bg-[#3C22A9]/10 hover:text-[#3C22A9]"
              >
                <Link to={`/profile/${currentUser.id}#${CERTIFICATES_SECTION_ID}`}>
                  <Award className="size-4" aria-hidden="true" />
                  Certyfikaty ({completedCoursesCount})
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </Button>
            )}
          </div>
        )}

        {isLoading ? (
          <CoursesGridSkeleton />
        ) : allCourses.length === 0 ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-neutral-300 bg-white/60 p-8 text-center text-neutral-700">
            <p>{t("studentCoursesView.other.cannotFindCourses")}</p>
            {canCreateCourse && (
              <Button asChild>
                <Link to="/admin/beta-courses/new">
                  <PlusIcon className="mr-1 size-5" />
                  {t("adminCourseView.settings.header")}
                </Link>
              </Button>
            )}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-neutral-300 bg-white/60 p-8 text-center text-neutral-600">
            <p>Brak kursów w wybranej kategorii.</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSelectedCategory(ALL_CATEGORIES_FILTER)}
            >
              Pokaż wszystkie kursy
            </Button>
          </div>
        ) : (
          <section
            aria-label="Wszystkie kursy"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredCourses.map((course) => (
              <CatalogCourseCard
                key={course.id}
                course={course}
                nextLesson={nextLessonByCourseId.get(course.id)}
                canManageCourses={canManageCourses}
                lessonsLabel={
                  course.lessonCount
                    ? t("studentCoursesView.modernView.lessonsCount", { count: course.lessonCount })
                    : undefined
                }
              />
            ))}
          </section>
        )}

        {canManageCategories && !isLoading && (
          <div className="pt-2">
            <AddCategoryRow onCreated={handleCategoryCreated} />
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

export default ModernCoursesView;
