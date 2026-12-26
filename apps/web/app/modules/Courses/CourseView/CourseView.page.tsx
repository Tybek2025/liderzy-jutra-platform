import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from "@remix-run/react";
import { ACCESS_GUARD, PERMISSIONS } from "@repo/shared";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { getCourseAvailabilityQueryKey } from "~/api/queries/useCourse";
import { useCourseAvailabilitySuspense } from "~/api/queries/useCourseAvailabilitySuspense";
import { getCourseLookupQueryKey, useCourseLookupSuspense } from "~/api/queries/useCourseLookup";
import { useCurrentUserSessionSuspense } from "~/api/queries/useCurrentUserSessionSuspense";
import { usePublicGlobalSettingsSuspense } from "~/api/queries/usePublicGlobalSettingsSuspense";
import { useUserSettingsSuspense } from "~/api/queries/useUserSettings";
import { queryClient } from "~/api/queryClient";
import { hasPermission } from "~/common/permissions/permission.utils";
import { PageWrapper } from "~/components/PageWrapper";
import { ContentAccessGuard } from "~/Guards/AccessGuard";
import { usePageTitle } from "~/hooks/usePageTitle";
import { useNavigationHistoryStore } from "~/lib/stores/navigationHistory";
import { CourseStudyCompanion } from "~/modules/Courses/components/CourseStudyCompanion";
import {
  CourseAccessProvider,
  useCourseAccessProvider,
} from "~/modules/Courses/context/CourseAccessProvider";
import CourseOverview from "~/modules/Courses/CourseView/CourseOverview/CourseOverview";
import { useLanguageStore } from "~/modules/Dashboard/Settings/Language/LanguageStore";
import { isSupportedLanguage } from "~/utils/browser-language";

import { CourseLanguagePanel } from "./CourseOverview/CourseLanguagePanel";
import {
  CourseSettingsCard,
  shouldShowCourseSettingsCard,
} from "./CourseStatBar/CourseSettingsCard";
import { CourseStatBar } from "./CourseStatBar/CourseStatBar";
import CourseUnavailable from "./CourseUnavailable";
import { COURSE_UNAVAILABLE_REASONS } from "./CourseView.constants";
import { EditModeBanner } from "./EditModeBanner";
import { LearningModeBanner } from "./LearningModeBanner";
import { TableOfContent } from "./TableOfContent/TableOfContent";

import type { SupportedLanguages } from "@repo/shared";
import type { ComponentProps } from "react";
import type { LookupCourseResponse } from "~/api/generated-api";

export default function CourseViewPage() {
  const { data: currentUser } = useCurrentUserSessionSuspense();
  const { data: globalSettings } = usePublicGlobalSettingsSuspense();
  const location = useLocation();
  const addLastUnauthorizedEntry = useNavigationHistoryStore(
    (state) => state.addLastUnauthorizedEntry,
  );
  const requiresAuthentication =
    !currentUser && !globalSettings?.unregisteredUserCoursesAccessibility;

  useEffect(() => {
    if (requiresAuthentication) {
      addLastUnauthorizedEntry({
        pathname: `${location.pathname}${location.search}`,
        timestamp: Date.now(),
      });
    }
  }, [requiresAuthentication, addLastUnauthorizedEntry, location.pathname, location.search]);

  if (requiresAuthentication) {
    return (
      <CourseUnavailable
        reason={COURSE_UNAVAILABLE_REASONS.REQUIRES_AUTHENTICATION}
        canAccessCourseList={false}
      />
    );
  }

  if (currentUser) {
    return (
      <AuthenticatedCourseLanguage
        canAccessCourseList={hasPermission(currentUser.permissions, PERMISSIONS.COURSE_READ)}
      />
    );
  }

  return <CourseLanguageAndLookup canAccessCourseList />;
}

function AuthenticatedCourseLanguage({ canAccessCourseList }: { canAccessCourseList: boolean }) {
  const { data: userSettings } = useUserSettingsSuspense();
  return (
    <CourseLanguageAndLookup
      canAccessCourseList={canAccessCourseList}
      applicationLanguage={userSettings?.language}
    />
  );
}

function CourseLanguageAndLookup({
  canAccessCourseList,
  applicationLanguage,
}: {
  canAccessCourseList: boolean;
  applicationLanguage?: string | null;
}) {
  const [searchParams] = useSearchParams();
  const storedLanguage = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);
  const requestedLanguage = searchParams.get("language");
  let language = storedLanguage;
  if (applicationLanguage && isSupportedLanguage(applicationLanguage)) {
    language = applicationLanguage;
  }
  if (requestedLanguage && isSupportedLanguage(requestedLanguage)) {
    language = requestedLanguage;
  }

  useEffect(() => {
    setLanguage(language);
  }, [language, setLanguage]);

  return <CourseLookup language={language} canAccessCourseList={canAccessCourseList} />;
}

function CourseLookup({
  language,
  canAccessCourseList,
}: {
  language: SupportedLanguages;
  canAccessCourseList: boolean;
}) {
  const { id = "" } = useParams();
  const location = useLocation();
  const { data: lookupCourse } = useCourseLookupSuspense(id, language);

  if (!lookupCourse) {
    return (
      <CourseUnavailable
        reason={COURSE_UNAVAILABLE_REASONS.NOT_FOUND}
        canAccessCourseList={canAccessCourseList}
      />
    );
  }
  if (lookupCourse.status === "redirect" && lookupCourse.slug) {
    return <Navigate replace to={`/course/${lookupCourse.slug}${location.search}`} />;
  }

  return <CourseContent canAccessCourseList={canAccessCourseList} language={language} />;
}

function CourseContent({
  canAccessCourseList,
  language,
}: {
  canAccessCourseList: boolean;
  language: SupportedLanguages;
}) {
  const { t } = useTranslation();
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [, setSearchParams] = useSearchParams();
  const [openGenerateTranslationModal, setOpenGenerateTranslationModal] = useState(false);

  const { data: course } = useCourseAvailabilitySuspense(id, language);

  usePageTitle([course?.title]);

  const handleCourseLanguageChange = useCallback(
    (nextLanguage: SupportedLanguages) => {
      setSearchParams(
        (currentSearchParams) => {
          const nextSearchParams = new URLSearchParams(currentSearchParams);
          nextSearchParams.set("language", nextLanguage);
          return nextSearchParams;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  useEffect(() => {
    const shouldCorrectUrl = course?.slug && course.slug !== id;

    if (!shouldCorrectUrl) return;

    // The slug shows the course already on screen, so its queries start from it. Fetching them
    // again would suspend the page and remount it, dropping an edit the user has already begun.
    queryClient.setQueryData<LookupCourseResponse["data"]>(
      getCourseLookupQueryKey(course.slug, language),
      { status: "found", slug: course.slug },
    );
    queryClient.setQueryData(getCourseAvailabilityQueryKey(course.slug, language), course);

    navigate(`/course/${course.slug}${location.search}`, { replace: true });
  }, [course, id, language, location.search, navigate]);

  useEffect(() => {
    if (course && !course.availableLocales.includes(language)) {
      handleCourseLanguageChange(course.baseLanguage);
    }
  }, [course, handleCourseLanguageChange, language]);

  if (!course) {
    return (
      <CourseUnavailable
        reason={COURSE_UNAVAILABLE_REASONS.NOT_FOUND}
        canAccessCourseList={canAccessCourseList}
      />
    );
  }
  const breadcrumbs = [
    {
      title: t("studentCoursesView.breadcrumbs.courses"),
      href: "/courses",
    },
    { title: course.title, href: `/course/${id}` },
  ];

  return (
    <ContentAccessGuard type={ACCESS_GUARD.UNREGISTERED_COURSE_ACCESS}>
      <CourseAccessProvider course={course}>
        <PageWrapper breadcrumbs={breadcrumbs}>
          <div className="flex w-full min-w-0 max-w-full flex-col">
            <div className="flex min-w-0 flex-col gap-y-3 pb-3 md:gap-y-4 md:pb-4">
              <EditModeBanner language={language} />
              <LearningModeBanner />
              <CourseOverview
                idOrSlug={id}
                language={language}
                openGenerateTranslationModal={openGenerateTranslationModal}
                setOpenGenerateTranslationModal={setOpenGenerateTranslationModal}
              />
              <CourseBodyLayout
                idOrSlug={id}
                language={language}
                onLanguageChange={handleCourseLanguageChange}
                setOpenGenerateTranslationModal={setOpenGenerateTranslationModal}
              />
            </div>
          </div>
        </PageWrapper>
      </CourseAccessProvider>
    </ContentAccessGuard>
  );
}

function CourseBodyLayout({
  idOrSlug,
  language,
  onLanguageChange,
  setOpenGenerateTranslationModal,
}: {
  idOrSlug: string;
  language: SupportedLanguages;
  onLanguageChange: (language: SupportedLanguages) => void;
  setOpenGenerateTranslationModal: (open: boolean) => void;
}) {
  const { course, isAdminExperience } = useCourseAccessProvider();
  const { data: currentUser } = useCurrentUserSessionSuspense();

  const lessonTitleById = (course.chapters ?? []).reduce<Record<string, string>>((acc, chapter) => {
    for (const lesson of chapter.lessons ?? []) {
      acc[lesson.id] = lesson.title;
    }
    return acc;
  }, {});

  if (!isAdminExperience) {
    return (
      <div className="flex min-w-0 flex-col gap-4">
        <TableOfContent idOrSlug={idOrSlug} language={language} />
        {currentUser && (
          <CourseStudyCompanion
            courseId={course.id}
            courseTitle={course.title}
            lessonTitleById={lessonTitleById}
            variant="course"
            defaultOpen={false}
            isAuthenticated={Boolean(currentUser)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-3 md:gap-4 xl:flex-row-reverse xl:items-start">
      <div className="flex shrink-0 flex-col gap-3 md:gap-4 xl:w-80 2xl:w-[23.75rem]">
        <SharedCourseLanguagePanel
          language={language}
          onLanguageChange={onLanguageChange}
          setOpenGenerateTranslationModal={setOpenGenerateTranslationModal}
        />
        <CourseSettingsCard
          idOrSlug={idOrSlug}
          language={language}
          onLanguageChange={onLanguageChange}
          setOpenGenerateTranslationModal={setOpenGenerateTranslationModal}
        />
        <CourseStatBar language={language} layout="column" />
      </div>
      <div className="min-w-0 flex-1">
        <TableOfContent idOrSlug={idOrSlug} language={language} />
      </div>
    </div>
  );
}

/**
 * The language switcher lives in the course settings card; shared (exported) courses have no
 * settings card, so their editors get the switcher on its own.
 */
function SharedCourseLanguagePanel(props: ComponentProps<typeof CourseLanguagePanel>) {
  const { course, isAdminExperience } = useCourseAccessProvider();

  if (shouldShowCourseSettingsCard({ isAdminExperience, originType: course.originType })) {
    return null;
  }

  return <CourseLanguagePanel {...props} />;
}
