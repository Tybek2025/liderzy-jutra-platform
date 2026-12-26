import { Link } from "@remix-run/react";
import { Activity, BarChart3, QrCode, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { PageWrapper } from "~/components/PageWrapper";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import PlatformStatsPage from "~/modules/PlatformStats/PlatformStats.page";
import { LiveProjectorView } from "~/modules/TrasaSurvey/components/LiveProjectorView";
import { SurveyQrPanel } from "~/modules/TrasaSurvey/components/SurveyQrPanel";
import { setPageTitle } from "~/utils/setPageTitle";

import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.adminTrasaHub");

type AdminTrasaTab = "qr" | "projector" | "stats";

export default function AdminTrasaHubPage() {
  const [activeTab, setActiveTab] = useState<AdminTrasaTab>("qr");

  return (
    <PageWrapper
      breadcrumbs={[
        { title: "Panel Admina", href: "/admin/users" },
        { title: "Centrum Dowodzenia Trasą 2027", href: "/admin/trasa-hub" },
      ]}
      wrapperClassName="min-h-full bg-[#FAF6FA]"
      className="mx-auto max-w-7xl space-y-6 pb-12"
    >
      <section
        className="rounded-3xl p-6 text-white shadow-xl sm:p-8"
        style={{
          background: "linear-gradient(135deg, #2E1C2E 0%, #3A2046 52%, #3C22A9 100%)",
        }}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-2">
            <Badge className="border-0 bg-[#FFA6CC] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#2E1C2E] hover:bg-[#FFA6CC]">
              <ShieldCheck className="mr-1.5 size-3.5" />
              Panel Organizatora • Tylko dla Adminów
            </Badge>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Centrum Dowodzenia Trasą Liderów Jutra 2027
            </h1>
            <p className="text-sm leading-relaxed text-[#EADFF5]">
              Wszystkie narzędzia konferencyjne w jednym miejscu: kody QR na rzutnik dla 20 miast,
              wyniki na żywo 21 pytań zamkniętych, eksport CSV/JSON dla Uniwersytetu Civitas oraz
              statystyki zalogowanych użytkowników i odblokowanych odznak.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-[#FFA6CC] bg-[#2E1C2E] normal-case tracking-normal text-white hover:bg-[#3E2845]"
            >
              <Link to="/badanie">Podgląd widoku ucznia (/badanie)</Link>
            </Button>
          </div>
        </div>
      </section>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as AdminTrasaTab)}
        className="space-y-6"
      >
        <TabsList className="grid h-auto w-full grid-cols-1 gap-1.5 rounded-2xl border border-[#E8DCE8] bg-white p-1.5 shadow-sm sm:grid-cols-3">
          <TabsTrigger
            value="qr"
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#4A374C] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
          >
            <QrCode className="size-4 shrink-0" />
            <span>1. Kody QR na 20 miast</span>
          </TabsTrigger>
          <TabsTrigger
            value="projector"
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#4A374C] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
          >
            <BarChart3 className="size-4 shrink-0" />
            <span>2. Projektor Live &amp; Eksport Civitas</span>
          </TabsTrigger>
          <TabsTrigger
            value="stats"
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#4A374C] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
          >
            <Activity className="size-4 shrink-0" />
            <span>3. Statystyki Platformy Live</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="qr">
          <SurveyQrPanel initialCity="krakow" />
        </TabsContent>

        <TabsContent value="projector">
          <LiveProjectorView initialCity="all" />
        </TabsContent>

        <TabsContent value="stats">
          <PlatformStatsPage />
        </TabsContent>
      </Tabs>
    </PageWrapper>
  );
}
