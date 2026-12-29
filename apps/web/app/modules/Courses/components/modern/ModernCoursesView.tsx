import { Link } from "@remix-run/react";
import { PERMISSIONS, stripHtmlTags } from "@repo/shared";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Clock,
  ExternalLink,
  MessageSquare,
  Play,
  PlusIcon,
  Search,
  Tag,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

import type { ReactNode } from "react";
import type {
  GetAvailableCoursesResponse,
  GetStudentCoursesResponse,
} from "~/api/generated-api";

const ALL_CATEGORIES_FILTER = "__all__";
const TOOLBAR_CATEGORY_PAGE_SIZE = 100;
const DISCORD_INVITE_URL = "https://discord.gg/Wf5zh74KE";
const WIDE_BANNER_RATIO_THRESHOLD = 2.05;

type CourseCoverThumbnailProps = {
  src?: string | null;
  alt: string;
  className?: string;
  imgPaddingClassName?: string;
  loading?: "lazy" | "eager";
  hoverScale?: boolean;
  children?: ReactNode;
};

const CourseCoverThumbnail = ({
  src,
  alt,
  className,
  imgPaddingClassName = "p-2",
  loading = "lazy",
  hoverScale = false,
  children,
}: CourseCoverThumbnailProps) => {
  const resolvedSrc = src || DefaultPhotoCourse;
  const imgRef = useRef<HTMLImageElement>(null);
  const [isWideBanner, setIsWideBanner] = useState(false);

  const updateBannerDetection = useCallback((img: HTMLImageElement | null) => {
    if (!img || img.naturalHeight <= 0) {
      setIsWideBanner(false);
      return;
    }

    setIsWideBanner(img.naturalWidth / img.naturalHeight > WIDE_BANNER_RATIO_THRESHOLD);
  }, []);

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) {
      updateBannerDetection(img);
      return;
    }

    setIsWideBanner(false);
  }, [resolvedSrc, updateBannerDetection]);

  return (
    <div
      className={cn(
        "relative overflow-hidden ring-1 ring-inset ring-black/10 dark:ring-white/15",
        isWideBanner ? "bg-[#070714]" : "bg-[#F3F4F6] dark:bg-[#1E1E28]",
        className,
      )}
    >
      <img
        ref={imgRef}
        src={resolvedSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        className={cn(
          "h-full w-full transition-transform duration-300",
          isWideBanner
            ? cn("object-contain", imgPaddingClassName)
            : cn("object-cover", hoverScale && "group-hover:scale-[1.03]"),
        )}
        onLoad={(event) => {
          const { naturalWidth, naturalHeight } = event.currentTarget;
          setIsWideBanner(
            naturalHeight > 0 && naturalWidth / naturalHeight > WIDE_BANNER_RATIO_THRESHOLD,
          );
        }}
        onError={(event) => {
          const img = event.currentTarget;
          setIsWideBanner(false);
          if (img.getAttribute("src") !== DefaultPhotoCourse) {
            img.src = DefaultPhotoCourse;
          }
        }}
      />
      {children}
    </div>
  );
};

type CatalogCourse = (
  | GetAvailableCoursesResponse["data"][number]
  | GetStudentCoursesResponse["data"][number]
) & { hasCertificate?: boolean };

type CourseRoleTag = {
  slug: string;
  name: string;
  colorHex: string;
};

type PlatformRolesMeResponse = {
  isSuperAdmin?: boolean;
  isAdmin?: boolean;
  isContentCreator?: boolean;
  isVolunteer?: boolean;
  primaryPersona?: string | null;
  effectiveRoleSlugs?: string[];
  roles?: Array<{ slug: string; name: string; colorHex: string }>;
};

type CourseTagsMap = Record<string, CourseRoleTag[]>;

type PendingCategory = { id: string; title: string };

type CategoryFilterOption = {
  title: string;
  count: number;
};

type NextLessonInfo = {
  lessonId: string;
  slug: string;
};

const safeRoleHex = (hex: string | undefined): string => {
  if (!hex || !/^#[0-9a-fA-F]{3,8}$/.test(hex.trim())) {
    return "#6C5CFF";
  }
  return hex.trim();
};

const formatPolishAvailableCount = (count: number): string => {
  if (count <= 0) return "Brak dostępnych kursów";
  if (count === 1) return "1 dostępny kurs";
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} dostępne kursy`;
  }
  return `${count} dostępnych kursów`;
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
  roleTags?: CourseRoleTag[];
};

const CatalogCourseCard = ({
  course,
  nextLesson,
  canManageCourses,
  lessonsLabel,
  roleTags,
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
  const showCertificateBadge = course.hasCertificate !== false && course.status !== "draft";

  const renderCourseAction = () => {
    if (isCompleted) {
      return (
        <Button
          asChild
          variant="outline"
          className="h-9 w-full rounded-xl border-emerald-200 bg-emerald-50/70 text-sm font-medium normal-case tracking-normal text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
        >
          <Link to={detailHref}>
            <Check className="mr-1.5 size-4" aria-hidden="true" />
            Powtórz kurs
          </Link>
        </Button>
      );
    }

    if (isInProgress) {
      return (
        <Button
          asChild
          className="h-9 w-full rounded-xl bg-[#6C5CFF] text-sm font-medium normal-case tracking-normal text-white hover:bg-[#5A49F5]"
        >
          <Link to={actionHref}>
            <Play className="mr-1.5 size-3.5 fill-current" aria-hidden="true" />
            Kontynuuj
          </Link>
        </Button>
      );
    }

    return (
      <Button
        asChild
        variant="outline"
        className="h-9 w-full rounded-xl border-[#E5E7EB] bg-white text-sm font-medium normal-case tracking-normal text-[#111827] hover:border-[#6C5CFF] hover:bg-[#6C5CFF] hover:text-white dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:hover:border-[#6C5CFF] dark:hover:bg-[#6C5CFF] dark:hover:text-white"
      >
        <Link to={detailHref}>
          {canManageCourses ? "Otwórz kurs" : "Rozpocznij kurs"}
          <ArrowRight className="ml-1.5 size-3.5" aria-hidden="true" />
        </Link>
      </Button>
    );
  };

  return (
    <article
      data-testid={COURSES_PAGE_HANDLES.courseCard(course.title)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5E7EB]/80 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D1D5DB] hover:shadow-sm dark:border-[#2A2A38] dark:bg-[#16161D] dark:hover:border-[#3E3E52]"
    >
      <div className="p-2.5 pb-0">
        <Link
          to={detailHref}
          className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C5CFF] focus-visible:ring-offset-2"
        >
          <CourseCoverThumbnail
            src={course.thumbnailUrl}
            alt={course.title}
            className="aspect-video w-full rounded-xl"
            imgPaddingClassName="p-2"
            hoverScale
          >
            {(isCompleted || showAdminStatusBadge) && (
              <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                {isCompleted && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-emerald-600/95 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                    <Check className="size-3" aria-hidden="true" />
                    Ukończono
                  </span>
                )}
                {showAdminStatusBadge && (
                  <span className="inline-flex items-center rounded-full border border-white/15 bg-[#111827]/90 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                    {statusLabel}
                  </span>
                )}
              </div>
            )}

            {showCertificateBadge && !isCompleted && (
              <div className="pointer-events-none absolute right-2.5 top-2.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#111827]/90 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                  <Award className="size-3" aria-hidden="true" />
                  Certyfikat A4
                </span>
              </div>
            )}
          </CourseCoverThumbnail>
        </Link>
      </div>

      <div className="flex flex-1 flex-col p-4 pt-3.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          {course.category ? (
            <span className="inline-flex max-w-full truncate rounded-md bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#4B5563] dark:bg-[#1E1E28] dark:text-[#C7C7D6]">
              {course.category}
            </span>
          ) : (
            <span />
          )}

          {metaParts && (
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#6B7280] dark:text-[#9595A8]">
              {durationLabel ? (
                <Clock className="size-3" aria-hidden="true" />
              ) : (
                <BookOpen className="size-3" aria-hidden="true" />
              )}
              {metaParts}
            </span>
          )}
        </div>

        {roleTags && roleTags.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {roleTags.map((tag) => {
              const color = safeRoleHex(tag.colorHex);
              return (
                <span
                  key={tag.slug}
                  className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium"
                  style={{
                    borderColor: `${color}40`,
                    backgroundColor: `${color}12`,
                    color,
                  }}
                >
                  <Tag className="size-3 shrink-0" aria-hidden="true" />
                  <span>{tag.name}</span>
                </span>
              );
            })}
          </div>
        )}

        <h3 className="line-clamp-2 text-[0.975rem] font-semibold leading-snug text-[#111827] dark:text-[#F5F5F8]">
          <Link
            to={detailHref}
            className="transition-colors hover:text-[#6C5CFF] focus-visible:outline-none focus-visible:underline"
          >
            {course.title}
          </Link>
        </h3>

        {plainDescription && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#6B7280] dark:text-[#9595A8]">
            {plainDescription}
          </p>
        )}

        {isInProgress && (
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-medium tabular-nums">
              <span className="text-[#6B7280] dark:text-[#9595A8]">Postęp</span>
              <span className="font-semibold text-[#111827] dark:text-[#F5F5F8]">
                {roundedProgress}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={course.title}
              aria-valuenow={roundedProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1.5 overflow-hidden rounded-full bg-[#F3F4F6] dark:bg-[#2A2A38]"
            >
              <div
                className="h-full rounded-full bg-[#6C5CFF] transition-all duration-300"
                style={{ width: `${roundedProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-auto pt-4">{renderCourseAction()}</div>
      </div>
    </article>
  );
};

const CoursesGridSkeleton = () => (
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: 6 }).map((_, index) => (
      <div
        key={index}
        className="overflow-hidden rounded-2xl border border-[#E5E7EB]/80 bg-white dark:border-[#2A2A38] dark:bg-[#16161D]"
      >
        <div className="p-2.5 pb-0">
          <Skeleton className="aspect-video w-full rounded-xl" />
        </div>
        <div className="space-y-3 p-4">
          <Skeleton className="h-4 w-24 rounded-md" />
          <Skeleton className="h-5 w-5/6" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-9 w-full rounded-xl" />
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
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingCategories, setPendingCategories] = useState<PendingCategory[]>([]);
  const [roleMe, setRoleMe] = useState<PlatformRolesMeResponse | null>(null);
  const [courseTags, setCourseTags] = useState<CourseTagsMap>({});

  useEffect(() => {
    let active = true;

    const loadRolesAndTags = async () => {
      try {
        const [meRes, tagsRes] = await Promise.all([
          fetch("/api/platform-roles/me", {
            method: "GET",
            credentials: "include",
            headers: { Accept: "application/json" },
          }),
          fetch("/api/platform-roles/course-tags", {
            method: "GET",
            credentials: "include",
            headers: { Accept: "application/json" },
          }),
        ]);

        if (active && meRes.ok) {
          const json = (await meRes.json()) as
            | { data?: PlatformRolesMeResponse }
            | PlatformRolesMeResponse;
          const payload =
            json && typeof json === "object" && "data" in json && json.data ? json.data : json;
          setRoleMe(payload as PlatformRolesMeResponse);
        }

        if (active && tagsRes.ok) {
          const json = (await tagsRes.json()) as
            | { data?: { courseTags?: CourseTagsMap } }
            | { courseTags?: CourseTagsMap };
          const payload =
            json && typeof json === "object" && "data" in json && json.data ? json.data : json;
          const nextTags = (payload as { courseTags?: CourseTagsMap })?.courseTags;
          if (nextTags && typeof nextTags === "object") {
            setCourseTags(nextTags);
          }
        }
      } catch {
        // Degrade gracefully when unauthenticated or endpoint unavailable
      }
    };

    void loadRolesAndTags();
    return () => {
      active = false;
    };
  }, [currentUser?.id]);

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

  const isStaffViewer = Boolean(
    canManageCourses || roleMe?.isSuperAdmin || roleMe?.isAdmin || roleMe?.isContentCreator,
  );

  const visibleCourses = useMemo(() => {
    if (isStaffViewer) return allCourses;
    const effectiveSlugs = new Set(roleMe?.effectiveRoleSlugs ?? []);
    return allCourses.filter((course) => {
      const tags = courseTags[course.id];
      if (!tags || tags.length === 0) return true;
      if (effectiveSlugs.size === 0) return false;
      return tags.some((tag) => effectiveSlugs.has(tag.slug));
    });
  }, [allCourses, courseTags, isStaffViewer, roleMe]);

  const completedCoursesCount = useMemo(
    () =>
      visibleCourses.filter((course) => course.isCompleted || (course.progressPercentage ?? 0) >= 100)
        .length,
    [visibleCourses],
  );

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

    for (const course of visibleCourses) {
      const title = course.category?.trim();
      if (!title) continue;
      counts.set(title, (counts.get(title) ?? 0) + 1);
    }

    return Array.from(counts.entries())
      .filter(([, count]) => count > 0 || canManageCourses)
      .map(([title, count]) => ({ title, count }))
      .sort((a, b) => a.title.localeCompare(b.title, "pl"));
  }, [canManageCourses, categoriesData, pendingCategories, visibleCourses]);

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredCourses = useMemo(() => {
    return visibleCourses.filter((course) => {
      if (
        selectedCategory !== ALL_CATEGORIES_FILTER &&
        course.category?.trim() !== selectedCategory
      ) {
        return false;
      }

      if (!normalizedSearch) return true;

      const haystack = [
        course.title,
        course.category,
        course.description ? stripHtmlTags(course.description) : "",
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedSearch);
    });
  }, [normalizedSearch, selectedCategory, visibleCourses]);

  const isLoading =
    isAvailableCoursesLoading ||
    (Boolean(currentUser) &&
      canReadAssignedCourses &&
      isStudentCoursesLoading &&
      allCourses.length === 0);

  const searchAriaLabel = "Szukaj kursu lub tematu";
  const clearSearchAriaLabel = "Wyczyść wyszukiwanie";
  const categoryFilterAriaLabel = "Filtruj kursy według kategorii";
  const allCoursesAriaLabel = "Wszystkie kursy";

  const renderCoursesContent = () => {
    if (isLoading) return <CoursesGridSkeleton />;

    if (visibleCourses.length === 0) {
      return (
        <div className="flex min-h-[260px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-[#D1D5DB] bg-white p-8 text-center text-[#6B7280] dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#9595A8]">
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
      );
    }

    if (filteredCourses.length === 0) {
      return (
        <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#D1D5DB] bg-white p-8 text-center text-[#6B7280] dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#9595A8]">
          <p>
            {searchQuery
              ? `Brak kursów pasujących do frazy „${searchQuery}”.`
              : "Brak kursów w wybranej kategorii."}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedCategory(ALL_CATEGORIES_FILTER);
              setSearchQuery("");
            }}
            className="rounded-xl border-[#E5E7EB] dark:border-[#2A2A38]"
          >
            Pokaż wszystkie kursy
          </Button>
        </div>
      );
    }

    return (
      <section
        aria-label={allCoursesAriaLabel}
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {filteredCourses.map((course) => (
          <CatalogCourseCard
            key={course.id}
            course={course}
            nextLesson={nextLessonByCourseId.get(course.id)}
            canManageCourses={canManageCourses}
            roleTags={courseTags[course.id]}
            lessonsLabel={
              course.lessonCount
                ? t("studentCoursesView.modernView.lessonsCount", { count: course.lessonCount })
                : undefined
            }
          />
        ))}
      </section>
    );
  };

  return (
    <PageWrapper
      isBarebones
      className="mb-8 min-h-screen w-full p-0"
      wrapperClassName="min-h-full bg-[#F7F8FA] dark:bg-[#0E0E12]"
    >
      <div
        className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 md:px-8 md:py-8"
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

        {/* Editorial Catalog Header */}
        <header className="space-y-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-1">
              <h1 className="font-mds-display text-3xl font-semibold tracking-tight text-[#111827] dark:text-[#F5F5F8]">
                Kursy
              </h1>
              <p className="text-sm text-[#6B7280] dark:text-[#9595A8]">
                {formatPolishAvailableCount(visibleCourses.length)}
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#9CA3AF] dark:text-[#6B7280]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Szukaj kursu..."
                aria-label={searchAriaLabel}
                className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-9 text-sm text-[#111827] placeholder:text-[#9CA3AF] transition focus:border-[#6C5CFF] focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/15 dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#F5F5F8] dark:placeholder:text-[#6B7280]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={clearSearchAriaLabel}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#9CA3AF] transition hover:bg-[#F3F4F6] hover:text-[#111827] dark:hover:bg-[#1E1E28] dark:hover:text-[#F5F5F8]"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {(categoryFilters.length > 0 || (currentUser && completedCoursesCount > 0)) && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label={categoryFilterAriaLabel}
                className="flex flex-wrap items-center gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === ALL_CATEGORIES_FILTER}
                  onClick={() => setSelectedCategory(ALL_CATEGORIES_FILTER)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                    selectedCategory === ALL_CATEGORIES_FILTER
                      ? "border-[#111827] bg-[#111827] text-white dark:border-[#F5F5F8] dark:bg-[#F5F5F8] dark:text-[#0E0E12]"
                      : "border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#D1D5DB] hover:text-[#111827] dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#9595A8] dark:hover:border-[#3E3E52] dark:hover:text-[#F5F5F8]",
                  )}
                >
                  Wszystkie
                  <span className="ml-1.5 tabular-nums opacity-70">{visibleCourses.length}</span>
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
                        "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                        isActive
                          ? "border-[#111827] bg-[#111827] text-white dark:border-[#F5F5F8] dark:bg-[#F5F5F8] dark:text-[#0E0E12]"
                          : "border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#D1D5DB] hover:text-[#111827] dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#9595A8] dark:hover:border-[#3E3E52] dark:hover:text-[#F5F5F8]",
                      )}
                    >
                      {category.title}
                      <span className="ml-1.5 tabular-nums opacity-70">{category.count}</span>
                    </button>
                  );
                })}
              </div>

              {currentUser && completedCoursesCount > 0 && (
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 text-xs font-medium normal-case tracking-normal text-[#6C5CFF] hover:bg-[#6C5CFF]/10 hover:text-[#6C5CFF]"
                >
                  <Link to={`/profile/${currentUser.id}#${CERTIFICATES_SECTION_ID}`}>
                    <Award className="size-3.5" aria-hidden="true" />
                    Certyfikaty ({completedCoursesCount})
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </Button>
              )}
            </div>
          )}
        </header>

        {/* Compact Continue Learning strip */}
        {!isLoading && inProgressCourses.length > 0 && (
          <section aria-labelledby="continue-learning-heading" className="space-y-2.5">
            <h2
              id="continue-learning-heading"
              className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9595A8]"
            >
              Kontynuuj naukę
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {inProgressCourses.slice(0, 3).map((item) => (
                <Link
                  key={item.courseId}
                  to={item.href}
                  className="group flex items-center gap-3 rounded-xl border border-[#E5E7EB]/80 bg-white p-2.5 transition hover:border-[#6C5CFF]/40 dark:border-[#2A2A38] dark:bg-[#16161D] dark:hover:border-[#6C5CFF]/50"
                >
                  <CourseCoverThumbnail
                    src={item.thumbnailUrl}
                    alt=""
                    className="h-12 w-20 shrink-0 rounded-lg"
                    imgPaddingClassName="p-1"
                    loading="eager"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#111827] group-hover:text-[#6C5CFF] dark:text-[#F5F5F8]">
                      {item.title}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F3F4F6] dark:bg-[#2A2A38]">
                        <div
                          className="h-full rounded-full bg-[#6C5CFF]"
                          style={{ width: `${item.progressPercentage}%` }}
                        />
                      </div>
                      <span className="shrink-0 text-[11px] font-semibold tabular-nums text-[#6B7280] dark:text-[#9595A8]">
                        {item.progressPercentage}%
                      </span>
                    </div>
                  </div>
                  <Play
                    className="mr-1 size-3.5 shrink-0 text-[#9CA3AF] transition group-hover:translate-x-0.5 group-hover:text-[#6C5CFF]"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </section>
        )}

        {renderCoursesContent()}

        {/* Slim matte Discord mentor Q&A footer card */}
        <section
          aria-labelledby="courses-discord-banner-heading"
          className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white px-5 py-4 dark:border-[#2A2A38] dark:bg-[#16161D] sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3.5 sm:items-center">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#111827] ring-1 ring-[#E5E7EB] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:ring-[#2A2A38]">
              <MessageSquare className="size-4" aria-hidden="true" />
            </span>
            <div className="space-y-0.5">
              <h2
                id="courses-discord-banner-heading"
                className="text-sm font-semibold text-[#111827] dark:text-[#F5F5F8]"
              >
                Cotygodniowe Q&amp;A z mentorem na Discordzie
              </h2>
              <p className="text-xs text-[#6B7280] dark:text-[#9595A8]">
                1 godzina na żywo co tydzień - pytania z kursów i feedback do projektów.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 rounded-xl border-[#E5E7EB] bg-white text-xs font-medium normal-case tracking-normal text-[#111827] hover:bg-[#F7F8FA] dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:hover:bg-[#232332]"
            >
              <Link to="/discord">
                Szczegóły
              </Link>
            </Button>
            <Button
              asChild
              size="sm"
              className="h-9 rounded-xl bg-[#6C5CFF] text-xs font-medium normal-case tracking-normal text-white hover:bg-[#5A49F5]"
            >
              <a href={DISCORD_INVITE_URL} target="_blank" rel="noopener noreferrer">
                Dołącz na Discorda
                <ExternalLink className="ml-1.5 size-3.5" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </section>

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
