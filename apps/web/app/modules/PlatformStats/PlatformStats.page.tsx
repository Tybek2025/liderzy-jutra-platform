import { Link } from "@remix-run/react";
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  ClipboardList,
  GraduationCap,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { PageWrapper } from "~/components/PageWrapper";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { cn } from "~/lib/utils";
import { setPageTitle } from "~/utils/setPageTitle";

import { TRASA_CITIES } from "../Trasa/trasa.data";

import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.platformStats");

export interface PlatformPulseData {
  onlineNow: number;
  activeToday: number;
  activeLast7Days: number;
  activeLast30Days: number;
  totalUsers: number;
  newUsersLast7Days: number;
  publishedCourses: number;
  totalEnrollments: number;
  completedCourses: number;
  issuedCertificates: number;
  surveyResponsesTotal: number;
  surveyResponsesToday: number;
  surveyCitiesCount: number;
  updatedAt: string;
}

export interface SurveyCityCount {
  city: string;
  count: number;
}

export interface TrasaSummaryLite {
  totalResponses: number;
  todayResponses: number;
  selectedCity: string;
  byCity: SurveyCityCount[];
}

const CITY_NAME_BY_SLUG: Record<string, string> = TRASA_CITIES.reduce<Record<string, string>>(
  (acc, item) => {
    acc[item.slug] = item.city;
    return acc;
  },
  {
    online: "Online / Cała Polska",
    "cala-polska": "Cała Polska",
  },
);

const FUNNEL_COLORS = ["#2E1C2E", "#6C5CFF", "#3C22A9", "#FFA6CC"];
const CITY_BAR_COLORS = ["#6C5CFF", "#3C22A9", "#8B5CF6", "#E86FA3", "#2E1C2E"];

function formatCityLabel(slug: string): string {
  return CITY_NAME_BY_SLUG[slug] ?? slug;
}

function formatNumberPl(value: number): string {
  return new Intl.NumberFormat("pl-PL").format(value);
}

function formatTimePl(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function PlatformStatsPage() {
  const [pulse, setPulse] = useState<PlatformPulseData | null>(null);
  const [summary, setSummary] = useState<TrasaSummaryLite | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  const fetchLiveStats = useCallback(async (isManual: boolean) => {
    if (isManual) setRefreshing(true);

    try {
      const [pulseRes, summaryRes] = await Promise.all([
        fetch("/api/trasa-survey/platform-pulse", { headers: { Accept: "application/json" } }),
        fetch("/api/trasa-survey/summary?city=all", { headers: { Accept: "application/json" } }),
      ]);

      if (!pulseRes.ok) {
        throw new Error(`HTTP ${pulseRes.status}`);
      }

      const pulseJson = (await pulseRes.json()) as { data?: PlatformPulseData };
      if (pulseJson.data) {
        setPulse(pulseJson.data);
      }

      if (summaryRes.ok) {
        const summaryJson = (await summaryRes.json()) as { data?: TrasaSummaryLite };
        if (summaryJson.data) {
          setSummary(summaryJson.data);
        }
      }

      setErrorMessage(null);
    } catch {
      setErrorMessage(
        "Nie udało się chwilowo pobrać danych na żywo z API. Kolejna próba nastąpi automatycznie za 15 sekund.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setMounted(true);
    void fetchLiveStats(false);
    const interval = window.setInterval(() => {
      void fetchLiveStats(false);
    }, 15_000);
    return () => window.clearInterval(interval);
  }, [fetchLiveStats]);

  const funnelData = useMemo(() => {
    if (!pulse) return [];
    return [
      { stage: "Użytkownicy", value: pulse.totalUsers },
      { stage: "Zapisy na kursy", value: pulse.totalEnrollments },
      { stage: "Ukończone kursy", value: pulse.completedCourses },
      { stage: "Certyfikaty", value: pulse.issuedCertificates },
    ];
  }, [pulse]);

  const topCitiesData = useMemo(() => {
    if (!summary || !summary.byCity) return [];
    return summary.byCity.slice(0, 8).map((item) => ({
      name: formatCityLabel(item.city),
      count: item.count,
    }));
  }, [summary]);

  const breadcrumbs = [
    { title: "Liderzy Jutra", href: "/dashboard" },
    { title: "Statystyki na żywo", href: "/statystyki" },
  ];

  return (
    <PageWrapper
      breadcrumbs={breadcrumbs}
      wrapperClassName="min-h-full bg-[#FAF6FA]"
      className="mx-auto max-w-7xl space-y-6 pb-12"
    >
      {/* Hero banner */}
      <section
        className="relative overflow-hidden rounded-2xl p-6 text-white shadow-lg sm:p-8"
        style={{
          background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-[#FFA6CC]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/3 size-72 rounded-full bg-[#6C5CFF]/25 blur-3xl"
        />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-200">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                </span>
                LIVE • Odświeżanie co 15 s
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFA6CC]/15 px-3 py-1 text-xs font-semibold text-[#FFA6CC]">
                <ShieldCheck className="size-3.5" />
                100% anonimowe agregaty (RODO)
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Centrum Statystyk <span className="text-[#FFA6CC]">Na Żywo</span>
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              Realny puls Platformy Liderzy Jutra i postęp ogólnopolskiego badania „Młodzi – Głos,
              Odwaga, Przyszłość” z 20 miast Trasy 2027.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 lg:items-end">
            <Button
              type="button"
              size="sm"
              variant="outline-inverse"
              onClick={() => void fetchLiveStats(true)}
              disabled={refreshing}
              className="gap-2 border-white/40 bg-white/10 normal-case tracking-normal text-white hover:bg-white/20"
            >
              <RefreshCw className={cn("size-4", refreshing && "animate-spin")} />
              Odśwież teraz
            </Button>
            <p className="text-xs text-white/75">
              Ostatnia aktualizacja: <strong>{pulse ? formatTimePl(pulse.updatedAt) : "—"}</strong>
            </p>
          </div>
        </div>
      </section>

      {errorMessage && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {errorMessage}
        </div>
      )}

      {/* KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Online Now */}
        <Card className="border-emerald-200 bg-white shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Online / aktywni (15 min)
              </CardDescription>
              <Activity className="size-4 text-emerald-600" />
            </div>
            <CardTitle className="text-3xl font-bold tabular-nums text-[#2E1C2E]">
              {loading && !pulse ? "…" : formatNumberPl(pulse?.onlineNow ?? 0)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-[#5D4A62]">
            Dziś (24h): <strong>{formatNumberPl(pulse?.activeToday ?? 0)}</strong> · 7 dni:{" "}
            <strong>{formatNumberPl(pulse?.activeLast7Days ?? 0)}</strong>
          </CardContent>
        </Card>

        {/* Total Users */}
        <Card className="border-[#E9DDF0] bg-white shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold uppercase tracking-wide text-[#6C5CFF]">
                Użytkownicy platformy
              </CardDescription>
              <Users className="size-4 text-[#6C5CFF]" />
            </div>
            <CardTitle className="text-3xl font-bold tabular-nums text-[#2E1C2E]">
              {loading && !pulse ? "…" : formatNumberPl(pulse?.totalUsers ?? 0)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-[#5D4A62]">
            Nowi w ostatnich 7 dniach:{" "}
            <strong className="text-emerald-700">
              +{formatNumberPl(pulse?.newUsersLast7Days ?? 0)}
            </strong>{" "}
            · 30 dni aktywnych: <strong>{formatNumberPl(pulse?.activeLast30Days ?? 0)}</strong>
          </CardContent>
        </Card>

        {/* Courses & Certificates */}
        <Card className="border-[#E9DDF0] bg-white shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold uppercase tracking-wide text-[#3C22A9]">
                Kursy i ukończenia
              </CardDescription>
              <GraduationCap className="size-4 text-[#3C22A9]" />
            </div>
            <CardTitle className="text-3xl font-bold tabular-nums text-[#2E1C2E]">
              {loading && !pulse ? "…" : formatNumberPl(pulse?.totalEnrollments ?? 0)}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5D4A62]">
            <span>
              Ukończone: <strong>{formatNumberPl(pulse?.completedCourses ?? 0)}</strong>
            </span>
            <span>
              Certyfikaty: <strong>{formatNumberPl(pulse?.issuedCertificates ?? 0)}</strong>
            </span>
            <span>
              Opublikowane: <strong>{formatNumberPl(pulse?.publishedCourses ?? 0)}</strong>
            </span>
          </CardContent>
        </Card>

        {/* Trasa Survey */}
        <Card className="border-[#FFA6CC]/60 bg-white shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold uppercase tracking-wide text-[#B44276]">
                Ankiety z Trasy 2027
              </CardDescription>
              <ClipboardList className="size-4 text-[#E86FA3]" />
            </div>
            <CardTitle className="text-3xl font-bold tabular-nums text-[#2E1C2E]">
              {loading && !pulse ? "…" : formatNumberPl(pulse?.surveyResponsesTotal ?? 0)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-[#5D4A62]">
            Dziś: <strong>+{formatNumberPl(pulse?.surveyResponsesToday ?? 0)}</strong> · Aktywne
            miasta: <strong>{formatNumberPl(pulse?.surveyCitiesCount ?? 0)}</strong>
          </CardContent>
        </Card>
      </section>

      {/* Recharts Visualizations */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Platform Engagement Funnel */}
        <Card className="border-[#E9DDF0] bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-bold text-[#2E1C2E]">
              <BookOpen className="size-5 text-[#6C5CFF]" />
              Lejek zaangażowania platformy
            </CardTitle>
            <CardDescription className="text-xs text-[#5D4A62]">
              Zestawienie użytkowników, zapisów na kursy, ukończeń oraz wydanych certyfikatów.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              {mounted && funnelData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={funnelData} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFE7F3" />
                    <XAxis
                      dataKey="stage"
                      tick={{ fontSize: 11, fill: "#5D4A62" }}
                      axisLine={{ stroke: "#E9DDF0" }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: "#5D4A62" }}
                      axisLine={{ stroke: "#E9DDF0" }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#2E1C2E",
                        border: "none",
                        borderRadius: "10px",
                        color: "#FFFFFF",
                        fontSize: "12px",
                      }}
                      cursor={{ fill: "rgba(108,92,255,0.08)" }}
                    />
                    <Bar dataKey="value" name="Liczba" radius={[8, 8, 0, 0]}>
                      {funnelData.map((entry, idx) => (
                        <Cell
                          key={entry.stage}
                          fill={FUNNEL_COLORS[idx % FUNNEL_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center rounded-xl bg-[#FAF6FA] text-sm text-[#5D4A62]">
                  Ładowanie wykresu zaangażowania…
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Live Trasa Survey Responses by City */}
        <Card className="border-[#E9DDF0] bg-white">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg font-bold text-[#2E1C2E]">
                  <MapPin className="size-5 text-[#E86FA3]" />
                  Odpowiedzi z badania wg miast
                </CardTitle>
                <CardDescription className="text-xs text-[#5D4A62]">
                  Najaktywniejsze miasta Trasy Liderów Jutra 2027 na żywo.
                </CardDescription>
              </div>
              <Badge className="border-0 bg-[#FFA6CC]/25 text-[11px] font-bold text-[#2E1C2E]">
                {formatNumberPl(summary?.totalResponses ?? pulse?.surveyResponsesTotal ?? 0)} głosów
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              {mounted && topCitiesData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topCitiesData}
                    layout="vertical"
                    margin={{ top: 6, right: 20, left: 20, bottom: 6 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFE7F3" />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: "#5D4A62" }}
                      axisLine={{ stroke: "#E9DDF0" }}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={96}
                      tick={{ fontSize: 11, fill: "#2E1C2E" }}
                      axisLine={{ stroke: "#E9DDF0" }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#2E1C2E",
                        border: "none",
                        borderRadius: "10px",
                        color: "#FFFFFF",
                        fontSize: "12px",
                      }}
                      cursor={{ fill: "rgba(255,166,204,0.12)" }}
                    />
                    <Bar dataKey="count" name="Odpowiedzi" radius={[0, 8, 8, 0]}>
                      {topCitiesData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={CITY_BAR_COLORS[idx % CITY_BAR_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#D8C7E2] bg-[#FAF6FA] p-6 text-center">
                  <Sparkles className="size-7 text-[#6C5CFF]" />
                  <p className="max-w-sm text-sm font-medium text-[#2E1C2E]">
                    Brak jeszcze odpowiedzi z badania — bądź pierwszym miastem na wykresie!
                  </p>
                  <Link
                    to="/badanie"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#6C5CFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5A49F5]"
                  >
                    Otwórz ankietę i kody QR
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Quick Action Links */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Centrum Trasy (Admin)", href: "/admin/trasa-hub", desc: "Kody QR i projektor", icon: "map" },
          { label: "Badanie & Projektor", href: "/badanie", desc: "Wyniki Civitas live", icon: "survey" },
          { label: "Kursy", href: "/courses", desc: "Katalog szkoleń", icon: "book" },
          { label: "Paszport Lidera", href: "/portfolio", desc: "Odznaki i certyfikat", icon: "award" },
          { label: "Panel użytkowników", href: "/admin/users", desc: "Zarządzanie (Admin)", icon: "users" },
        ].map((item) => (
          <Link
            key={item.href}
            to={item.href}
            className="group flex items-center justify-between rounded-xl border border-[#E9DDF0] bg-white p-4 transition-all hover:border-[#6C5CFF] hover:shadow-sm"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#2E1C2E] group-hover:text-[#6C5CFF]">
                {item.label}
              </p>
              <p className="truncate text-xs text-[#5D4A62]">{item.desc}</p>
            </div>
            {item.icon === "award" ? (
              <Award className="size-4 shrink-0 text-[#6C5CFF]" />
            ) : (
              <ArrowRight className="size-4 shrink-0 text-[#6C5CFF] transition-transform group-hover:translate-x-0.5" />
            )}
          </Link>
        ))}
      </section>
    </PageWrapper>
  );
}

export { PlatformStatsPage };
