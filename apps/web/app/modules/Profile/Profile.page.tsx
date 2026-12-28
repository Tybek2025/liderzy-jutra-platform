import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useParams } from "@remix-run/react";
import { MAX_USER_NAME_LENGTH, OnboardingPages, PERMISSIONS } from "@repo/shared";
import { format } from "date-fns";
import { ArrowRight, Award, MapPin } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { useUpdateUserProfile } from "~/api/mutations";
import { useCurrentUser } from "~/api/queries";
import { useContentCreatorCourses } from "~/api/queries/useContentCreatorCourses";
import { useGlobalSettings } from "~/api/queries/useGlobalSettings";
import { useUserDetails } from "~/api/queries/useUserDetails";
import { PageWrapper } from "~/components/PageWrapper";
import { Button } from "~/components/ui/button";
import { usePermissions } from "~/hooks/usePermissions";
import { useLanguageStore } from "~/modules/Dashboard/Settings/Language/LanguageStore";
import { SocialProfileSection } from "~/modules/Social/components/SocialProfileSection";
import { getTrasaCityBySlug } from "~/modules/Trasa/trasa.data";
import {
  checkinTrasaBadge,
  claimTrasaBadge,
  clearPendingTrasaCheckin,
  clearPendingTrasaClaim,
  fetchMyTrasaBadges,
  readPendingTrasaCheckin,
  readPendingTrasaClaim,
} from "~/modules/TrasaSurvey/survey.data";
import { copyToClipboard } from "~/utils/copyToClipboard";
import { filterChangedData } from "~/utils/filterChangedData";
import { setPageTitle } from "~/utils/setPageTitle";

import { LOGIN_REDIRECT_URL } from "../Auth/constants";
import Loader from "../common/Loader/Loader";
import { CoursesCarousel } from "../Dashboard/Courses/CoursesCarousel";
import { ProfileAchievements } from "../Gamification/ProfileAchievements";
import { useTourSetup } from "../Onboarding/hooks/useTourSetup";
import { studentProfileSteps } from "../Onboarding/routes/student";

import { CertificatePreviewModal } from "./Certificates/CertificatePreviewModal";
import Certificates from "./Certificates/Certificates";
import { ProfileActionButtons, ProfileCard, ProfileEditCard } from "./components";

import type { UpdateUserProfileBody } from "./types";
import type { MetaFunction } from "@remix-run/react";
import type { TFunction } from "i18next";
import type { CurrentUserResponse } from "~/api/generated-api";
import type { UserTrasaBadgeItem } from "~/modules/TrasaSurvey/survey.data";
import type { CertificateType } from "~/types/certificate";

const updateUserProfileSchema = (t: TFunction) =>
  z.object({
    firstName: z
      .string()
      .max(
        MAX_USER_NAME_LENGTH,
        t("common.validation.nameMaxLength", { max: MAX_USER_NAME_LENGTH }),
      )
      .optional(),
    lastName: z
      .string()
      .max(
        MAX_USER_NAME_LENGTH,
        t("common.validation.nameMaxLength", { max: MAX_USER_NAME_LENGTH }),
      )
      .optional(),
    description: z.string().optional(),
    contactEmail: z.string().email().optional(),
    contactPhone: z.string().optional(),
    jobTitle: z.string().optional(),
    userAvatar: z.instanceof(File).nullable().optional(),
  });

const SHOW_SOCIAL_PROFILE = false;

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.profile");

export default function ProfilePage() {
  const { data: currentUser } = useCurrentUser();

  if (currentUser?.isSupportMode) return <Navigate to={LOGIN_REDIRECT_URL} replace />;

  return <ProfilePageContent currentUser={currentUser} />;
}

type ProfilePageContentProps = {
  currentUser?: CurrentUserResponse["data"];
};

function ProfilePageContent({ currentUser }: ProfilePageContentProps) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [trasaBadges, setTrasaBadges] = useState<UserTrasaBadgeItem[]>([]);

  const { t } = useTranslation();
  const { id = "" } = useParams();

  const { language } = useLanguageStore();

  const { hasAccess: canUpdateLearningProgress } = usePermissions({
    required: PERMISSIONS.LEARNING_PROGRESS_UPDATE,
  });
  const { hasAccess: canManageCourses } = usePermissions({
    required: [PERMISSIONS.COURSE_UPDATE, PERMISSIONS.COURSE_UPDATE_OWN],
  });
  const { data: userDetails, error } = useUserDetails(id);

  const { data: globalSettings } = useGlobalSettings();

  const { canViewExtendedProfile, isProfileOwner } = useMemo(() => {
    return {
      canViewExtendedProfile: canManageCourses,
      isProfileOwner: currentUser?.id === userDetails?.id,
    };
  }, [currentUser, canManageCourses, userDetails]);

  const steps = useMemo(
    () => (canUpdateLearningProgress && isProfileOwner ? studentProfileSteps(t) : []),
    [t, canUpdateLearningProgress, isProfileOwner],
  );

  useTourSetup({
    steps,
    isLoading: !userDetails,
    hasCompletedTour: currentUser?.onboardingStatus?.profile,
    page: OnboardingPages.PROFILE,
  });

  useEffect(() => {
    if (!isProfileOwner) {
      setTrasaBadges([]);
      return;
    }

    let active = true;

    const syncTrasaBadges = async () => {
      let latestBadges: UserTrasaBadgeItem[] | null = null;

      const pendingCheckin = readPendingTrasaCheckin();
      if (pendingCheckin) {
        const res = await checkinTrasaBadge(pendingCheckin.city, pendingCheckin.code);
        if (!active) return;
        if (res.ok) {
          clearPendingTrasaCheckin();
          latestBadges = res.allBadges;
        }
      }

      const pendingClaim = readPendingTrasaClaim();
      if (pendingClaim) {
        const claimRes = await claimTrasaBadge(pendingClaim.token);
        if (!active) return;
        if (claimRes.ok) {
          clearPendingTrasaClaim();
          latestBadges = claimRes.allBadges;
        }
      }

      if (!latestBadges) {
        latestBadges = await fetchMyTrasaBadges();
      }
      if (active) {
        setTrasaBadges(latestBadges);
      }
    };

    void syncTrasaBadges();

    return () => {
      active = false;
    };
  }, [isProfileOwner]);

  const { data: contentCreatorCourses } = useContentCreatorCourses(
    id,
    { language },
    canViewExtendedProfile,
  );

  const toggleEditing = () => setIsEditing((prev) => !prev);

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { isDirty },
  } = useForm<UpdateUserProfileBody>({
    resolver: zodResolver(updateUserProfileSchema(t)),
  });

  const { mutate: updateUserProfile } = useUpdateUserProfile({
    handleOnSuccess: () => {
      reset();
      toggleEditing();
    },
  });

  const onSubmit = (data: UpdateUserProfileBody) => {
    if (isDirty || data.userAvatar || data.userAvatar === null) {
      const filteredData = filterChangedData(data, userDetails as Partial<UpdateUserProfileBody>);

      if (data.userAvatar === null) {
        filteredData.userAvatar = null;
      }

      updateUserProfile({
        data: { ...filteredData },
        id,
        userAvatar: data.userAvatar || undefined,
      });
    } else {
      toggleEditing();
    }
  };

  const copyLinkToClipboard = () =>
    copyToClipboard(
      `${window.location.origin}/profile/${id}`,
      t("contentCreatorView.toast.profileLinkCopied"),
      t("contentCreatorView.toast.profileLinkCopyError"),
    );

  const [certificatePreview, setCertificatePreview] = useState<{
    isOpen: boolean;
    completionDate: string;
    expiryDate?: string;
    certData?: CertificateType;
  }>({
    isOpen: false,
    completionDate: "",
    expiryDate: undefined,
    certData: undefined,
  });
  const formatedDate = useMemo(() => {
    const raw = certificatePreview.completionDate?.trim();
    if (!raw) return "";

    // If already formatted as dd.MM.yyyy, use as-is
    if (/^\d{2}\.\d{2}\.\d{4}$/.test(raw)) return raw;

    const parsed = new Date(raw);
    if (!isNaN(parsed.getTime())) {
      return format(parsed, "dd.MM.yyyy");
    }

    return raw;
  }, [certificatePreview.completionDate]);

  const handleOpenCertificatePreview = (data: {
    completionDate: string;
    expiryDate?: string;
    certData?: CertificateType;
  }) => {
    setCertificatePreview({
      isOpen: true,
      ...data,
    });
  };

  const handleCloseCertificatePreview = () => {
    setCertificatePreview((prev) => ({
      ...prev,
      isOpen: false,
    }));
  };

  if (error) return <Navigate to="/" />;

  if (!userDetails)
    return (
      <div className="grid h-full w-full place-items-center">
        <Loader />
      </div>
    );

  return (
    <PageWrapper
      role="main"
      breadcrumbs={[
        { href: `/profile/${id}`, title: `${userDetails?.firstName} ${userDetails?.lastName}` },
      ]}
    >
      <CertificatePreviewModal
        open={certificatePreview.isOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) handleCloseCertificatePreview();
        }}
        certificateId={certificatePreview.certData?.id}
        studentName={certificatePreview.certData?.fullName || ""}
        courseName={certificatePreview.certData?.courseTitle || ""}
        completionDate={formatedDate}
        expiryDate={certificatePreview.expiryDate}
        platformLogo={globalSettings?.platformLogoS3Key}
        certificateBackgroundImageUrl={globalSettings?.certificateBackgroundImage || null}
        certificateSignatureUrl={certificatePreview.certData?.certificateSignatureUrl || null}
        initialColor={certificatePreview.certData?.certificateFontColor || null}
        showDownloadButton={isProfileOwner}
        showShareButton={Boolean(certificatePreview.certData?.id)}
      />
      <div className="flex flex-col items-center gap-6">
        <section className="flex w-full max-w-[720px] flex-col justify-between gap-2 md:flex-row">
          <h2 className="h5 md:h3 text-neutral-950">{t("contentCreatorView.other.pageTitle")}</h2>
          <div className="flex w-full gap-4 md:w-fit">
            <ProfileActionButtons
              isEditing={isEditing}
              isProfileOwner={isProfileOwner}
              toggleEditing={toggleEditing}
              copyLinkToClipboard={copyLinkToClipboard}
              handleSubmit={handleSubmit}
              onSubmit={onSubmit}
              reset={reset}
            />
          </div>
        </section>
        {isEditing ? (
          <ProfileEditCard
            control={control}
            setValue={setValue}
            user={{
              firstName: userDetails?.firstName || "",
              lastName: userDetails?.lastName || "",
              description: userDetails?.description || "",
              jobTitle: userDetails?.jobTitle || "",
              contactEmail: userDetails?.contactEmail || "",
              contactPhone: userDetails?.contactPhone || "",
            }}
            userAvatarUrl={userDetails?.profilePictureUrl}
            canManageCourses={canViewExtendedProfile}
          />
        ) : (
          <ProfileCard
            canManageCourses={canViewExtendedProfile}
            userDetails={{
              ...userDetails,
            }}
          />
        )}
        {SHOW_SOCIAL_PROFILE && (
          <SocialProfileSection userId={id} isProfileOwner={isProfileOwner} />
        )}
        {canViewExtendedProfile && (
          <section className="flex w-full max-w-[720px] flex-col gap-y-6 rounded-b-lg rounded-t-2xl bg-white p-6 drop-shadow">
            <div className="flex flex-col gap-y-2">
              <h2 className="h6 md:h4">{t("contentCreatorView.other.courses")}</h2>
            </div>
            <CoursesCarousel
              courses={contentCreatorCourses}
              buttonContainerClasses="right-0 lg:-top-16"
            />
            <Button variant="outline" className="sr-only">
              {t("contentCreatorView.button.showMore")}
            </Button>
          </section>
        )}
        {isProfileOwner && trasaBadges.length > 0 && (
          <section className="flex w-full max-w-[720px] flex-col gap-y-4 rounded-b-lg rounded-t-2xl bg-white p-6 drop-shadow">
            <div className="flex items-center gap-2">
              <Award className="size-5 text-[#6C5CFF]" />
              <h2 className="h6 md:h4 text-[#2E1C2E]">Moje odznaki z Trasy 2027</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {trasaBadges.map((badge) => {
                const cityInfo = getTrasaCityBySlug(badge.city);
                const cityLabel = cityInfo?.city ?? badge.city;
                return (
                  <Link
                    key={badge.city}
                    to={`/wydarzenie/${encodeURIComponent(badge.city)}`}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-[#6C5CFF]/30 p-4 text-white shadow-sm transition-shadow hover:shadow-md"
                    style={{
                      background:
                        "linear-gradient(135deg, #2E1C2E 0%, #3A2046 55%, #3C22A9 100%)",
                    }}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FFA6CC] text-[#2E1C2E]">
                        <MapPin className="size-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#FFA6CC]">
                          Trasa Liderów Jutra 2027
                        </p>
                        <p className="truncate text-sm font-extrabold text-white">{cityLabel}</p>
                        <p className="text-[11px] text-[#D9C7E3]">
                          {new Date(badge.claimedAt).toLocaleDateString("pl-PL")}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-[#FFA6CC] transition-transform group-hover:translate-x-0.5" />
                  </Link>
                );
              })}
            </div>
          </section>
        )}
        {isProfileOwner && <ProfileAchievements userId={id} />}
        <Certificates onOpenCertificatePreview={handleOpenCertificatePreview} />
      </div>
    </PageWrapper>
  );
}
