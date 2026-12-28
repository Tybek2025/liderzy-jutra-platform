import { Link, useSearchParams } from "@remix-run/react";
import { PERMISSIONS } from "@repo/shared";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ClipboardList,
  LayoutDashboard,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

import { PageWrapper } from "~/components/PageWrapper";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { usePermissions } from "~/hooks/usePermissions";
import { setPageTitle } from "~/utils/setPageTitle";

import { LiveProjectorView } from "./components/LiveProjectorView";
import { SurveyFormWizard } from "./components/SurveyFormWizard";
import { SurveyQrPanel } from "./components/SurveyQrPanel";
import { TOUR_CITIES, fetchSurveySummary, getCityLabel } from "./survey.data";

import type { MetaFunction } from "@remix-run/react";

type SurveyTab = "ankieta" | "wyniki" | "qr";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.trasaSurvey");

function parseInitialTab(value: string | null): SurveyTab {
  if (value === "wyniki" || value === "qr") return value;
  return "ankieta";
}

function isValidQrCitySlug(slug: string): boolean {
  if (!slug || slug === "cala-polska") return false;
  return TOUR_CITIES.some((city) => city.slug === slug && city.slug !== "cala-polska");
}

export default function TrasaSurveyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { hasAccess: isOrganizerAdmin } = usePermissions({
    required: PERMISSIONS.USER_MANAGE,
  });
  const cityParam = (searchParams.get("miasto") ?? "").trim().toLowerCase();
  const hasValidQrCity = isValidQrCitySlug(cityParam);

  const [activeTab, setActiveTab] = useState<SurveyTab>(() => {
    const initial = parseInitialTab(searchParams.get("tab"));
    return initial === "qr" ? "ankieta" : initial;
  });
  const [totalResponses, setTotalResponses] = useState<number>(0);

  useEffect(() => {
    if (!isOrganizerAdmin) return;
    let active = true;
    void fetchSurveySummary("all").then((data) => {
      if (active && data) setTotalResponses(data.totalResponses);
    });
    return () => {
      active = false;
    };
  }, [isOrganizerAdmin]);

  const handleTabChange = (next: string) => {
    const tab = parseInitialTab(next);
    setActiveTab(tab);
    const updated = new URLSearchParams(searchParams);
    updated.set("tab", tab);
    setSearchParams(updated, { replace: true });
  };

  const breadcrumbs = [
    { title: "Liderzy Jutra", href: "/dashboard" },
    { title: "Badanie: Młodzi - Głos, Odwaga, Przyszłość", href: "/badanie" },
  ];

  // Non-admins without a valid conference city QR param see only the clean QR-only screen.
  if (!isOrganizerAdmin && !hasValidQrCity) {
    return (
      <PageWrapper
        breadcrumbs={breadcrumbs}
        wrapperClassName="min-h-full bg-[#FAF6FA]"
        className="mx-auto max-w-3xl pb-12"
      >
        <Card className="overflow-hidden border-[#E8DCE8] bg-white shadow-lg">
          <div
            className="relative p-8 text-center text-white sm:p-10"
            style={{
              background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 52%, #3c22a9 100%)",
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-[#6C5CFF]/30 blur-3xl"
            />
            <div className="relative mx-auto flex max-w-xl flex-col items-center gap-4">
              <div className="flex size-16 items-center justify-center rounded-2xl border border-[#FFA6CC]/45 bg-white/10 text-[#FFA6CC]">
                <QrCode className="size-8" aria-hidden="true" />
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFA6CC]/55 bg-[#3A2046] px-3 py-1 text-xs font-semibold text-[#FFD2E6]">
                <Sparkles className="size-3.5 text-[#FFA6CC]" aria-hidden="true" />
                Trasa Liderów Jutra 2027 - 20 miast
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Badanie dostępne wyłącznie po zeskanowaniu kodu QR na konferencji w Twoim mieście
              </h1>
            </div>
          </div>
          <CardContent className="space-y-6 p-6 text-center sm:p-8">
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#5D4A62] sm:text-base">
              Aby odblokować anonimową ankietę, unikalną odznakę miasta, Wizytówkę Trasy oraz
              dostęp do benefitów i giftów partnerów, zeskanuj dedykowany kod QR wyświetlany na sali
              podczas wydarzenia Liderzy Jutra w Twoim mieście.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button
                asChild
                className="h-11 rounded-xl bg-[#6C5CFF] px-5 font-semibold normal-case tracking-normal text-white hover:bg-[#5A49F5]"
              >
                <Link to="/dashboard">
                  <LayoutDashboard className="mr-2 size-4" aria-hidden="true" />
                  Wróć do Startu
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-xl border-[#E8DCE8] px-5 font-semibold normal-case tracking-normal text-[#2E1C2E] hover:border-[#6C5CFF] hover:bg-[#FAF6FA]"
              >
                <Link to="/courses">
                  <BookOpen className="mr-2 size-4 text-[#6C5CFF]" aria-hidden="true" />
                  Przejdź do kursów
                  <ArrowRight className="ml-2 size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      breadcrumbs={breadcrumbs}
      wrapperClassName="min-h-full bg-[#FAF6FA]"
      className="mx-auto max-w-6xl space-y-6 pb-12"
    >
      <section
        className="relative overflow-hidden rounded-2xl p-6 text-white shadow-lg md:p-8"
        style={{
          background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#6C5CFF]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-20 h-56 w-56 rounded-full bg-[#FFA6CC]/20 blur-3xl"
        />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFA6CC]/55 bg-[#3A2046] px-3 py-1 text-xs font-semibold text-[#FFD2E6]">
              <Sparkles className="h-3.5 w-3.5 text-[#FFA6CC]" aria-hidden="true" />
              Liderzy Jutra x Uniwersytet Civitas (prof. Stanisław Mocek)
            </span>
            <h1 className="text-2xl font-bold tracking-tight md:text-4xl">
              Młodzi - Głos, Odwaga, Przyszłość
            </h1>
            <p className="text-sm leading-relaxed text-[#EDE3F0] md:text-base">
              Anonimowe badanie diagnostyczne młodzieży podczas Trasy Liderów Jutra 2027 (20 miast).
              Twój głos współtworzy raport i manifest młodego pokolenia!
            </p>
          </div>

          <div className="flex flex-wrap gap-3 lg:shrink-0">
            {isOrganizerAdmin && (
              <div className="rounded-xl border border-[#FFA6CC]/40 bg-[#241628] px-4 py-3">
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-[#FFA6CC]">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  Głosów w badaniu
                </p>
                <p className="mt-0.5 text-2xl font-bold">{totalResponses}</p>
              </div>
            )}
            {cityParam && (
              <div className="rounded-xl border border-[#6C5CFF]/45 bg-[#241628] px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#FFA6CC]">
                  Przystanek
                </p>
                <p className="mt-0.5 text-lg font-bold">{getCityLabel(cityParam)}</p>
              </div>
            )}
            {isOrganizerAdmin && (
              <Link
                to="/admin/trasa-hub"
                className="inline-flex items-center gap-1.5 self-end rounded-xl border border-[#FFA6CC]/60 bg-[#3A2046] px-4 py-3 text-xs font-bold text-[#FFA6CC] transition hover:bg-[#4B2B5C]"
              >
                <ShieldCheck className="size-4" aria-hidden="true" />
                Panel Organizatora (QR &amp; Eksport)
              </Link>
            )}
          </div>
        </div>
      </section>

      {!isOrganizerAdmin && (
        <SurveyFormWizard
          initialCitySlug={cityParam}
          onSubmitted={() => undefined}
          onViewLiveResults={() => undefined}
        />
      )}

      {isOrganizerAdmin && (
        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
          <TabsList className="grid h-auto w-full grid-cols-1 gap-1.5 rounded-2xl border border-[#E8DCE8] bg-white p-1.5 shadow-sm sm:grid-cols-3">
            <TabsTrigger
              value="ankieta"
              className="flex min-h-[44px] items-center justify-center gap-2 whitespace-normal rounded-xl px-3 py-2 text-center text-xs font-semibold leading-tight text-[#4A374C] data-[state=active]:bg-[#6C5CFF] data-[state=active]:text-white data-[state=active]:shadow-sm md:px-4 md:py-2.5 md:text-sm"
            >
              <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Wypełnij ankietę</span>
            </TabsTrigger>
            <TabsTrigger
              value="wyniki"
              className="flex min-h-[44px] items-center justify-center gap-2 whitespace-normal rounded-xl px-3 py-2 text-center text-xs font-semibold leading-tight text-[#4A374C] data-[state=active]:bg-[#6C5CFF] data-[state=active]:text-white data-[state=active]:shadow-sm md:px-4 md:py-2.5 md:text-sm"
            >
              <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Wyniki na żywo</span>
            </TabsTrigger>
            <TabsTrigger
              value="qr"
              className="flex min-h-[44px] items-center justify-center gap-2 whitespace-normal rounded-xl px-3 py-2 text-center text-xs font-semibold leading-tight text-[#4A374C] data-[state=active]:bg-[#6C5CFF] data-[state=active]:text-white data-[state=active]:shadow-sm md:px-4 md:py-2.5 md:text-sm"
            >
              <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Kody QR na salę (Admin)</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ankieta" className="mt-0">
            <SurveyFormWizard
              initialCitySlug={cityParam}
              onSubmitted={() => setTotalResponses((prev) => prev + 1)}
              onViewLiveResults={() => handleTabChange("wyniki")}
            />
          </TabsContent>

          <TabsContent value="wyniki" className="mt-0">
            <LiveProjectorView
              initialCity={cityParam || "all"}
              onSummaryLoaded={setTotalResponses}
            />
          </TabsContent>

          <TabsContent value="qr" className="mt-0">
            <SurveyQrPanel initialCity={cityParam || "krakow"} />
          </TabsContent>
        </Tabs>
      )}
    </PageWrapper>
  );
}
