import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  Minimize2,
  Quote,
  RefreshCw,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { cn } from "~/lib/utils";

import {
  EMPTY_SURVEY_SUMMARY,
  TOUR_CITIES,
  fetchSurveySummary,
  getCityLabel,
  getQuestionById,
  getSurveyExportUrl,
} from "../survey.data";

import type { SurveySummaryData } from "../survey.data";

interface LiveProjectorViewProps {
  initialCity: string;
  onSummaryLoaded?: (total: number) => void;
}

interface DimensionBar {
  label: string;
  count: number;
  percent: number;
}

function buildOptionBars(
  summary: SurveySummaryData,
  questionId: string,
  maxItems = 5,
): DimensionBar[] {
  const question = getQuestionById(questionId);
  const rawCounts = summary.optionCounts[questionId] ?? {};
  const entries = Object.entries(rawCounts).sort((a, b) => b[1] - a[1]).slice(0, maxItems);
  const denom = Math.max(1, summary.totalResponses);
  return entries.map(([value, count]) => {
    const label = question?.options?.find((opt) => opt.value === value)?.label ?? value;
    return {
      label: label.replace(/\.$/, ""),
      count,
      percent: Math.round((count / denom) * 100),
    };
  });
}

function BarListCard({
  heading,
  subtitle,
  bars,
  isDark,
}: {
  heading: string;
  subtitle: string;
  bars: DimensionBar[];
  isDark: boolean;
}) {
  return (
    <Card
      className={cn(
        "border shadow-sm",
        isDark
          ? "border-[#6C5CFF]/35 bg-[#241628] text-white"
          : "border-[#E8DCE8] bg-white text-[#2E1C2E]",
      )}
    >
      <CardHeader className="pb-2">
        <CardTitle className={cn("text-base font-bold", isDark ? "text-white" : "text-[#2E1C2E]")}>
          {heading}
        </CardTitle>
        <CardDescription className={cn("text-xs", isDark ? "text-[#E6D9EA]" : "text-[#5E4A5E]")}>
          {subtitle}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {bars.length === 0 ? (
          <p className={cn("text-xs", isDark ? "text-[#CBB8D0]" : "text-[#8A748E]")}>
            Brak odpowiedzi — wypełnij pierwszą ankietę z kodu QR!
          </p>
        ) : (
          bars.map((bar) => (
            <div key={bar.label} className="space-y-1">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-medium leading-snug">{bar.label}</span>
                <span
                  className={cn(
                    "shrink-0 font-bold",
                    isDark ? "text-[#FFA6CC]" : "text-[#6C5CFF]",
                  )}
                >
                  {bar.percent}% ({bar.count})
                </span>
              </div>
              <div
                className={cn(
                  "h-2.5 w-full overflow-hidden rounded-full",
                  isDark ? "bg-[#3A2840]" : "bg-[#EFE4F0]",
                )}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(bar.count > 0 ? 4 : 0, bar.percent))}%`,
                    background: isDark
                      ? "linear-gradient(90deg, #6C5CFF 0%, #FFA6CC 100%)"
                      : "#6C5CFF",
                  }}
                />
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function LiveProjectorView({ initialCity, onSummaryLoaded }: LiveProjectorViewProps) {
  const { t } = useTranslation();
  const [selectedCity, setSelectedCity] = useState(
    initialCity && TOUR_CITIES.some((c) => c.slug === initialCity) ? initialCity : "all",
  );
  const [summary, setSummary] = useState<SurveySummaryData>(EMPTY_SURVEY_SUMMARY);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [isProjectorMode, setIsProjectorMode] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);

  const loadSummary = useCallback(async () => {
    setIsRefreshing(true);
    const data = await fetchSurveySummary(selectedCity);
    setIsRefreshing(false);
    if (!data) {
      setIsOffline(true);
      return;
    }
    setIsOffline(false);
    setSummary(data);
    if (selectedCity === "all" && onSummaryLoaded) {
      onSummaryLoaded(data.totalResponses);
    }
  }, [selectedCity, onSummaryLoaded]);

  useEffect(() => {
    void loadSummary();
    const timer = window.setInterval(() => {
      void loadSummary();
    }, 8000);
    return () => window.clearInterval(timer);
  }, [loadSummary]);

  useEffect(() => {
    if (!isProjectorMode) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsProjectorMode(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isProjectorMode]);

  const quotes = useMemo(() => {
    const items: { text: string; label: string; city: string }[] = [];
    for (const entry of summary.recentOpenAnswers) {
      if (entry.q15b) {
        items.push({
          text: `„Najbardziej chciałbym/chciałabym, żeby dorośli zrozumieli, że ${entry.q15b}”`,
          label: "Dokończ zdanie (P15)",
          city: getCityLabel(entry.city),
        });
      }
      if (entry.q10) {
        items.push({
          text: `„${entry.q10}”`,
          label: "Co zmienić w Polsce (P10)",
          city: getCityLabel(entry.city),
        });
      }
      if (entry.q13) {
        items.push({
          text: `„${entry.q13}”`,
          label: "Mój projekt na rok (P13)",
          city: getCityLabel(entry.city),
        });
      }
      if (entry.q15c) {
        items.push({
          text: `„Gdybym nie bał/bała się porażki, to ${entry.q15c}”`,
          label: "Odwaga (P15)",
          city: getCityLabel(entry.city),
        });
      }
    }
    return items;
  }, [summary.recentOpenAnswers]);

  const activeQuote = quotes.length > 0 ? quotes[quoteIndex % quotes.length] : null;

  const q16Bars = useMemo(() => buildOptionBars(summary, "q16", 5), [summary]);
  const q19Bars = useMemo(() => buildOptionBars(summary, "q19", 5), [summary]);
  const q21Bars = useMemo(() => buildOptionBars(summary, "q21", 5), [summary]);
  const q23Bars = useMemo(() => buildOptionBars(summary, "q23", 5), [summary]);
  const q22Bars = useMemo(() => buildOptionBars(summary, "q22", 3), [summary]);

  const q25Items = useMemo(() => {
    const q25 = getQuestionById("q25");
    return (q25?.likertItems ?? []).map((item) => ({
      key: item.key,
      label: item.label,
      avg: summary.likertAverages[item.key]?.avg ?? 0,
      count: summary.likertAverages[item.key]?.count ?? 0,
    }));
  }, [summary]);

  const content = (
    <div
      className={cn(
        "space-y-6",
        isProjectorMode && "fixed inset-0 z-50 overflow-y-auto p-6 md:p-10",
      )}
      style={
        isProjectorMode
          ? { background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)" }
          : undefined
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold",
              isOffline
                ? "border-amber-300 bg-amber-50 text-amber-800"
                : "border-emerald-300 bg-emerald-50 text-emerald-800",
            )}
          >
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                isOffline ? "bg-amber-500" : "animate-pulse bg-emerald-500",
              )}
            />
            {isOffline ? "Oczekiwanie na API" : "LIVE · auto-odświeżanie 8 s"}
          </span>

          <label htmlFor="projector-city-filter" className="sr-only">
            {getCityLabel(selectedCity)}
          </label>
          <select
            id="projector-city-filter"
            value={selectedCity}
            onChange={(event) => setSelectedCity(event.target.value)}
            className="rounded-xl border border-[#DFD1E4] bg-white px-3 py-1.5 text-xs font-semibold text-[#2E1C2E]"
          >
            <option value="all">Wszystkie miasta Trasy</option>
            {TOUR_CITIES.map((city) => (
              <option key={city.slug} value={city.slug}>
                {city.name}
              </option>
            ))}
          </select>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void loadSummary()}
            className="h-8 rounded-xl border-[#DFD1E4] bg-white px-3 text-xs font-semibold normal-case tracking-normal text-[#2E1C2E]"
          >
            <RefreshCw className={cn("mr-1.5 h-3.5 w-3.5", isRefreshing && "animate-spin")} />
            Odśwież
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={getSurveyExportUrl("csv", selectedCity)}
            className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#DFD1E4] bg-white px-3 text-xs font-semibold text-[#2E1C2E] transition hover:border-[#6C5CFF]"
          >
            <Download className="h-3.5 w-3.5 text-[#6C5CFF]" />
            CSV (Excel/SPSS)
          </a>
          <a
            href={getSurveyExportUrl("json", selectedCity)}
            className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#DFD1E4] bg-white px-3 text-xs font-semibold text-[#2E1C2E] transition hover:border-[#6C5CFF]"
          >
            <Download className="h-3.5 w-3.5 text-[#6C5CFF]" />
            JSON
          </a>
          <Button
            type="button"
            size="sm"
            onClick={() => setIsProjectorMode((prev) => !prev)}
            className="h-8 rounded-xl bg-[#6C5CFF] px-3 text-xs font-semibold normal-case tracking-normal text-white hover:bg-[#5848E8]"
          >
            {isProjectorMode ? (
              <Minimize2 className="mr-1.5 h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="mr-1.5 h-3.5 w-3.5" />
            )}
            {isProjectorMode ? "Zamknij projektor" : "Tryb projektora"}
          </Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div
          className={cn(
            "rounded-2xl border p-4",
            isProjectorMode
              ? "border-[#FFA6CC]/40 bg-[#241628] text-white"
              : "border-[#E8DCE8] bg-white text-[#2E1C2E] shadow-sm",
          )}
        >
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFA6CC]">
            <Users className="h-4 w-4 text-[#6C5CFF]" />
            Odpowiedzi ({getCityLabel(selectedCity)})
          </p>
          <p className="mt-1 text-3xl font-bold">{summary.totalResponses}</p>
        </div>
        <div
          className={cn(
            "rounded-2xl border p-4",
            isProjectorMode
              ? "border-[#FFA6CC]/40 bg-[#241628] text-white"
              : "border-[#E8DCE8] bg-white text-[#2E1C2E] shadow-sm",
          )}
        >
          <p className="text-xs font-semibold text-[#6C5CFF]">Dziś zebrane</p>
          <p className="mt-1 text-3xl font-bold">{summary.todayResponses}</p>
        </div>
        <div
          className={cn(
            "rounded-2xl border p-4",
            isProjectorMode
              ? "border-[#FFA6CC]/40 bg-[#241628] text-white"
              : "border-[#E8DCE8] bg-white text-[#2E1C2E] shadow-sm",
          )}
        >
          <p className="text-xs font-semibold text-[#6C5CFF]">Aktywne miasta</p>
          <p className="mt-1 text-3xl font-bold">{summary.byCity.length}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarListCard
          heading="1. Nowe autorytety (P16)"
          subtitle="Kogo młodzi najbardziej cenią i uznają za autorytet?"
          bars={q16Bars}
          isDark={isProjectorMode}
        />
        <BarListCard
          heading="2. Nowe przywództwo (P19)"
          subtitle="Jaki model kierowania zespołem odpowiada najbardziej?"
          bars={q19Bars}
          isDark={isProjectorMode}
        />
        <BarListCard
          heading="3. Nowa definicja sukcesu (P21)"
          subtitle="Co dla młodych oznacza sukces życiowy?"
          bars={q21Bars}
          isDark={isProjectorMode}
        />
        <BarListCard
          heading="4. Indywidualizm vs. wspólnotowość (P23)"
          subtitle="Jak młodzi najchętniej realizują projekty?"
          bars={q23Bars}
          isDark={isProjectorMode}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <Card
          className={cn(
            "border shadow-sm lg:col-span-7",
            isProjectorMode
              ? "border-[#6C5CFF]/35 bg-[#241628] text-white"
              : "border-[#E8DCE8] bg-white text-[#2E1C2E]",
          )}
        >
          <CardHeader className="pb-2">
            <CardTitle
              className={cn("text-base font-bold", isProjectorMode ? "text-white" : "text-[#2E1C2E]")}
            >
              5. Szkoła a kompetencje przyszłości (P25 · skala 1–5)
            </CardTitle>
            <CardDescription
              className={cn("text-xs", isProjectorMode ? "text-[#E6D9EA]" : "text-[#5E4A5E]")}
            >
              Średnia ocena, na ile szkoła pomaga rozwijać kluczowe umiejętności.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {q25Items.map((item) => (
              <div key={item.key} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium">{item.label}</span>
                  <span
                    className={cn(
                      "shrink-0 font-bold",
                      isProjectorMode ? "text-[#FFA6CC]" : "text-[#6C5CFF]",
                    )}
                  >
                    {item.count > 0 ? `${item.avg.toFixed(2)} / 5` : "—"}
                  </span>
                </div>
                <div
                  className={cn(
                    "h-2 w-full overflow-hidden rounded-full",
                    isProjectorMode ? "bg-[#3A2840]" : "bg-[#EFE4F0]",
                  )}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (item.avg / 5) * 100)}%`,
                      background: "linear-gradient(90deg, #6C5CFF 0%, #FFA6CC 100%)",
                    }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-5">
          <BarListCard
            heading="Wybór ścieżki zawodowej (P22)"
            subtitle="Pieniądze vs. równowaga vs. wpływ społeczny."
            bars={q22Bars}
            isDark={isProjectorMode}
          />

          <Card
            className={cn(
              "border shadow-sm",
              isProjectorMode
                ? "border-[#FFA6CC]/50 bg-[#241628] text-white"
                : "border-[#FFA6CC]/60 bg-gradient-to-br from-[#FFF4F9] to-white text-[#2E1C2E]",
            )}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <Badge className="border-[#FFA6CC] bg-[#FFA6CC]/30 text-[#2E1C2E]">
                  <Quote className="mr-1 h-3 w-3" />
                  Manifest Młodego Pokolenia
                </Badge>
                {quotes.length > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setQuoteIndex((idx) => (idx - 1 + quotes.length) % quotes.length)
                      }
                      aria-label={t("trasaSurvey.prevQuote", { defaultValue: "Poprzedni cytat" })}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DFD1E4] bg-white text-[#2E1C2E]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuoteIndex((idx) => (idx + 1) % quotes.length)}
                      aria-label={t("trasaSurvey.nextQuote", { defaultValue: "Następny cytat" })}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DFD1E4] bg-white text-[#2E1C2E]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {activeQuote ? (
                <div className="space-y-2">
                  <p className="text-sm font-semibold italic leading-relaxed">{activeQuote.text}</p>
                  <p
                    className={cn(
                      "text-xs",
                      isProjectorMode ? "text-[#FFA6CC]" : "text-[#6C5CFF]",
                    )}
                  >
                    {activeQuote.label} · {activeQuote.city}
                  </p>
                </div>
              ) : (
                <p className={cn("text-xs", isProjectorMode ? "text-[#CBB8D0]" : "text-[#6B576F]")}>
                  Gdy uczestnicy wypełnią pytania otwarte (P10, P13, P15), tutaj pojawią się na
                  żywo anonimowe cytaty z sali!
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  return content;
}
