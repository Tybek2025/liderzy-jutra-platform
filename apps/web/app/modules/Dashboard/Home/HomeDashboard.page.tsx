import { Link } from "@remix-run/react";
import { DASHBOARD_WIDGET_SIZES, PERMISSIONS, hasAnyPermission } from "@repo/shared";
import {
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  Download,
  Gift,
  GraduationCap,
  Heart,
  Layers,
  LayoutGrid,
  Loader2,
  MessageSquare,
  RotateCw,
  Settings2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { P, match } from "ts-pattern";

import {
  useResetDashboardSettings,
  useUpdateDashboardSettings,
} from "~/api/mutations/useUpdateDashboardSettings";
import { useCurrentUser } from "~/api/queries/useCurrentUser";
import { useDashboardSettings } from "~/api/queries/useDashboardSettings";
import { PageWrapper } from "~/components/PageWrapper";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/components/ui/alert-dialog";
import { Button } from "~/components/ui/button";
import Loader from "~/modules/common/Loader/Loader";
import {
  PLATFORM_PERSONA_OPTIONS,
  clearPendingPersona,
  fetchMyPlatformRoles,
  readPendingPersona,
  updateMyPersona,
} from "~/modules/PlatformRoles/platformRoles.api";
import { useDownloadSummaryReport } from "~/modules/Statistics/Admin/hooks/useDownloadSummaryReport";
import { isStaffUser } from "~/utils/isStaffUser";
import { setPageTitle } from "~/utils/setPageTitle";

import {
  DASHBOARD_EDIT_HANDLES,
  DASHBOARD_REPORT_HANDLES,
} from "../../../../e2e/data/dashboard/handles";

import { DashboardError } from "./components/DashboardError";
import { DashboardGrid } from "./components/DashboardGrid";
import { WidgetPickerDialog } from "./components/WidgetPickerDialog";
import { DashboardEditModeProvider } from "./dashboardEditContext";
import { WidgetStudentCertificates } from "./widgets/student-certificates";
import { WidgetStudentContinueLearning } from "./widgets/student-continue-learning";

import type { DashboardLayoutItem } from "./types";
import type { MetaFunction } from "@remix-run/react";
import type { DashboardWidgetType } from "@repo/shared";
import type { PlatformPersonaSlug } from "~/modules/PlatformRoles/platformRoles.api";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.dashboard");

type DashboardSettingsWidget = {
  type: DashboardWidgetType;
  size: DashboardLayoutItem["size"];
  visible: boolean;
};

interface DemoFlashcard {
  tag: string;
  question: string;
  answer: string;
  tip: string;
}

const DEMO_FLASHCARDS: readonly DemoFlashcard[] = [
  {
    tag: "Founder Starter",
    question: "Co to jest PMF (Product-Market Fit)?",
    answer:
      "Moment, w którym produkt rozwiązuje realny problem, a użytkownicy sami wracają i polecają go innym.",
    tip: "Kliknij, aby zobaczyć przód",
  },
  {
    tag: "Digital Wellness",
    question: "Dlaczego szybkie przewijanie utrudnia skupienie?",
    answer:
      "Krótkie bodźce uruchamiają pętlę szybkiej dopaminy, przez co trudniej wrócić do spokojnej pracy głębokiej.",
    tip: "Kliknij, aby zobaczyć przód",
  },
];

const PERSONA_SUBTITLE_COPY: Record<PlatformPersonaSlug | "default", string> = {
  uczen: "Kontynuuj naukę, zapisuj własne fiszki i zdobywaj certyfikaty A4.",
  nauczyciel: "Gotowe kursy i ćwiczenia do pracy z klasą oraz certyfikaty A4.",
  rodzic: "Kursy o dobrostanie cyfrowym, AI i wspieraniu rozwoju młodych ludzi.",
  default: "Kontynuuj naukę, zapisuj własne fiszki i zdobywaj certyfikaty A4.",
};

const createLayout = (
  widgets: DashboardSettingsWidget[],
  catalog: { type: DashboardWidgetType; allowedSizes: DashboardLayoutItem["allowedSizes"] }[] = [],
): DashboardLayoutItem[] => {
  const catalogByType = new Map(catalog.map((entry) => [entry.type, entry]));

  return widgets.map((widget, order) => ({
    id: widget.type,
    size: widget.size,
    visible: widget.visible,
    allowedSizes: catalogByType.get(widget.type)?.allowedSizes,
    order,
  }));
};

const cloneLayout = (widgets: DashboardLayoutItem[]): DashboardLayoutItem[] =>
  widgets.map((widget) => ({ ...widget }));

const widgetKey = (widget: DashboardLayoutItem) => widget.id;

/**
 * The grid only receives visible widgets. Merge its reordered list back into
 * the full persisted layout without moving hidden widgets to the end. This
 * keeps a user's hidden card size and future restore position stable.
 */
const mergeVisibleLayout = (
  currentLayout: DashboardLayoutItem[],
  nextVisibleLayout: DashboardLayoutItem[],
): DashboardLayoutItem[] => {
  const currentVisibleKeys = currentLayout
    .filter((widget) => widget.visible !== false)
    .map(widgetKey);
  const nextKeys = nextVisibleLayout.map(widgetKey);
  const isVisibleOnlyUpdate =
    nextVisibleLayout.every((widget) => widget.visible !== false) &&
    currentVisibleKeys.length === nextKeys.length &&
    currentVisibleKeys.every((key) => nextKeys.includes(key));

  if (!isVisibleOnlyUpdate) return nextVisibleLayout.map((widget) => ({ ...widget }));

  let nextVisibleIndex = 0;
  return currentLayout.map((widget) => {
    if (widget.visible === false) return { ...widget };
    const replacement = nextVisibleLayout[nextVisibleIndex];
    nextVisibleIndex += 1;
    return replacement ? { ...replacement } : { ...widget };
  });
};

function renderPersonaIcon(slug: PlatformPersonaSlug, className = "size-5") {
  if (slug === "nauczyciel") {
    return <BookMarked className={className} aria-hidden="true" />;
  }
  if (slug === "rodzic") {
    return <Heart className={className} aria-hidden="true" />;
  }
  return <GraduationCap className={className} aria-hidden="true" />;
}

interface StudentHomeDashboardProps {
  firstName?: string | null;
}

function StudentHomeDashboard({ firstName }: StudentHomeDashboardProps) {
  const [primaryPersona, setPrimaryPersona] = useState<PlatformPersonaSlug | null>(null);
  const [isVolunteer, setIsVolunteer] = useState(false);
  const [isRoleLoaded, setIsRoleLoaded] = useState(false);
  const [isSavingRole, setIsSavingRole] = useState(false);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [demoCardIndex, setDemoCardIndex] = useState(0);

  useEffect(() => {
    let active = true;

    const syncRoles = async () => {
      try {
        const myRoles = await fetchMyPlatformRoles();
        if (!active) return;

        let resolvedPersona = myRoles.primaryPersona;
        const pendingPersona = readPendingPersona();

        if (resolvedPersona) {
          clearPendingPersona();
        } else if (pendingPersona) {
          try {
            const updated = await updateMyPersona(pendingPersona);
            resolvedPersona = updated.primaryPersona;
            clearPendingPersona();
          } catch (error) {
            const message = error instanceof Error ? error.message : "";
            if (message.includes("403")) {
              // Persona is already locked on the backend; clear local pending value silently.
              clearPendingPersona();
            }
          }
        }

        if (!active) return;
        setPrimaryPersona(resolvedPersona);
        setIsVolunteer(Boolean(myRoles.isVolunteer || myRoles.isAdmin || myRoles.isSuperAdmin));
      } catch {
        if (!active) return;
        const fallback = readPendingPersona();
        if (fallback) {
          setPrimaryPersona(fallback);
        }
      } finally {
        if (active) {
          setIsRoleLoaded(true);
        }
      }
    };

    void syncRoles();

    return () => {
      active = false;
    };
  }, []);

  const handleSelectPersona = async (slug: PlatformPersonaSlug) => {
    setIsSavingRole(true);
    setRoleError(null);
    try {
      const updated = await updateMyPersona(slug);
      clearPendingPersona();
      setPrimaryPersona(updated.primaryPersona);
    } catch {
      setRoleError("Nie udało się zapisać roli. Spróbuj ponownie za chwilę.");
    } finally {
      setIsSavingRole(false);
    }
  };

  const handleNextDemoCard = () => {
    setIsCardFlipped(false);
    setDemoCardIndex((prev) => (prev + 1) % DEMO_FLASHCARDS.length);
  };

  const subtitleCopy = PERSONA_SUBTITLE_COPY[primaryPersona ?? "default"];
  const activeDemoCard = DEMO_FLASHCARDS[demoCardIndex];
  const showRoleSelector = isRoleLoaded && !primaryPersona;
  const greetingTitle = firstName ? `Cześć, ${firstName}` : "Twój panel nauki";
  const flipDemoAriaLabel = "Obróć przykładową fiszkę 3D";
  const volunteerDescription = isVolunteer
    ? "Masz rangę Volunteer - otwórz kreator kursów i twórz nowe lekcje."
    : "Zgłoś się na Wolontariusza i współtwórz kursy dla rówieśników.";

  return (
    <PageWrapper
      className="min-w-0"
      wrapperClassName="min-h-full bg-[#F7F8FA] dark:bg-[#0E0E12]"
    >
      <div className="mx-auto w-full max-w-6xl space-y-6 pb-10 pt-1">
        {/* Clean Editorial Top Header */}
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <h1 className="font-mds-display text-2xl font-semibold tracking-tight text-[#111827] dark:text-[#F5F5F8] sm:text-3xl">
              {greetingTitle}
            </h1>
            <p className="text-sm text-[#6B7280] dark:text-[#9595A8]">{subtitleCopy}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              asChild
              className="h-10 rounded-xl bg-[#6C5CFF] px-4 text-sm font-medium normal-case tracking-normal text-white shadow-sm transition hover:bg-[#5A49F5]"
            >
              <Link to="/courses">
                Przeglądaj kursy
                <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-10 rounded-xl border-[#E5E7EB] bg-white px-4 text-sm font-medium normal-case tracking-normal text-[#111827] shadow-none transition hover:border-[#6C5CFF]/40 hover:bg-[#F7F8FA] dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#F5F5F8] dark:hover:border-[#6C5CFF]/50 dark:hover:bg-[#1E1E28]"
            >
              <Link to="/notatki">
                <BookOpen className="mr-1.5 size-4 text-[#6B7280] dark:text-[#9595A8]" aria-hidden="true" />
                Notatki i fiszki
              </Link>
            </Button>
          </div>
        </header>

        {/* 1-time initial role selector (shown only when primaryPersona is null) */}
        {showRoleSelector && (
          <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 dark:border-[#2A2A38] dark:bg-[#16161D] sm:p-6">
            <div className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-[#111827] dark:text-[#F5F5F8]">
                  Wybierz swoją rolę na platformie
                </h2>
                <p className="text-sm text-[#6B7280] dark:text-[#9595A8]">
                  Dopasujemy start i polecane kursy do Ciebie.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {PLATFORM_PERSONA_OPTIONS.map((option) => (
                  <button
                    key={option.slug}
                    type="button"
                    disabled={isSavingRole}
                    onClick={() => void handleSelectPersona(option.slug)}
                    className="flex flex-col items-start gap-2.5 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4 text-left transition hover:border-[#6C5CFF] hover:bg-white dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:hover:border-[#6C5CFF] dark:hover:bg-[#232332]"
                  >
                    <span
                      className="flex size-9 items-center justify-center rounded-lg text-white"
                      style={{ backgroundColor: option.colorHex }}
                    >
                      {renderPersonaIcon(option.slug, "size-4")}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#111827] dark:text-[#F5F5F8]">
                        {option.name}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#6B7280] dark:text-[#9595A8]">
                        {option.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              {roleError && <p className="text-xs font-medium text-red-600 dark:text-red-400">{roleError}</p>}
            </div>
          </section>
        )}

        {/* Asymmetric Bento Top Row */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="min-h-[260px] lg:col-span-8">
            <DashboardEditModeProvider isEditing={false}>
              <WidgetStudentContinueLearning widgetSize={DASHBOARD_WIDGET_SIZES.TWO_BY_TWO} />
            </DashboardEditModeProvider>
          </div>

          {/* Right: Interactive Mini 3D Flashcard Study Card */}
          <aside className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-5 dark:border-[#2A2A38] dark:bg-[#16161D] lg:col-span-4">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#6C5CFF]/10 text-[#6C5CFF] dark:bg-[#6C5CFF]/15">
                  <Layers className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <h2 className="text-sm font-semibold text-[#111827] dark:text-[#F5F5F8]">
                    Fiszki 3D z lekcji
                  </h2>
                  <p className="text-xs leading-relaxed text-[#6B7280] dark:text-[#9595A8]">
                    Zaznacz tekst w dowolnej lekcji, aby zapisać fiszkę lub notatkę.
                  </p>
                </div>
              </div>

              <div className="w-full" style={{ perspective: "1000px" }}>
                <button
                  type="button"
                  onClick={() => setIsCardFlipped((prev) => !prev)}
                  aria-label={flipDemoAriaLabel}
                  aria-pressed={isCardFlipped}
                  className="group relative block h-48 w-full cursor-pointer rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C5CFF]"
                  style={{
                    transformStyle: "preserve-3d",
                    transition: "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
                    transform: isCardFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                  }}
                >
                  {/* Front face */}
                  <div
                    aria-hidden={isCardFlipped}
                    className="absolute inset-0 flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4 dark:border-[#2A2A38] dark:bg-[#1E1E28]"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#6B7280] dark:text-[#9595A8]">
                        {activeDemoCard.tag}
                      </span>
                      <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-medium text-[#6B7280] ring-1 ring-[#E5E7EB] dark:bg-[#16161D] dark:text-[#9595A8] dark:ring-[#2A2A38]">
                        Przód
                      </span>
                    </div>
                    <p className="text-base font-semibold leading-snug text-[#111827] dark:text-[#F5F5F8]">
                      {activeDemoCard.question}
                    </p>
                    <div className="flex items-center justify-between text-xs font-medium text-[#6C5CFF]">
                      <span>Kliknij, aby obrócić</span>
                      <RotateCw
                        className="size-3.5 transition-transform group-hover:rotate-45"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Back face */}
                  <div
                    aria-hidden={!isCardFlipped}
                    className="absolute inset-0 flex flex-col justify-between rounded-xl border border-[#2A2A38] bg-[#111827] p-4 text-white dark:border-[#3E3E52] dark:bg-[#232334]"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-white/70">
                        Odpowiedź
                      </span>
                      <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/80">
                        Tył
                      </span>
                    </div>
                    <p className="text-sm font-normal leading-relaxed text-white/95">
                      {activeDemoCard.answer}
                    </p>
                    <div className="flex items-center justify-between text-xs font-medium text-[#A99BFF]">
                      <span>{activeDemoCard.tip}</span>
                      <RotateCw className="size-3.5 shrink-0" aria-hidden="true" />
                    </div>
                  </div>
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E5E7EB]/80 pt-3.5 dark:border-[#2A2A38]">
              <button
                type="button"
                onClick={handleNextDemoCard}
                className="text-xs font-medium text-[#6B7280] transition hover:text-[#111827] dark:text-[#9595A8] dark:hover:text-[#F5F5F8]"
              >
                Następny przykład
              </button>
              <Link
                to="/notatki"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#6C5CFF] transition hover:text-[#5A49F5]"
              >
                Otwórz notatki
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </section>

        {/* Clean 3-Column Utility Strip */}
        <section className="grid gap-4 md:grid-cols-3">
          <Link
            to="/gifty"
            className="group flex items-start justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#6C5CFF]/40 dark:border-[#2A2A38] dark:bg-[#16161D] dark:hover:border-[#6C5CFF]/50"
          >
            <div className="space-y-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-[#F7F8FA] text-[#111827] ring-1 ring-[#E5E7EB] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:ring-[#2A2A38]">
                <Gift className="size-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold text-[#111827] group-hover:text-[#6C5CFF] dark:text-[#F5F5F8]">
                  Gifty partnerów
                </h3>
                <p className="text-xs leading-relaxed text-[#6B7280] dark:text-[#9595A8]">
                  Benefity od partnerów Trasy 2027 i odznaki miast.
                </p>
              </div>
            </div>
            <ArrowRight
              className="mt-1 size-4 shrink-0 text-[#9CA3AF] transition group-hover:translate-x-0.5 group-hover:text-[#6C5CFF] dark:text-[#6B7280]"
              aria-hidden="true"
            />
          </Link>

          <Link
            to="/discord"
            className="group flex items-start justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#6C5CFF]/40 dark:border-[#2A2A38] dark:bg-[#16161D] dark:hover:border-[#6C5CFF]/50"
          >
            <div className="space-y-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-[#F7F8FA] text-[#111827] ring-1 ring-[#E5E7EB] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:ring-[#2A2A38]">
                <MessageSquare className="size-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold text-[#111827] group-hover:text-[#6C5CFF] dark:text-[#F5F5F8]">
                  Discord - 1h z mentorem
                </h3>
                <p className="text-xs leading-relaxed text-[#6B7280] dark:text-[#9595A8]">
                  Cotygodniowe spotkania Q&amp;A na żywo.
                </p>
              </div>
            </div>
            <ArrowRight
              className="mt-1 size-4 shrink-0 text-[#9CA3AF] transition group-hover:translate-x-0.5 group-hover:text-[#6C5CFF] dark:text-[#6B7280]"
              aria-hidden="true"
            />
          </Link>

          <Link
            to="/stworz-kurs"
            className="group flex items-start justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#6C5CFF]/40 dark:border-[#2A2A38] dark:bg-[#16161D] dark:hover:border-[#6C5CFF]/50"
          >
            <div className="space-y-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-[#F7F8FA] text-[#111827] ring-1 ring-[#E5E7EB] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:ring-[#2A2A38]">
                <Award className="size-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold text-[#111827] group-hover:text-[#6C5CFF] dark:text-[#F5F5F8]">
                  Twórz własne kursy (Volunteer)
                </h3>
                <p className="text-xs leading-relaxed text-[#6B7280] dark:text-[#9595A8]">
                  {volunteerDescription}
                </p>
              </div>
            </div>
            <ArrowRight
              className="mt-1 size-4 shrink-0 text-[#9CA3AF] transition group-hover:translate-x-0.5 group-hover:text-[#6C5CFF] dark:text-[#6B7280]"
              aria-hidden="true"
            />
          </Link>
        </section>

        {/* Certificates section */}
        <DashboardEditModeProvider isEditing={false}>
          <div className="min-h-[240px]">
            <WidgetStudentCertificates widgetSize={DASHBOARD_WIDGET_SIZES.TWO_BY_TWO} />
          </div>
        </DashboardEditModeProvider>
      </div>
    </PageWrapper>
  );
}

export default function HomeDashboardPage() {
  const { t } = useTranslation();
  const [savedWidgets, setSavedWidgets] = useState<DashboardLayoutItem[]>([]);
  const [draftWidgets, setDraftWidgets] = useState<DashboardLayoutItem[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isWidgetPickerOpen, setIsWidgetPickerOpen] = useState(false);
  const [isRestoreConfirmOpen, setIsRestoreConfirmOpen] = useState(false);
  const [hydratedUserId, setHydratedUserId] = useState<string>();

  const { data: currentUser, isLoading: isCurrentUserLoading } = useCurrentUser();
  const userId = currentUser?.id;

  const isStaff =
    isStaffUser(currentUser?.roleSlugs, currentUser?.permissions) ||
    hasAnyPermission(currentUser?.permissions ?? [], [
      PERMISSIONS.STATISTICS_READ,
      PERMISSIONS.REPORT_READ,
      PERMISSIONS.MANAGED_GROUP_RESULTS_READ,
    ]);

  const {
    data: dashboardSettings,
    isLoading,
    isError,
    refetch: refetchDashboardSettings,
  } = useDashboardSettings(isStaff ? userId : undefined);
  const { mutate: updateDashboardSettings } = useUpdateDashboardSettings();
  const { mutate: resetDashboardSettings, isPending: isRestoringDefault } =
    useResetDashboardSettings();
  const { downloadReport, isDownloading } = useDownloadSummaryReport();

  const canDownloadReport = hasAnyPermission(currentUser?.permissions ?? [], [
    PERMISSIONS.REPORT_READ,
    PERMISSIONS.MANAGED_GROUP_RESULTS_READ,
  ]);

  const visibleLayout = (isEditing ? draftWidgets : savedWidgets).filter(
    (widget) => widget.visible !== false,
  );
  useEffect(() => {
    if (!dashboardSettings || !userId || !isStaff) return;
    const userLayout = createLayout(dashboardSettings.layout.widgets, dashboardSettings.catalog);
    setSavedWidgets(userLayout);
    setDraftWidgets(cloneLayout(userLayout));
    setHydratedUserId(userId);
  }, [dashboardSettings, isStaff, userId]);

  const handleStartEditing = () => setIsEditing(true);

  const persistLayout = (nextWidgets: DashboardLayoutItem[]) => {
    const normalizedWidgets = mergeVisibleLayout(draftWidgets, nextWidgets).map(
      (widget, order) => ({ ...widget, order }),
    );
    setDraftWidgets(normalizedWidgets);
    setSavedWidgets(normalizedWidgets);
    updateDashboardSettings({
      expectedRevision: dashboardSettings?.layout.revision ?? 0,
      widgets: normalizedWidgets.map((widget) => ({
        type: widget.id,
        size: widget.size ?? DASHBOARD_WIDGET_SIZES.ONE_BY_ONE,
        visible: widget.visible ?? true,
      })),
    });
  };

  const handleRestoreDefault = async () => {
    setIsRestoreConfirmOpen(true);
  };

  const confirmRestoreDefault = () => {
    setIsRestoreConfirmOpen(false);
    resetDashboardSettings(dashboardSettings?.layout.revision ?? 0, {
      onSuccess: (response) => {
        const layout = createLayout(response.layout.widgets, response.catalog);
        setSavedWidgets(layout);
        setDraftWidgets(cloneLayout(layout));
      },
    });
  };

  if (isCurrentUserLoading) {
    return (
      <PageWrapper className="min-w-0">
        <div className="flex min-h-80 items-center justify-center">
          <Loader />
        </div>
      </PageWrapper>
    );
  }

  if (!isStaff) {
    return <StudentHomeDashboard firstName={currentUser?.firstName} />;
  }

  const isLayoutHydrated = Boolean(dashboardSettings && userId && hydratedUserId === userId);
  const isDashboardLoading = isLoading || (!isError && !isLayoutHydrated);

  return (
    <PageWrapper className="min-w-0">
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        <header className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="h4">
            {currentUser?.firstName
              ? t("dashboardHome.greeting", { name: currentUser.firstName })
              : t("dashboardHome.title")}
          </h1>

          {!isError && (
            <div className="flex flex-wrap items-center gap-2">
              {canDownloadReport && (
                <Button
                  type="button"
                  variant="outline"
                  data-testid={DASHBOARD_REPORT_HANDLES.DOWNLOAD}
                  onClick={() => void downloadReport()}
                  disabled={isDownloading}
                >
                  {isDownloading ? (
                    <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="mr-2 size-4" aria-hidden="true" />
                  )}
                  {t(
                    isDownloading
                      ? "adminStatisticsView.other.downloadingReport"
                      : "adminStatisticsView.other.downloadReport",
                  )}
                </Button>
              )}
              {isEditing ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    data-testid={DASHBOARD_EDIT_HANDLES.OPEN_WIDGET_PICKER}
                    onClick={() => setIsWidgetPickerOpen(true)}
                  >
                    <LayoutGrid className="mr-2 size-4" aria-hidden="true" />
                    {t("dashboardHome.edit.widgetsButton")}
                  </Button>
                  <Button
                    type="button"
                    data-testid={DASHBOARD_EDIT_HANDLES.FINISH_EDITING}
                    onClick={() => setIsEditing(false)}
                  >
                    {t("common.button.close")}
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  data-testid={DASHBOARD_EDIT_HANDLES.CUSTOMIZE}
                  onClick={handleStartEditing}
                >
                  <Settings2 className="mr-2 size-4" aria-hidden="true" />
                  {t("dashboardHome.customize")}
                </Button>
              )}
            </div>
          )}
        </header>

        <div>
          {match([isDashboardLoading, isError])
            .with([true, P._], () => (
              <div className="flex min-h-80 items-center justify-center">
                <Loader />
              </div>
            ))
            .with([false, true], () => (
              <DashboardError
                onRetry={() => {
                  void refetchDashboardSettings();
                }}
              />
            ))
            .otherwise(() => (
              <DashboardEditModeProvider isEditing={isEditing}>
                <DashboardGrid
                  widgets={visibleLayout}
                  isEditing={isEditing}
                  onWidgetsChange={persistLayout}
                />
              </DashboardEditModeProvider>
            ))}
        </div>
      </div>

      <WidgetPickerDialog
        open={isWidgetPickerOpen}
        availableWidgets={dashboardSettings?.catalog ?? []}
        savedWidgets={draftWidgets}
        onOpenChange={setIsWidgetPickerOpen}
        onWidgetsChange={persistLayout}
        onWidgetsRestoreDefault={handleRestoreDefault}
        isRestoringDefault={isRestoringDefault}
      />
      <AlertDialog open={isRestoreConfirmOpen} onOpenChange={setIsRestoreConfirmOpen}>
        <AlertDialogContent data-testid={DASHBOARD_EDIT_HANDLES.RESTORE_DEFAULT_DIALOG}>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("dashboardHome.edit.restore")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("dashboardHome.edit.restoreConfirm")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid={DASHBOARD_EDIT_HANDLES.RESTORE_DEFAULT_CANCEL}>
              {t("common.button.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              data-testid={DASHBOARD_EDIT_HANDLES.RESTORE_DEFAULT_CONFIRM}
              onClick={confirmRestoreDefault}
            >
              {t("dashboardHome.edit.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageWrapper>
  );
}
