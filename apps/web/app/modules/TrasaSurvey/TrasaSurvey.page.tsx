import { Link, useSearchParams } from "@remix-run/react";
import { PERMISSIONS } from "@repo/shared";
import { BarChart3, ClipboardList, QrCode, ShieldCheck, Sparkles, Users } from "lucide-react";
import { useEffect, useState } from "react";

import { PageWrapper } from "~/components/PageWrapper";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { usePermissions } from "~/hooks/usePermissions";
import { setPageTitle } from "~/utils/setPageTitle";

import { LiveProjectorView } from "./components/LiveProjectorView";
import { SurveyFormWizard } from "./components/SurveyFormWizard";
import { SurveyQrPanel } from "./components/SurveyQrPanel";
import { fetchSurveySummary, getCityLabel } from "./survey.data";

import type { MetaFunction } from "@remix-run/react";

type SurveyTab = "ankieta" | "wyniki" | "qr";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.trasaSurvey");

function parseInitialTab(value: string | null): SurveyTab {
  if (value === "wyniki" || value === "qr") return value;
  return "ankieta";
}

export default function TrasaSurveyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { hasAccess: isOrganizerAdmin } = usePermissions({
    required: PERMISSIONS.USER_MANAGE,
  });
  const cityParam = searchParams.get("miasto") ?? "";
  const [activeTab, setActiveTab] = useState<SurveyTab>(() => {
    const initial = parseInitialTab(searchParams.get("tab"));
    return initial === "qr" ? "ankieta" : initial;
  });
  const [totalResponses, setTotalResponses] = useState<number>(0);

  useEffect(() => {
    let active = true;
    void fetchSurveySummary("all").then((data) => {
      if (active && data) setTotalResponses(data.totalResponses);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleTabChange = (next: string) => {
    const tab = parseInitialTab(next);
    setActiveTab(tab);
    const updated = new URLSearchParams(searchParams);
    updated.set("tab", tab);
    setSearchParams(updated, { replace: true });
  };

  const breadcrumbs = [
    { title: "Liderzy Jutra", href: "/dashboard" },
    { title: "Badanie: Młodzi – Głos, Odwaga, Przyszłość", href: "/badanie" },
  ];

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
              <Sparkles className="h-3.5 w-3.5 text-[#FFA6CC]" />
              Liderzy Jutra × Uniwersytet Civitas (prof. Stanisław Mocek)
            </span>
            <h1 className="text-2xl font-bold tracking-tight md:text-4xl">
              Młodzi – Głos, Odwaga, Przyszłość
            </h1>
            <p className="text-sm leading-relaxed text-[#EDE3F0] md:text-base">
              Anonimowe badanie diagnostyczne młodzieży 15–19 lat podczas Trasy Liderów Jutra 2027
              (20 miast). Twój głos współtworzy raport i manifest młodego pokolenia!
            </p>
          </div>

          <div className="flex flex-wrap gap-3 lg:shrink-0">
            <div className="rounded-xl border border-[#FFA6CC]/40 bg-[#241628] px-4 py-3">
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-[#FFA6CC]">
                <Users className="h-3.5 w-3.5" />
                Głosów w badaniu
              </p>
              <p className="mt-0.5 text-2xl font-bold">{totalResponses}</p>
            </div>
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
                <ShieldCheck className="size-4" />
                Panel Organizatora (QR &amp; Eksport)
              </Link>
            )}
          </div>
        </div>
      </section>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList
          className={`grid h-auto w-full grid-cols-1 gap-1.5 rounded-2xl border border-[#E8DCE8] bg-white p-1.5 shadow-sm ${
            isOrganizerAdmin ? "sm:grid-cols-3" : "sm:grid-cols-2"
          }`}
        >
          <TabsTrigger
            value="ankieta"
            className="flex min-h-[44px] items-center justify-center gap-2 whitespace-normal rounded-xl px-3 py-2 text-center text-xs font-semibold leading-tight text-[#4A374C] data-[state=active]:bg-[#6C5CFF] data-[state=active]:text-white data-[state=active]:shadow-sm md:px-4 md:py-2.5 md:text-sm"
          >
            <ClipboardList className="h-4 w-4 shrink-0" />
            <span>Wypełnij ankietę</span>
          </TabsTrigger>
          <TabsTrigger
            value="wyniki"
            className="flex min-h-[44px] items-center justify-center gap-2 whitespace-normal rounded-xl px-3 py-2 text-center text-xs font-semibold leading-tight text-[#4A374C] data-[state=active]:bg-[#6C5CFF] data-[state=active]:text-white data-[state=active]:shadow-sm md:px-4 md:py-2.5 md:text-sm"
          >
            <BarChart3 className="h-4 w-4 shrink-0" />
            <span>Wyniki na żywo</span>
          </TabsTrigger>
          {isOrganizerAdmin && (
            <TabsTrigger
              value="qr"
              className="flex min-h-[44px] items-center justify-center gap-2 whitespace-normal rounded-xl px-3 py-2 text-center text-xs font-semibold leading-tight text-[#4A374C] data-[state=active]:bg-[#6C5CFF] data-[state=active]:text-white data-[state=active]:shadow-sm md:px-4 md:py-2.5 md:text-sm"
            >
              <QrCode className="h-4 w-4 shrink-0" />
              <span>Kody QR na salę (Admin)</span>
            </TabsTrigger>
          )}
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
    </PageWrapper>
  );
}
