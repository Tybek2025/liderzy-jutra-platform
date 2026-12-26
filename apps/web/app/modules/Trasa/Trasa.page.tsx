import { Link } from "@remix-run/react";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  MapPin,
  QrCode,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { PageWrapper } from "~/components/PageWrapper";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { cn } from "~/lib/utils";
import { setPageTitle } from "~/utils/setPageTitle";

import { TrasaQrModal } from "./components/TrasaQrModal";
import {
  getCountdownToTrasa,
  TRASA_CITIES,
  TRASA_HOURS,
  TRASA_MAIN_SITE_URL,
  TRASA_PILLARS,
  TRASA_SCHOOL_REGISTER_URL,
  TRASA_WEEK_LABELS,
} from "./trasa.data";

import type { MetaFunction } from "@remix-run/react";
import type { CountdownParts, TrasaCity, TrasaWeek } from "./trasa.data";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.trasa");

const WEEK_OPTIONS: TrasaWeek[] = [1, 2, 3, 4];

const INITIAL_COUNTDOWN: CountdownParts = {
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
  started: false,
};

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export default function TrasaPage() {
  const [countdown, setCountdown] = useState<CountdownParts>(INITIAL_COUNTDOWN);
  const [weekFilter, setWeekFilter] = useState<TrasaWeek | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<TrasaCity | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setCountdown(getCountdownToTrasa(Date.now()));
    const interval = window.setInterval(() => {
      setCountdown(getCountdownToTrasa(Date.now()));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const filteredCities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TRASA_CITIES.filter((city) => {
      if (weekFilter !== "all" && city.week !== weekFilter) return false;
      if (!q) return true;
      return `${city.city} ${city.voivodeship} ${city.venue} ${city.dateLabel}`
        .toLowerCase()
        .includes(q);
    });
  }, [weekFilter, searchQuery]);

  const breadcrumbs = [
    { title: "Liderzy Jutra", href: "/dashboard" },
    { title: "Trasa Liderów Jutra 2027", href: "/trasa" },
  ];

  const handleOpenQr = (city: TrasaCity) => {
    setSelectedCity(city);
    setQrOpen(true);
  };

  return (
    <PageWrapper
      breadcrumbs={breadcrumbs}
      wrapperClassName="min-h-full bg-[#FAF6FA]"
      className="mx-auto max-w-7xl space-y-6 pb-12"
    >
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#6C5CFF]/30 bg-[#2E1C2E] px-4 py-3 text-sm text-white shadow-md"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0 text-[#FFA6CC]" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-semibold text-[#FFA6CC] hover:underline"
          >
            Zamknij
          </button>
        </div>
      )}

      {/* Hero with live countdown */}
      <section
        className="relative overflow-hidden rounded-2xl p-6 text-white shadow-lg sm:p-8 lg:p-10"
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
          className="pointer-events-none absolute -bottom-20 left-1/4 size-72 rounded-full bg-[#6C5CFF]/25 blur-3xl"
        />

        <div className="relative z-10 grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FFA6CC]/40 bg-[#FFA6CC]/15 px-3.5 py-1 text-xs font-semibold text-[#FFA6CC]">
              <Sparkles className="size-3.5" />
              Ogólnopolska Trasa • 18.01 – 12.02.2027 • 16 województw
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Trasa <span className="text-[#FFA6CC]">Liderów Jutra 2027</span>
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              20 miast, 6000+ uczniów i warsztaty z kompetencji przyszłości w godzinach{" "}
              <strong>{TRASA_HOURS}</strong>. Generuj kody QR dla sali, zbieraj głosy do badania
              naukowego z Uniwersytetem Civitas i śledź frekwencję na żywo.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/badanie"
                className="inline-flex items-center gap-2 rounded-xl bg-[#6C5CFF] px-5 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#5A49F5]"
              >
                <QrCode className="size-4" />
                Weź udział w badaniu z QR
              </Link>
              <a
                href={TRASA_SCHOOL_REGISTER_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                Zgłoś szkołę
                <ExternalLink className="size-4" />
              </a>
              <a
                href={TRASA_MAIN_SITE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-[#FFA6CC] hover:underline"
              >
                Strona Trasy
                <ExternalLink className="size-3.5" />
              </a>
            </div>
          </div>

          {/* Live countdown box */}
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FFA6CC]">
              {countdown.started ? "Trasa Liderów Jutra trwa!" : "Odliczanie do startu (Kraków, 18.01)"}
            </p>
            <div className="mt-3 grid grid-cols-4 gap-2 text-center">
              {[
                { label: "Dni", value: String(countdown.days) },
                { label: "Godz.", value: pad2(countdown.hours) },
                { label: "Min.", value: pad2(countdown.minutes) },
                { label: "Sek.", value: pad2(countdown.seconds) },
              ].map((unit) => (
                <div key={unit.label} className="rounded-xl bg-[#2E1C2E]/60 px-2 py-3">
                  <p className="text-2xl font-bold tabular-nums text-white sm:text-3xl">
                    {unit.value}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-white/75">{unit.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-white/80">
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5 text-[#FFA6CC]" />
                20 miast • 16 woj.
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="size-3.5 text-[#FFA6CC]" />
                6000+ uczniów
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5 text-[#FFA6CC]" />
                {TRASA_HOURS}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Pillars with authentic research stats */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#2E1C2E]">4 filary programu Trasy 2027</h2>
            <p className="text-sm text-[#5D4A62]">
              Zaprojektowane na podstawie potrzeb polskiej młodzieży i rozmów ze szkołami.
            </p>
          </div>
          <Link
            to="/statystyki"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#6C5CFF] hover:underline"
          >
            Zobacz statystyki na żywo
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRASA_PILLARS.map((pillar) => (
            <Card key={pillar.id} className="overflow-hidden border-[#E9DDF0] bg-white">
              <div className="h-1.5 w-full" style={{ backgroundColor: pillar.accentHex }} />
              <CardHeader className="pb-2">
                <p className="text-3xl font-bold text-[#2E1C2E]">{pillar.stat}</p>
                <p className="text-xs font-medium text-[#6C5CFF]">{pillar.statLabel}</p>
                <CardTitle className="pt-2 text-base font-bold text-[#2E1C2E]">
                  {pillar.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs leading-relaxed text-[#5D4A62]">
                {pillar.description}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 20 Cities Schedule */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-[#E9DDF0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setWeekFilter("all")}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                weekFilter === "all"
                  ? "border-[#2E1C2E] bg-[#2E1C2E] text-white"
                  : "border-[#E9DDF0] bg-white text-[#5D4A62] hover:border-[#6C5CFF]",
              )}
            >
              Wszystkie (20)
            </button>
            {WEEK_OPTIONS.map((week) => (
              <button
                key={week}
                type="button"
                onClick={() => setWeekFilter(week)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  weekFilter === week
                    ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                    : "border-[#E9DDF0] bg-white text-[#5D4A62] hover:border-[#6C5CFF]",
                )}
              >
                {TRASA_WEEK_LABELS[week]}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7A6480]" />
            <Input
              fieldSize="sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Szukaj miasta lub uczelni..."
              className="bg-[#FAF6FA] pl-9"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {filteredCities.map((city) => (
            <Card
              key={city.slug}
              className="flex flex-col border-[#E9DDF0] bg-white transition-shadow hover:shadow-md"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#2E1C2E] px-2.5 py-1 text-xs font-bold text-white">
                    <Calendar className="size-3 text-[#FFA6CC]" />
                    {city.dateLabel}.2027
                  </span>
                  <Badge
                    className={cn(
                      "border-0 text-[10px] font-semibold",
                      city.confirmed
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-800",
                    )}
                  >
                    {city.confirmed ? "Sala potwierdzona" : "W potwierdzeniu"}
                  </Badge>
                </div>
                <CardTitle className="mt-2 text-lg font-bold text-[#2E1C2E]">{city.city}</CardTitle>
                <p className="text-[11px] font-medium uppercase tracking-wide text-[#6C5CFF]">
                  woj. {city.voivodeship}
                </p>
              </CardHeader>

              <CardContent className="flex-1 space-y-2 text-xs text-[#5D4A62]">
                <p className="flex items-start gap-1.5 leading-snug">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#6C5CFF]" />
                  <span>{city.venue}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Clock className="size-3.5 shrink-0 text-[#6C5CFF]" />
                  {TRASA_HOURS}
                </p>
              </CardContent>

              <CardFooter className="flex flex-col gap-2 border-t border-[#F0E7F4] pt-3">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleOpenQr(city)}
                  className="w-full gap-1.5 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
                >
                  <QrCode className="size-3.5" />
                  Kody QR miasta
                </Button>
                <div className="flex w-full items-center justify-between gap-2 text-xs">
                  <Link
                    to={`/badanie?miasto=${city.slug}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#2E1C2E] hover:text-[#6C5CFF]"
                  >
                    <ClipboardList className="size-3.5 text-[#6C5CFF]" />
                    Ankieta miasta
                  </Link>
                  <a
                    href={city.agendaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#5D4A62] hover:text-[#6C5CFF]"
                  >
                    Agenda
                    <ExternalLink className="size-3" />
                  </a>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      <TrasaQrModal
        city={selectedCity}
        open={qrOpen}
        onOpenChange={setQrOpen}
        onNotify={setNotice}
      />
    </PageWrapper>
  );
}

export { TrasaPage };
