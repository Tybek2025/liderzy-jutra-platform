import { Link } from "@remix-run/react";
import {
  Activity,
  BarChart3,
  Download,
  MessageSquare,
  QrCode,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { ApiClient } from "~/api/api-client";
import { PageWrapper } from "~/components/PageWrapper";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import PlatformStatsPage from "~/modules/PlatformStats/PlatformStats.page";
import { AdminModerationTab } from "~/modules/Social/components/AdminModerationTab";
import { LiveProjectorView } from "~/modules/TrasaSurvey/components/LiveProjectorView";
import { SurveyQrPanel } from "~/modules/TrasaSurvey/components/SurveyQrPanel";
import { setPageTitle } from "~/utils/setPageTitle";

import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.adminTrasaHub");

type AdminTrasaTab = "qr" | "projector" | "stats" | "questions" | "moderation";

type AdminCourseQuestion = {
  id: string;
  courseId: string;
  courseTitle: string;
  lessonTitle: string | null;
  question: string;
  status: string;
  createdAt: string;
  authorName: string;
};

const formatDateTimePl = (iso: string) => {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function AdminCourseQuestionsPanel() {
  const [questions, setQuestions] = useState<AdminCourseQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [courseFilter, setCourseFilter] = useState("__all__");

  const exportCsvUrl = useMemo(() => {
    const base = (ApiClient.instance.defaults.baseURL ?? "").replace(/\/$/, "");
    return `${base}/api/course-companion/admin/questions/export`;
  }, []);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiClient.instance.get<{ data?: { questions?: AdminCourseQuestion[] } }>(
        "/api/course-companion/admin/questions",
      );
      setQuestions(res.data?.data?.questions ?? []);
      setErrorMessage(null);
    } catch {
      setErrorMessage("Nie udało się pobrać listy pytań od uczniów. Spróbuj odświeżyć.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQuestions();
  }, [loadQuestions]);

  const courseOptions = useMemo(() => {
    const titles = new Set(questions.map((item) => item.courseTitle).filter(Boolean));
    return Array.from(titles).sort((a, b) => a.localeCompare(b, "pl"));
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    if (courseFilter === "__all__") return questions;
    return questions.filter((item) => item.courseTitle === courseFilter);
  }, [courseFilter, questions]);

  const renderQuestionsList = () => {
    if (loading && questions.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-[#E2D6E8] p-10 text-center text-sm text-[#6B5A73]">
          Ładowanie pytań od uczniów...
        </div>
      );
    }

    if (filteredQuestions.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-[#E2D6E8] bg-[#FAF6FA] p-10 text-center text-sm text-[#6B5A73]">
          Brak pytań spełniających wybrane kryteria.
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {filteredQuestions.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl border border-[#ECE2F0] bg-[#FCFAFD] p-4 transition hover:border-[#C9B9EE]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#3C22A9]/10 px-2.5 py-0.5 font-semibold text-[#3C22A9]">
                  {item.courseTitle}
                </span>
                {item.lessonTitle && (
                  <span className="rounded-full bg-[#F2ECF5] px-2.5 py-0.5 font-medium text-[#4A374C]">
                    {item.lessonTitle}
                  </span>
                )}
                <span className="font-medium text-[#6B5A73]">Autor: {item.authorName}</span>
              </div>
              <span className="text-[#7D6C85]">{formatDateTimePl(item.createdAt)}</span>
            </div>
            <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-[#2E1C2E]">
              {item.question}
            </p>
          </article>
        ))}
      </div>
    );
  };

  return (
    <section className="space-y-4 rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#2E1C2E]">
            Pytania od uczniów do twórców kursów
          </h2>
          <p className="text-sm text-[#6B5A73]">
            Łącznie {questions.length} pytań — gotowe do eksportu CSV dla twórców i mentorów
            Discorda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadQuestions()}
            disabled={loading}
            className="gap-1.5 rounded-xl"
          >
            <RefreshCw className={loading ? "size-4 animate-spin" : "size-4"} />
            Odśwież
          </Button>
          <Button
            asChild
            size="sm"
            className="gap-1.5 rounded-xl bg-[#3C22A9] text-white hover:bg-[#311b8d]"
          >
            <a href={exportCsvUrl} target="_blank" rel="noopener noreferrer">
              <Download className="size-4" />
              Pobierz CSV dla twórców
            </a>
          </Button>
        </div>
      </div>

      {courseOptions.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCourseFilter("__all__")}
            className={
              courseFilter === "__all__"
                ? "rounded-full bg-[#2E1C2E] px-3 py-1 text-xs font-semibold text-white"
                : "rounded-full border border-[#E2D6E8] bg-[#FAF6FA] px-3 py-1 text-xs font-medium text-[#4A374C] hover:border-[#3C22A9]"
            }
          >
            Wszystkie kursy ({questions.length})
          </button>
          {courseOptions.map((title) => (
            <button
              key={title}
              type="button"
              onClick={() => setCourseFilter(title)}
              className={
                courseFilter === title
                  ? "rounded-full bg-[#2E1C2E] px-3 py-1 text-xs font-semibold text-white"
                  : "rounded-full border border-[#E2D6E8] bg-[#FAF6FA] px-3 py-1 text-xs font-medium text-[#4A374C] hover:border-[#3C22A9]"
              }
            >
              {title}
            </button>
          ))}
        </div>
      )}

      {errorMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {errorMessage}
        </div>
      )}

      {renderQuestionsList()}
    </section>
  );
}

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
        <TabsList className="grid h-auto w-full grid-cols-1 gap-1.5 rounded-2xl border border-[#E8DCE8] bg-white p-1.5 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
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
          <TabsTrigger
            value="questions"
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#4A374C] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
          >
            <MessageSquare className="size-4 shrink-0" />
            <span>4. Pytania do kursów</span>
          </TabsTrigger>
          <TabsTrigger
            value="moderation"
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#4A374C] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
          >
            <ShieldAlert className="size-4 shrink-0" />
            <span>5. Moderacja i kursy uczniów</span>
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

        <TabsContent value="questions">
          <AdminCourseQuestionsPanel />
        </TabsContent>

        <TabsContent value="moderation">
          <AdminModerationTab />
        </TabsContent>
      </Tabs>
    </PageWrapper>
  );
}
