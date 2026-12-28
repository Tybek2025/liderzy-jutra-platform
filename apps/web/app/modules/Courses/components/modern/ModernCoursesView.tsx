import { Link } from "@remix-run/react";
import { PERMISSIONS, stripHtmlTags } from "@repo/shared";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Clock,
  Compass,
  ExternalLink,
  MessageCircle,
  Play,
  PlusIcon,
  Rocket,
  Search,
  Sparkles,
  Tag,
  User,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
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
const DISCORD_INVITE_URL = "https://discord.gg/Wf5zh74KE";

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

const safeRoleHex = (hex: string | undefined): string => {
  if (!hex || !/^#[0-9a-fA-F]{3,8}$/.test(hex.trim())) {
    return "#6C5CFF";
  }
  return hex.trim();
};

const getHeroRoleBadgeLabel = (me: PlatformRolesMeResponse | null): string | null => {
  if (!me) return null;
  if (me.isSuperAdmin) return "Super Admin";
  if (me.isAdmin) return "Admin";
  if (me.isContentCreator) return "Content Creator";
  if (me.primaryPersona) {
    const matched = me.roles?.find((role) => role.slug === me.primaryPersona);
    if (matched?.name) return matched.name;
    if (me.primaryPersona === "nauczyciel") return "Nauczyciel";
    if (me.primaryPersona === "rodzic") return "Rodzic";
    if (me.primaryPersona === "uczen") return "Uczeń";
    return me.primaryPersona;
  }
  return null;
};

type PendingCategory = { id: string; title: string };

type CategoryFilterOption = {
  title: string;
  count: number;
};

type NextLessonInfo = {
  lessonId: string;
  slug: string;
};

type StarterGoal = {
  id: string;
  title: string;
  subtitle: string;
  icon: typeof Rocket;
  keywords: string[];
  accentClass: string;
};

const STARTER_GOALS: StarterGoal[] = [
  {
    id: "startup",
    title: "Własny projekt lub startup",
    subtitle: "Od pomysłu do MVP i modelu biznesowego",
    icon: Rocket,
    keywords: ["innowacyjn", "biznes", "startup", "founder", "model"],
    accentClass: "from-[#3C22A9] to-[#6C5CFF]",
  },
  {
    id: "speaking",
    title: "Pewność siebie i pitch",
    subtitle: "Przekonujące wystąpienia i storytelling",
    icon: Sparkles,
    keywords: ["wystąpien", "pitch", "komunikacj", "ted", "scen"],
    accentClass: "from-[#9D2E6F] to-[#E86FA3]",
  },
  {
    id: "focus",
    title: "Lepsze decyzje i balans",
    subtitle: "Spokój, fokus i świadome wybory online",
    icon: Compass,
    keywords: ["wellness", "zatrzymaj", "krytyczn", "balans", "fokus"],
    accentClass: "from-[#2E1C2E] to-[#5B3B6B]",
  },
];

const formatPolishCoursesSubtitle = (count: number): string => {
  if (count <= 0) {
    return "Krótkie, praktyczne kursy dla młodych liderek i liderów - zacznij w 1 kliknięcie.";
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
          className="h-10 w-full rounded-xl border-emerald-200 bg-emerald-50/70 font-semibold text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800"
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
          className="h-10 w-full rounded-xl bg-[#3C22A9] font-semibold text-white hover:bg-[#311b8d]"
        >
          <Link to={actionHref}>
            <Play className="mr-1.5 size-4 fill-current" aria-hidden="true" />
            Kontynuuj naukę
          </Link>
        </Button>
      );
    }

    return (
      <Button
        asChild
        className="h-10 w-full rounded-xl bg-[#3C22A9] font-semibold text-white hover:bg-[#311b8d]"
      >
        <Link to={detailHref}>
          {canManageCourses ? "Otwórz kurs" : "Rozpocznij kurs"}
          <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
        </Link>
      </Button>
    );
  };

  return (
    <article
      data-testid={COURSES_PAGE_HANDLES.courseCard(course.title)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3C22A9]/35 hover:shadow-lg"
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
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          onError={(event) => {
            (event.currentTarget as HTMLImageElement).src = DefaultPhotoCourse;
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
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

        {showCertificateBadge && !isCompleted && (
          <div className="pointer-events-none absolute right-3 top-3">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-[#2E1C2E]/85 px-2.5 py-1 text-[11px] font-semibold text-[#FFE6F1] shadow-sm backdrop-blur-sm">
              <Award className="size-3 text-[#FFA6CC]" aria-hidden="true" />
              Certyfikat A4
            </span>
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

        {roleTags && roleTags.length > 0 && (
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {roleTags.map((tag) => {
              const color = safeRoleHex(tag.colorHex);
              const prefix = roleTags.length === 1 ? "Tylko dla: " : "Dla roli: ";
              return (
                <span
                  key={tag.slug}
                  className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold"
                  style={{
                    borderColor: `${color}55`,
                    backgroundColor: `${color}16`,
                    color,
                  }}
                >
                  <Tag className="size-3 shrink-0" aria-hidden="true" />
                  <span>
                    {prefix}
                    {tag.name}
                  </span>
                </span>
              );
            })}
          </div>
        )}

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

  const heroRoleLabel = useMemo(() => getHeroRoleBadgeLabel(roleMe), [roleMe]);

  const completedCoursesCount = useMemo(
    () =>
      visibleCourses.filter((course) => course.isCompleted || (course.progressPercentage ?? 0) >= 100)
        .length,
    [visibleCourses],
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

  const certificatesAvailableCount = useMemo(
    () =>
      visibleCourses.filter((course) => course.hasCertificate !== false && course.status !== "draft")
        .length,
    [visibleCourses],
  );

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

  const handleGoalClick = useCallback(
    (goal: StarterGoal) => {
      const matchedCourse = visibleCourses.find((course) => {
        const text = `${course.title} ${course.category ?? ""}`.toLowerCase();
        return goal.keywords.some((keyword) => text.includes(keyword));
      });

      if (matchedCourse) {
        setSelectedCategory(ALL_CATEGORIES_FILTER);
        setSearchQuery(matchedCourse.title.split(":")[0].trim());
        return;
      }

      setSelectedCategory(ALL_CATEGORIES_FILTER);
      setSearchQuery(goal.keywords[0] ?? "");
    },
    [visibleCourses],
  );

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
      );
    }

    if (filteredCourses.length === 0) {
      return (
        <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-neutral-300 bg-white/60 p-8 text-center text-neutral-600">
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
          className="relative overflow-hidden rounded-3xl text-white shadow-md"
          style={{
            background: "linear-gradient(125deg, #241326 0%, #3A2046 48%, #3C22A9 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-[#6C5CFF]/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 size-60 rounded-full bg-[#FFA6CC]/20 blur-3xl"
          />

          <div className="relative space-y-5 px-6 py-6 sm:px-8 sm:py-7">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-[#FFE6F1] backdrop-blur-sm">
                    <Award className="size-3.5 text-[#FFA6CC]" aria-hidden="true" />
                    {certificatesAvailableCount} kursów z certyfikatem A4
                  </span>
                  {heroRoleLabel && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFA6CC]/45 bg-[#FFA6CC]/20 px-3 py-1 text-xs font-semibold text-[#FFEAF3] backdrop-blur-sm">
                      <User className="size-3.5 text-[#FFA6CC]" aria-hidden="true" />
                      Widok dla: {heroRoleLabel}
                    </span>
                  )}
                  {currentUser && inProgressCourses.length > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A89BFF]/40 bg-[#6C5CFF]/25 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                      <Play className="size-3 fill-current" aria-hidden="true" />
                      {inProgressCourses.length} w trakcie
                    </span>
                  )}
                  {currentUser && completedCoursesCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/40 bg-emerald-500/25 px-3 py-1 text-xs font-semibold text-emerald-100 backdrop-blur-sm">
                      <Check className="size-3.5" aria-hidden="true" />
                      {completedCoursesCount} ukończone
                    </span>
                  )}
                </div>

                <h1 className="font-mds-display text-2xl font-bold tracking-tight text-white sm:text-[2rem]">
                  Twoje kursy Liderów Jutra
                </h1>
                <p className="text-sm text-white/85 sm:text-[0.97rem]">
                  {formatPolishCoursesSubtitle(visibleCourses.length)}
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

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative max-w-md flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/60"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Szukaj kursu lub tematu..."
                  aria-label={searchAriaLabel}
                  className="h-11 w-full rounded-xl border border-white/20 bg-white/10 pl-10 pr-9 text-sm text-white placeholder:text-white/65 backdrop-blur-sm transition focus:border-white/50 focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white/25"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label={clearSearchAriaLabel}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/70 transition hover:bg-white/15 hover:text-white"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              {searchQuery && (
                <span className="text-xs font-medium text-white/80">
                  Znaleziono: {filteredCourses.length}
                </span>
              )}
            </div>
          </div>
        </section>

        {!isLoading && inProgressCourses.length === 0 && visibleCourses.length > 0 && !searchQuery && (
          <section aria-labelledby="starter-goals-heading" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2
                id="starter-goals-heading"
                className="text-sm font-semibold uppercase tracking-wide text-neutral-500"
              >
                Od czego zacząć?
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {STARTER_GOALS.map((goal) => {
                const GoalIcon = goal.icon;
                return (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => handleGoalClick(goal)}
                    className="group flex items-center gap-3.5 rounded-2xl border border-neutral-200/80 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#3C22A9]/40 hover:shadow-md"
                  >
                    <span
                      className={cn(
                        "inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm",
                        goal.accentClass,
                      )}
                    >
                      <GoalIcon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[#2E1C2E] group-hover:text-[#3C22A9]">
                        {goal.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-neutral-500">
                        {goal.subtitle}
                      </p>
                    </div>
                    <ArrowRight
                      className="size-4 shrink-0 text-neutral-400 transition group-hover:translate-x-0.5 group-hover:text-[#3C22A9]"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {!isLoading && inProgressCourses.length > 0 && (
          <section aria-labelledby="continue-learning-heading" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2
                id="continue-learning-heading"
                className="text-sm font-semibold uppercase tracking-wide text-neutral-500"
              >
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
              aria-label={categoryFilterAriaLabel}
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
                Wszystkie ({visibleCourses.length})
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

        {renderCoursesContent()}

        <section
          aria-labelledby="courses-discord-banner-heading"
          className="overflow-hidden rounded-3xl border border-[#3E274A] text-white shadow-lg"
          style={{
            background: "linear-gradient(125deg, #1E1122 0%, #2E1C2E 52%, #3C22A9 100%)",
          }}
        >
          <div className="grid grid-cols-1 items-center gap-5 p-5 sm:p-6 md:grid-cols-[220px_1fr]">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-black/20">
              <img
                src="/community/discord-hero.jpg"
                alt=""
                loading="lazy"
                className="aspect-video w-full object-cover md:aspect-[4/3]"
              />
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFA6CC] px-2.5 py-0.5 text-[#2E1C2E]">
                  <MessageCircle className="size-3.5" aria-hidden="true" />
                  Społeczność Liderów Jutra
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-white">
                  <Users className="size-3.5 text-[#FFA6CC]" aria-hidden="true" />
                  Ekipa do projektów
                </span>
              </div>

              <h2
                id="courses-discord-banner-heading"
                className="text-xl font-bold tracking-tight text-white sm:text-2xl"
              >
                Nie ucz się sam(-a) - wbij na naszego Discorda
              </h2>

              <p className="max-w-2xl text-sm leading-relaxed text-[#E9DEF4]">
                Co tydzień prowadzimy <strong>1-godzinne spotkania na żywo z mentorem</strong>,
                gdzie omawiamy Wasze pytania z kursów. To też najlepsze miejsce, żeby znaleźć ekipę
                do własnego projektu lub startupu.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Button
                  asChild
                  className="h-10 rounded-xl bg-white px-5 font-semibold text-[#2E1C2E] hover:bg-white/90"
                >
                  <a href={DISCORD_INVITE_URL} target="_blank" rel="noopener noreferrer">
                    Dołącz na Discorda
                    <ExternalLink className="ml-1.5 size-4" aria-hidden="true" />
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-10 rounded-xl border-white/30 bg-white/10 px-5 font-semibold text-white hover:bg-white/20 hover:text-white"
                >
                  <Link to="/discord">
                    Zobacz społeczność
                    <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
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
