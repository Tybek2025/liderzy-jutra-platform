import { Link } from "@remix-run/react";
import { DASHBOARD_WIDGET_SIZES, PERMISSIONS, hasAnyPermission } from "@repo/shared";
import {
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Download,
  GraduationCap,
  Heart,
  Highlighter,
  Layers,
  LayoutGrid,
  Loader2,
  MessagesSquare,
  NotebookPen,
  RefreshCw,
  Rocket,
  RotateCw,
  Settings2,
  Sparkles,
  Users,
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
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { cn } from "~/lib/utils";
import Loader from "~/modules/common/Loader/Loader";
import {
  PLATFORM_PERSONA_OPTIONS,
  clearPendingPersona,
  fetchMyPlatformRoles,
  getPersonaLabel,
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
    tag: "Founder Starter - Przykład",
    question: "Co to jest PMF (Product-Market Fit)?",
    answer:
      "Moment, w którym Twój produkt rozwiązuje realny problem, a użytkownicy sami wracają i polecają go znajomym.",
    tip: "Tak powstają fiszki z każdego zaznaczonego zdania w lekcji.",
  },
  {
    tag: "Digital Wellness - Przykład",
    question: "Dlaczego szybkie przewijanie utrudnia skupienie?",
    answer:
      "Krótkie bodźce uruchamiają pętlę szybkiej dopaminy, przez co mózg trudniej przełącza się na spokojną pracę głęboką.",
    tip: "Kliknij, aby odwrócić kartę ponownie.",
  },
];

const PERSONA_HERO_COPY: Record<
  PlatformPersonaSlug | "default",
  { badge: string; headlineSuffix: string; description: string }
> = {
  uczen: {
    badge: "Plan startowy - Uczeń",
    headlineSuffix: "Twój plan w Liderach Jutra",
    description:
      "Uczysz się praktycznych umiejętności z AI, przedsiębiorczości i komunikacji, zamieniasz lekcje w notatki i fiszki 3D oraz poznajesz ludzi do wspólnych projektów.",
  },
  nauczyciel: {
    badge: "Plan startowy - Nauczyciel",
    headlineSuffix: "Materiały i kursy do pracy z klasą",
    description:
      "Korzystasz z gotowych kursów, interaktywnych ćwiczeń i dobrostanu cyfrowego, które możesz wykorzystać na lekcjach wychowawczych, HIT lub zajęciach projektowych.",
  },
  rodzic: {
    badge: "Plan startowy - Rodzic",
    headlineSuffix: "Wsparcie rozwoju i bezpieczeństwa online",
    description:
      "Odkrywasz kursy o dobrostanie cyfrowym, AI i przedsiębiorczości, żeby spokojnie wspierać młodego człowieka w nauce, nawykach ekranowych i pierwszych projektach.",
  },
  default: {
    badge: "Po co tu jesteś",
    headlineSuffix: "Twój plan w Liderach Jutra",
    description:
      "Praktyczne kursy z certyfikatem A4, własne notatki i fiszki 3D z lekcji oraz żywa społeczność z mentorami na Discordzie - wszystko w jednym miejscu.",
  },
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
  const [isChangingRole, setIsChangingRole] = useState(false);
  const [isSavingRole, setIsSavingRole] = useState(false);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [demoCardIndex, setDemoCardIndex] = useState(0);

  useEffect(() => {
    let active = true;

    const syncRoles = async () => {
      try {
        const pendingPersona = readPendingPersona();
        if (pendingPersona) {
          try {
            await updateMyPersona(pendingPersona);
            clearPendingPersona();
          } catch {
            // Keep pending persona for retry if API is temporarily unavailable.
          }
        }

        const myRoles = await fetchMyPlatformRoles();
        if (!active) return;
        setPrimaryPersona(myRoles.primaryPersona);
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
      setIsChangingRole(false);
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

  const heroCopy = PERSONA_HERO_COPY[primaryPersona ?? "default"];
  const activeDemoCard = DEMO_FLASHCARDS[demoCardIndex];
  const showRoleSelector = isRoleLoaded && (!primaryPersona || isChangingRole);
  const greetingTitle = firstName
    ? `Cześć, ${firstName}! ${heroCopy.headlineSuffix}`
    : heroCopy.headlineSuffix;

  return (
    <PageWrapper className="min-w-0">
      <div className="mx-auto w-full max-w-6xl space-y-6 pb-8">
        {/* Compact active role bar */}
        {isRoleLoaded && primaryPersona && !isChangingRole && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9DDF0] bg-white px-4 py-3 shadow-sm">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#6C5CFF]/12 text-[#6C5CFF]">
                {renderPersonaIcon(primaryPersona, "size-4")}
              </span>
              <span className="text-sm font-semibold text-[#2E1C2E]">
                Twoja rola:{" "}
                <span className="font-bold text-[#6C5CFF]">{getPersonaLabel(primaryPersona)}</span>
              </span>
              {isVolunteer && (
                <Badge className="border-0 bg-amber-100 text-xs font-bold text-amber-900 hover:bg-amber-100">
                  <CheckCircle2 className="mr-1 size-3" aria-hidden="true" />
                  Ranga Volunteer
                </Badge>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsChangingRole(true)}
              className="h-8 gap-1.5 normal-case tracking-normal text-[#5D4A62] hover:bg-[#FAF6FA] hover:text-[#2E1C2E]"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Zmień rolę
            </Button>
          </div>
        )}

        {/* 1-click role selector if no persona is set or user clicked "Zmień rolę" */}
        {showRoleSelector && (
          <Card className="border-2 border-[#6C5CFF]/35 bg-white shadow-sm">
            <CardContent className="space-y-4 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-[#2E1C2E]">
                    Wybierz swoją rolę na platformie
                  </h2>
                  <p className="text-sm text-[#5D4A62]">
                    Dobierzemy dla Ciebie odpowiednie kursy, komunikaty i widok startowy. Możesz to
                    zmienić w dowolnym momencie.
                  </p>
                </div>
                {primaryPersona && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsChangingRole(false)}
                    className="normal-case tracking-normal text-[#5D4A62]"
                  >
                    Anuluj
                  </Button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {PLATFORM_PERSONA_OPTIONS.map((option) => {
                  const isActive = primaryPersona === option.slug;
                  return (
                    <button
                      key={option.slug}
                      type="button"
                      disabled={isSavingRole}
                      onClick={() => void handleSelectPersona(option.slug)}
                      className={cn(
                        "flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-all",
                        isActive
                          ? "border-[#6C5CFF] bg-[#F4F2FF] shadow-sm"
                          : "border-[#E9DDF0] bg-[#FAF6FA] hover:border-[#6C5CFF]/60 hover:bg-white hover:shadow-sm",
                      )}
                    >
                      <span
                        className="flex size-10 items-center justify-center rounded-xl text-white shadow-sm"
                        style={{ backgroundColor: option.colorHex }}
                      >
                        {renderPersonaIcon(option.slug, "size-5")}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#2E1C2E]">{option.name}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#5D4A62]">
                          {option.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {roleError && <p className="text-xs font-semibold text-red-600">{roleError}</p>}
            </CardContent>
          </Card>
        )}

        {/* Vibrant Hero */}
        <header
          className="relative overflow-hidden rounded-3xl text-white shadow-lg"
          style={{
            background: "linear-gradient(125deg, #2E1C2E 0%, #3A2046 50%, #3C22A9 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-[#6C5CFF]/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-12 size-64 rounded-full bg-[#FFA6CC]/20 blur-3xl"
          />

          <div className="relative space-y-6 p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFA6CC]/55 bg-white/10 px-3 py-1 text-xs font-semibold text-[#FFD2E6]">
                  <Sparkles className="size-3.5 text-[#FFA6CC]" aria-hidden="true" />
                  {heroCopy.badge}
                </span>
                <h1 className="font-mds-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                  {greetingTitle}
                </h1>
                <p className="text-sm leading-relaxed text-white/85 sm:text-base">
                  {heroCopy.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 lg:shrink-0 lg:flex-col">
                <Button
                  asChild
                  size="lg"
                  className="h-11 rounded-xl bg-white px-5 font-semibold normal-case tracking-normal text-[#2E1C2E] shadow-md transition hover:bg-white/90"
                >
                  <Link to="/courses">
                    Przejdź do kursów
                    <ArrowRight className="ml-2 size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-11 rounded-xl border-white/35 bg-white/10 px-5 font-semibold normal-case tracking-normal text-white transition hover:bg-white/20 hover:text-white"
                >
                  <Link to="/spolecznosc">
                    <Users className="mr-2 size-4 text-[#FFA6CC]" aria-hidden="true" />
                    Otwórz Społeczność
                  </Link>
                </Button>
              </div>
            </div>

            {/* 3-step visual summary */}
            <div className="grid gap-3 pt-1 md:grid-cols-3">
              <div className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#FFA6CC] text-sm font-extrabold text-[#2E1C2E]">
                  1
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-white">
                    Praktyczne kursy z certyfikatem A4
                  </p>
                  <p className="text-xs leading-snug text-white/80">
                    Krótkie lekcje, quizy i ćwiczenia interaktywne kończone imiennym certyfikatem.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#6C5CFF] text-sm font-extrabold text-white">
                  2
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-white">Fiszki 3D i notatki z lekcji</p>
                  <p className="text-xs leading-snug text-white/80">
                    Zaznaczasz tekst w kursie i jednym kliknięciem tworzysz własny zestaw do nauki.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400 text-sm font-extrabold text-[#2E1C2E]">
                  3
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-white">
                    Społeczność, Co-Founder Match i 1h/tydz. z mentorem
                  </p>
                  <p className="text-xs leading-snug text-white/80">
                    Poznajesz zespół do projektów i wpadasz na cotygodniowe spotkania na Discordzie.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Continue Learning right below Hero */}
        <DashboardEditModeProvider isEditing={false}>
          <div className="min-h-[240px]">
            <WidgetStudentContinueLearning widgetSize={DASHBOARD_WIDGET_SIZES.TWO_BY_TWO} />
          </div>
        </DashboardEditModeProvider>

        {/* Visual card: How to make flashcards and notes + interactive 3D demo card */}
        <Card className="overflow-hidden border-[#E9DDF0] bg-white shadow-sm">
          <div className="grid gap-6 p-6 lg:grid-cols-12 lg:items-center lg:p-8">
            <div className="space-y-5 lg:col-span-7">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CFF]/10 px-3 py-1 text-xs font-semibold text-[#3C22A9]">
                  <Layers className="size-3.5 text-[#6C5CFF]" aria-hidden="true" />
                  Ucz się szybciej i zapamiętuj na dłużej
                </span>
                <h2 className="text-xl font-bold tracking-tight text-[#2E1C2E] sm:text-2xl">
                  Jak robić fiszki i notatki z kursu
                </h2>
                <p className="text-sm leading-relaxed text-[#5D4A62]">
                  Nie musisz przepisywać wszystkiego do zeszytu. W każdej lekcji tekstowej możesz
                  budować własną bazę wiedzy w 3 prostych krokach:
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#E9DDF0] bg-[#FAF6FA] p-4">
                  <div className="mb-2 flex size-9 items-center justify-center rounded-xl bg-[#6C5CFF] text-white">
                    <Highlighter className="size-4" aria-hidden="true" />
                  </div>
                  <p className="text-xs font-bold text-[#2E1C2E]">1. Zaznacz fragment</p>
                  <p className="mt-1 text-xs leading-snug text-[#5D4A62]">
                    Zaznacz myszką albo palcem ważne zdanie w treści lekcji.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E9DDF0] bg-[#FAF6FA] p-4">
                  <div className="mb-2 flex size-9 items-center justify-center rounded-xl bg-[#2E1C2E] text-[#FFA6CC]">
                    <NotebookPen className="size-4" aria-hidden="true" />
                  </div>
                  <p className="text-xs font-bold text-[#2E1C2E]">2. Zapisz jako fiszkę</p>
                  <p className="mt-1 text-xs leading-snug text-[#5D4A62]">
                    Kliknij przycisk notatki lub fiszki i dodaj własne pytanie albo komentarz.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E9DDF0] bg-[#FAF6FA] p-4">
                  <div className="mb-2 flex size-9 items-center justify-center rounded-xl bg-[#FFA6CC] text-[#2E1C2E]">
                    <RotateCw className="size-4" aria-hidden="true" />
                  </div>
                  <p className="text-xs font-bold text-[#2E1C2E]">3. Powtarzaj w 3D</p>
                  <p className="mt-1 text-xs leading-snug text-[#5D4A62]">
                    Wszystkie Twoje karty czekają w zakładce Notatki i fiszki.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  asChild
                  className="rounded-xl bg-[#6C5CFF] px-5 font-semibold normal-case tracking-normal text-white hover:bg-[#5A49F5]"
                >
                  <Link to="/notatki">
                    <BookOpen className="mr-2 size-4" aria-hidden="true" />
                    Otwórz Notatki i fiszki
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleNextDemoCard}
                  className="rounded-xl border-[#E9DDF0] normal-case tracking-normal text-[#2E1C2E] hover:border-[#6C5CFF] hover:bg-[#FAF6FA]"
                >
                  Zobacz inną kartę demo
                </Button>
              </div>
            </div>

            {/* Interactive 3D Demo Flashcard */}
            <div className="flex flex-col items-center gap-3 lg:col-span-5">
              <div className="w-full max-w-sm" style={{ perspective: "1000px" }}>
                <button
                  type="button"
                  onClick={() => setIsCardFlipped((prev) => !prev)}
                  className="group relative block h-60 w-full cursor-pointer rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C5CFF]"
                  style={{
                    transformStyle: "preserve-3d",
                    transition: "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
                    transform: isCardFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                  }}
                >
                  {/* Front face */}
                  <div
                    className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#6C5CFF]/30 p-5 text-white shadow-lg"
                    style={{
                      backfaceVisibility: "hidden",
                      background: "linear-gradient(145deg, #2E1C2E 0%, #3A2046 55%, #3C22A9 100%)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFD2E6]">
                        {activeDemoCard.tag}
                      </span>
                      <span className="text-[11px] font-semibold text-white/75">Przód karty</span>
                    </div>
                    <p className="text-lg font-bold leading-snug text-white">
                      {activeDemoCard.question}
                    </p>
                    <div className="flex items-center justify-between text-xs font-semibold text-[#FFA6CC]">
                      <span>Kliknij, aby obrócić w 3D</span>
                      <RotateCw className="size-4 transition-transform group-hover:rotate-45" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Back face */}
                  <div
                    className="absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#6C5CFF] bg-[#FAF6FA] p-5 text-[#2E1C2E] shadow-lg"
                    style={{
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#6C5CFF] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        Odpowiedź
                      </span>
                      <span className="text-[11px] font-semibold text-[#5D4A62]">Tył karty</span>
                    </div>
                    <p className="text-sm font-medium leading-relaxed text-[#2E1C2E]">
                      {activeDemoCard.answer}
                    </p>
                    <div className="flex items-center justify-between text-xs font-semibold text-[#6C5CFF]">
                      <span>{activeDemoCard.tip}</span>
                      <RotateCw className="size-4 shrink-0" aria-hidden="true" />
                    </div>
                  </div>
                </button>
              </div>
              <p className="text-center text-xs text-[#5D4A62]">
                Wypróbuj demo: kliknij kartę powyżej, żeby zobaczyć efekt 3D.
              </p>
            </div>
          </div>
        </Card>

        {/* Quick Shortcuts (4-card grid) */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#2E1C2E]">Szybkie skróty</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Link
              to="/notatki"
              className="group flex flex-col justify-between rounded-2xl border border-[#E9DDF0] bg-white p-5 shadow-sm transition-all hover:border-[#6C5CFF] hover:shadow-md"
            >
              <div className="space-y-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-[#6C5CFF]/12 text-[#6C5CFF]">
                  <BookOpen className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#2E1C2E] group-hover:text-[#6C5CFF]">
                    Notatki i fiszki
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5D4A62]">
                    Twoje podkreślenia z lekcji i powtórki w trybie 3D.
                  </p>
                </div>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#6C5CFF]">
                Otwórz
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>

            <Link
              to="/projekty"
              className="group flex flex-col justify-between rounded-2xl border border-[#E9DDF0] bg-white p-5 shadow-sm transition-all hover:border-[#6C5CFF] hover:shadow-md"
            >
              <div className="space-y-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-[#FFA6CC]/25 text-[#2E1C2E]">
                  <Users className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#2E1C2E] group-hover:text-[#6C5CFF]">
                    Co-Founder Match
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5D4A62]">
                    Znajdź zespół do startupu, projektu szkolnego albo akcji społecznej.
                  </p>
                </div>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#6C5CFF]">
                Przeglądaj projekty
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>

            <Link
              to="/discord"
              className="group flex flex-col justify-between rounded-2xl border border-[#E9DDF0] bg-white p-5 shadow-sm transition-all hover:border-[#5865F2] hover:shadow-md"
            >
              <div className="space-y-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-[#5865F2]/12 text-[#5865F2]">
                  <MessagesSquare className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#2E1C2E] group-hover:text-[#5865F2]">
                    Społeczność Discord - 1h z mentorem
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5D4A62]">
                    Cotygodniowa godzina pytań i feedbacku z mentorem na żywo.
                  </p>
                </div>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#5865F2]">
                Dołącz na Discorda
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>

            <Link
              to="/stworz-kurs"
              className={cn(
                "group flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition-all hover:shadow-md",
                isVolunteer
                  ? "border-amber-300 bg-amber-50/70 hover:border-amber-500"
                  : "border-[#E9DDF0] bg-white hover:border-[#6C5CFF]",
              )}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={cn(
                      "flex size-11 items-center justify-center rounded-xl",
                      isVolunteer
                        ? "bg-amber-400 text-[#2E1C2E]"
                        : "bg-emerald-100 text-emerald-700",
                    )}
                  >
                    {isVolunteer ? (
                      <Award className="size-5" aria-hidden="true" />
                    ) : (
                      <Rocket className="size-5" aria-hidden="true" />
                    )}
                  </div>
                  {isVolunteer && (
                    <Badge className="border-0 bg-amber-200 text-[10px] font-bold text-amber-950 hover:bg-amber-200">
                      Masz rangę Volunteer!
                    </Badge>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#2E1C2E] group-hover:text-[#6C5CFF]">
                    {isVolunteer
                      ? "Stwórz nowy kurs jako Volunteer"
                      : "Zostań Wolontariuszem i twórz kursy"}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5D4A62]">
                    {isVolunteer
                      ? "Masz dostęp do kreatora kursów z kartami Story Deck, Fact Check i dylematami."
                      : "Wypełnij krótkie zgłoszenie i współtwórz lekcje dla młodzieży w całej Polsce."}
                  </p>
                </div>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#6C5CFF]">
                {isVolunteer ? "Otwórz kreator" : "Aplikuj teraz"}
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </section>

        {/* Certificates at the bottom */}
        <DashboardEditModeProvider isEditing={false}>
          <div className="min-h-[260px]">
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
