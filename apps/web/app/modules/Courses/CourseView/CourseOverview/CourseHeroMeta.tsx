import { PERMISSIONS } from "@repo/shared";
import { Award, CheckCircle2, Clock, Play } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { useCurrentUser } from "~/api/queries";
import { useCertificate } from "~/api/queries/useCertificates";
import { useGlobalSettings } from "~/api/queries/useGlobalSettings";
import { hasPermission } from "~/common/permissions/permission.utils";
import { formatWithPlural } from "~/lib/utils";
import { useCourseAccessProvider } from "~/modules/Courses/context/CourseAccessProvider";
import { formatDuration, sumChapterDisplayDurations } from "~/modules/Courses/utils/formatDuration";
import { useLanguageStore } from "~/modules/Dashboard/Settings/Language/LanguageStore";
import { CertificatePreviewModal } from "~/modules/Profile/Certificates/CertificatePreviewModal";
import { formatCertificateDate } from "~/utils/formatCertificateDate";

import { COURSE_OVERVIEW_HANDLES } from "../../../../../e2e/data/courses/handles";

/** Course length, content counts, and motivating certificate pill under the course title in the hero. */
export function CourseHeroMeta() {
  const { t } = useTranslation();
  const { language } = useLanguageStore();
  const { course, isEffectiveStudentExperience } = useCourseAccessProvider();
  const { data: currentUser } = useCurrentUser();
  const { data: globalSettings } = useGlobalSettings();
  const [isCertificatePreviewOpen, setCertificatePreviewOpen] = useState(false);

  const hasCertificate = Boolean(course.hasCertificate);
  const canReadCertificate = hasPermission(
    currentUser?.permissions ?? [],
    PERMISSIONS.CERTIFICATE_READ,
  );

  const { data: certificate } = useCertificate({
    userId: currentUser?.id,
    courseId: course.id,
    language,
    enabled: hasCertificate && canReadCertificate && isEffectiveStudentExperience,
  });

  const isCertificateAvailable = Boolean(
    certificate && course.isCompleted && isEffectiveStudentExperience,
  );

  const certificateInfo = useMemo(() => {
    if (!currentUser || !isEffectiveStudentExperience) {
      return { studentName: "", courseName: course.title, formattedDate: "", formattedExpiryDate: "" };
    }

    return {
      studentName: certificate?.fullName || `${currentUser.firstName} ${currentUser.lastName}`,
      courseName: certificate?.courseTitle || course.title,
      formattedDate: formatCertificateDate(certificate ? certificate.completionDate : null),
      formattedExpiryDate: formatCertificateDate(certificate?.expiresAt),
    };
  }, [certificate, currentUser, course.title, isEffectiveStudentExperience]);

  const durationSeconds = sumChapterDisplayDurations(
    course.chapters.map((chapter) => chapter.estimatedDurationSeconds),
  );
  const lessonCount = course.chapters.reduce(
    (total, chapter) => total + (chapter.lessonCount ?? 0),
    0,
  );
  const quizCount = course.chapters.reduce((total, chapter) => total + (chapter.quizCount ?? 0), 0);
  const contentSummary = [
    formatWithPlural(
      lessonCount,
      t("courseChapterView.other.lesson"),
      t("courseChapterView.other.lessons"),
    ),
    formatWithPlural(
      quizCount,
      t("courseChapterView.other.quiz"),
      t("courseChapterView.other.quizzes"),
    ),
  ]
    .filter(Boolean)
    .join(" · ");

  if (durationSeconds <= 0 && !contentSummary && !hasCertificate) return null;

  const renderCertificatePill = () => {
    if (!hasCertificate) return null;

    if (isCertificateAvailable) {
      return (
        <button
          type="button"
          onClick={() => setCertificatePreviewOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/60 bg-emerald-500/25 px-3 py-1 text-xs font-semibold text-emerald-100 backdrop-blur-sm transition hover:bg-emerald-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          <CheckCircle2 aria-hidden className="size-3.5 shrink-0 text-emerald-200" />
          Certyfikat zdobyty — pobierz PDF
        </button>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFA6CC]/50 bg-[#FFA6CC]/20 px-3 py-1 text-xs font-semibold text-[#FFE6F1] backdrop-blur-sm">
        <Award aria-hidden className="size-3.5 shrink-0 text-[#FFA6CC]" />
        Certyfikat A4 po ukończeniu kursu
      </span>
    );
  };

  return (
    <>
      <div
        data-testid={COURSE_OVERVIEW_HANDLES.HERO_META}
        className="my-mds-8 flex flex-wrap items-center gap-x-mds-24 gap-y-mds-8 text-sm text-white"
      >
        {/* No estimate yet (e.g. lessons without durations): show nothing rather than "0 min". */}
        {durationSeconds > 0 && (
          <span className="flex items-center gap-x-mds-8">
            <Clock aria-hidden className="size-4 shrink-0 text-primary-200" />
            {formatDuration(durationSeconds, t)}
          </span>
        )}
        {contentSummary && (
          <span className="flex items-center gap-x-mds-8">
            <Play aria-hidden className="size-4 shrink-0 text-primary-200" />
            {contentSummary}
          </span>
        )}
        {renderCertificatePill()}
      </div>

      {hasCertificate && isCertificateAvailable && (
        <CertificatePreviewModal
          open={isCertificatePreviewOpen}
          onOpenChange={setCertificatePreviewOpen}
          certificateId={certificate?.id}
          studentName={certificateInfo.studentName}
          courseName={certificateInfo.courseName}
          completionDate={certificateInfo.formattedDate}
          expiryDate={certificateInfo.formattedExpiryDate || undefined}
          platformLogo={globalSettings?.platformLogoS3Key}
          certificateBackgroundImageUrl={globalSettings?.certificateBackgroundImage}
          certificateSignatureUrl={certificate?.certificateSignatureUrl}
          initialColor={certificate?.certificateFontColor}
          showShareButton={Boolean(certificate?.id)}
        />
      )}
    </>
  );
}
