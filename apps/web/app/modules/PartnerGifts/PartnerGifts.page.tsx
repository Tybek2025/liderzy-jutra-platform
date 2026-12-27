import { Link, useSearchParams } from "@remix-run/react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  Gift,
  MapPin,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { useCurrentUser } from "~/api/queries/useCurrentUser";
import { PageWrapper } from "~/components/PageWrapper";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { cn } from "~/lib/utils";
import { TRASA_DISCORD_URL } from "~/modules/Trasa/trasa.data";
import {
  checkinTrasaBadge,
  claimTrasaBadge,
  clearPendingTrasaCheckin,
  clearPendingTrasaClaim,
  fetchMyTrasaBadges,
  readPendingTrasaCheckin,
  readPendingTrasaClaim,
  savePendingTrasaClaim,
} from "~/modules/TrasaSurvey/survey.data";
import { setPageTitle } from "~/utils/setPageTitle";

import { GIFT_CATEGORIES, PARTNER_GIFTS, resolveCityDisplayName } from "./partnerGifts.data";

import type { PartnerGiftCategory } from "./partnerGifts.data";
import type { MetaFunction } from "@remix-run/react";
import type { UserTrasaBadgeItem } from "~/modules/TrasaSurvey/survey.data";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.partnerGifts");

export default function PartnerGiftsPage() {
  const { data: currentUser } = useCurrentUser();
  const isAuthenticated = Boolean(currentUser);
  const [searchParams] = useSearchParams();

  const citySlug = searchParams.get("miasto");
  const claimParam = searchParams.get("claim");
  const cityName = resolveCityDisplayName(citySlug);

  const [categoryFilter, setCategoryFilter] = useState<PartnerGiftCategory>("Wszystkie");
  const [notice, setNotice] = useState<string | null>(null);
  const [userBadges, setUserBadges] = useState<UserTrasaBadgeItem[]>([]);
  const [hasPendingClaim, setHasPendingClaim] = useState(false);

  useEffect(() => {
    if (claimParam && claimParam.length >= 16) {
      savePendingTrasaClaim({ token: claimParam, city: citySlug || "cala-polska" });
    }
    setHasPendingClaim(Boolean(claimParam || readPendingTrasaClaim() || readPendingTrasaCheckin()));
  }, [claimParam, citySlug]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;

    const syncBadges = async () => {
      let latestBadges: UserTrasaBadgeItem[] | null = null;

      const pendingCheckin = readPendingTrasaCheckin();
      if (pendingCheckin) {
        const checkinRes = await checkinTrasaBadge(pendingCheckin.city, pendingCheckin.code);
        if (!active) return;
        if (checkinRes.ok) {
          clearPendingTrasaCheckin();
          setHasPendingClaim(false);
          latestBadges = checkinRes.allBadges;
          const unlockedLabel =
            resolveCityDisplayName(checkinRes.badge.city) ?? checkinRes.badge.city;
          setNotice(
            `Odblokowano unikalną odznakę konferencyjną: Trasa Liderów Jutra 2027 — ${unlockedLabel}!`,
          );
        }
      }

      const pending = readPendingTrasaClaim();
      const tokenToClaim = claimParam || pending?.token;

      if (tokenToClaim && tokenToClaim.length >= 16) {
        const res = await claimTrasaBadge(tokenToClaim);
        if (!active) return;
        if (res.ok) {
          clearPendingTrasaClaim();
          setHasPendingClaim(false);
          latestBadges = res.allBadges;
          const unlockedLabel = resolveCityDisplayName(res.badge.city) ?? res.badge.city;
          setNotice(
            `Odblokowano unikalną odznakę konferencyjną: Trasa Liderów Jutra 2027 — ${unlockedLabel}!`,
          );
        }
      }

      if (!latestBadges) {
        latestBadges = await fetchMyTrasaBadges();
      }
      if (active) setUserBadges(latestBadges);
    };

    void syncBadges();
    return () => {
      active = false;
    };
  }, [isAuthenticated, claimParam]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const filteredGifts = useMemo(() => {
    if (categoryFilter === "Wszystkie") return PARTNER_GIFTS;
    return PARTNER_GIFTS.filter((gift) => gift.category === categoryFilter);
  }, [categoryFilter]);

  const breadcrumbs = [
    { title: "Liderzy Jutra", href: "/courses" },
    { title: "Gifty i Partnerzy", href: "/gifty" },
  ];

  const getBadgeStatusLabel = (): string => {
    if (userBadges.length > 0) return `Zdobyte odznaki miast: ${userBadges.length}`;
    if (hasPendingClaim) return "Czeka na zalogowanie";
    return "Dostępna po QR z konferencji";
  };

  const getEmptyBadgeHeading = (): string => {
    if (hasPendingClaim) {
      return "Twoja unikalna odznaka miasta czeka na przypisanie do konta!";
    }
    return "Jeszcze nie masz unikalnej odznaki konferencyjnej";
  };

  const getEmptyBadgeDescription = (): string => {
    if (hasPendingClaim) {
      return "Zaloguj się lub załóż darmowe konto — odznaka od razu zapisze się na Twoim profilu.";
    }
    return "Zeskanuj kod QR na konferencji w swoim mieście i wypełnij anonimową ankietę, aby odblokować unikalną odznakę miasta.";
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
          className="flex items-center justify-between gap-3 rounded-xl border border-[#6C5CFF] bg-[#2E1C2E] px-4 py-3 text-sm text-[#FFFFFF] shadow-md"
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

      {/* Hero Banner */}
      <section
        className="relative overflow-hidden rounded-2xl p-6 text-[#FFFFFF] shadow-lg sm:p-8 lg:p-10"
        style={{
          background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full blur-3xl"
          style={{ backgroundColor: "rgba(255, 166, 204, 0.22)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/3 size-72 rounded-full blur-3xl"
          style={{ backgroundColor: "rgba(108, 92, 255, 0.28)" }}
        />

        <div className="relative z-10 grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FFA6CC] px-3.5 py-1 text-xs font-semibold text-[#FFA6CC]"
                style={{ backgroundColor: "rgba(255, 166, 204, 0.14)" }}
              >
                <Gift className="size-3.5" />
                Strefa Giftów • Partnerzy Trasy 2027
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-100">
                <Clock className="size-3.5" />
                W przygotowaniu • In Progress
              </span>
              {cityName && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CFF] px-3 py-1 text-xs font-semibold text-[#FFFFFF]">
                  <Sparkles className="size-3.5" />
                  Cześć, uczestniku Trasy w mieście: {cityName}!
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-4xl">
              Gifty od Partnerów — <span className="text-[#FFA6CC]">wkrótce startujemy</span>
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-[#EBDFF0] sm:text-base">
              Nasi partnerzy szykują dla Was dedykowane niespodzianki i benefity. Strefa jest
              obecnie w trakcie przygotowania (In Progress) — poniżej zobaczysz firmy, które do nas
              dołączyły, a konkretne gifty i kody odsłonimy już niedługo.
            </p>

            <div className="flex items-start gap-2 rounded-xl border border-[#4B3452] bg-[#2E1C2E] px-3.5 py-2.5 text-xs text-[#EBDFF0]">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#FFA6CC]" />
              <span>
                <strong>Pełna anonimowość badania:</strong> ankieta z Trasy 2027 jest w 100%
                anonimowa i <strong>nigdy</strong> nie jest łączona z Twoim kontem ani odbiorem
                giftów.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-4">
            <div className="rounded-xl border border-[#5D4370] bg-[#3A2046] p-4">
              <p className="text-xs font-medium text-[#D9C7E3]">Partnerzy w strefie</p>
              <p className="mt-1 text-2xl font-bold text-[#FFFFFF]">{PARTNER_GIFTS.length}</p>
              <p className="mt-0.5 text-[11px] text-[#FFA6CC]">firmy szykują benefity</p>
            </div>
            <div className="rounded-xl border border-[#5D4370] bg-[#3A2046] p-4">
              <p className="text-xs font-medium text-[#D9C7E3]">Status strefy</p>
              <p className="mt-1 text-lg font-bold text-[#FFFFFF]">In Progress</p>
              <p className="mt-0.5 text-[11px] text-[#EBDFF0]">kody i oferty wkrótce</p>
            </div>
          </div>
        </div>
      </section>

      {/* Unique Conference City Badge Section */}
      <Card className="border-[#E9DDF0] bg-white shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg font-bold text-[#2E1C2E]">
                <Award className="size-5 text-[#6C5CFF]" />
                Unikalna Odznaka Uczestnika Konferencji (Trasa 2027)
              </CardTitle>
              <CardDescription className="mt-0.5 text-sm text-[#5D4A62]">
                Odblokowywana wyłącznie po zeskanowaniu kodu QR na konferencji w danym mieście,
                wypełnieniu 100% anonimowej ankiety i zalogowaniu się na swoje konto.
              </CardDescription>
            </div>
            <Badge className="bg-[#2E1C2E] text-xs font-semibold text-[#FFA6CC] hover:bg-[#2E1C2E]">
              {getBadgeStatusLabel()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {userBadges.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {userBadges.map((badge) => {
                const label = resolveCityDisplayName(badge.city) ?? badge.city;
                return (
                  <div
                    key={badge.city}
                    className="flex flex-col gap-3 rounded-2xl border border-[#6C5CFF]/40 p-4 text-white shadow-md"
                    style={{
                      background:
                        "linear-gradient(135deg, #2E1C2E 0%, #3A2046 55%, #3C22A9 100%)",
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#FFA6CC] text-[#2E1C2E]">
                        <MapPin className="size-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFA6CC]">
                          Uczestnik Trasy 2027
                        </p>
                        <p className="truncate text-base font-extrabold text-white">{label}</p>
                        <p className="text-[11px] text-[#D9C7E3]">
                          Przypisano do konta ·{" "}
                          {new Date(badge.claimedAt).toLocaleDateString("pl-PL")}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Link
                        to={`/wydarzenie/${encodeURIComponent(badge.city)}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/25"
                      >
                        Otwórz hub miasta (Agenda, Partnerzy, Discord)
                        <ArrowRight className="size-3.5 text-[#FFA6CC]" />
                      </Link>
                      <Link
                        to={`/wydarzenie/${encodeURIComponent(badge.city)}#wizytowka`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#FFA6CC]/50 bg-[#2E1C2E]/60 px-3 py-1.5 text-xs font-semibold text-[#FFA6CC] transition-colors hover:bg-[#2E1C2E]"
                      >
                        <Sparkles className="size-3.5" />
                        Wizytówka Trasy
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {userBadges.length === 0 && (
            <div className="flex flex-col gap-3 rounded-xl border border-dashed border-[#D8C7E2] bg-[#FAF6FA] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#2E1C2E] text-[#FFA6CC]">
                  <QrCode className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#2E1C2E]">{getEmptyBadgeHeading()}</p>
                  <p className="mt-0.5 text-xs text-[#5D4A62]">{getEmptyBadgeDescription()}</p>
                </div>
              </div>
              {!hasPendingClaim && (
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="shrink-0 gap-1.5 border-[#6C5CFF] bg-white normal-case tracking-normal text-[#2E1C2E] hover:bg-[#FAF6FA]"
                >
                  <Link to="/badanie">
                    Przejdź do ankiety QR
                    <ArrowRight className="size-3.5 text-[#6C5CFF]" />
                  </Link>
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {GIFT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setCategoryFilter(category)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                categoryFilter === category
                  ? "border-[#2E1C2E] bg-[#2E1C2E] text-[#FFFFFF]"
                  : "border-[#E9DDF0] bg-white text-[#5D4A62] hover:border-[#6C5CFF]",
              )}
            >
              {category}
            </button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
          <Clock className="size-3.5" />
          In Progress · Oferty i kody już wkrótce
        </span>
      </div>

      {/* Partner Teaser Grid (Logos & Names only — offers and codes hidden) */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredGifts.map((gift) => (
          <Card
            key={gift.id}
            className="flex flex-col overflow-hidden border border-[#E9DDF0] bg-white transition-shadow hover:shadow-md"
          >
            <div className="h-1.5 w-full" style={{ backgroundColor: gift.accentHex }} />

            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                {gift.partnerLogoDataUri && (
                  <div
                    className={cn(
                      "flex h-10 max-w-[165px] items-center justify-center rounded-lg px-2.5 py-1",
                      gift.partnerPillTone === "dark"
                        ? "bg-[#1A1324]"
                        : "border border-[#E9DDF0] bg-white",
                    )}
                  >
                    <img
                      src={gift.partnerLogoDataUri}
                      alt=""
                      className="max-h-7 w-auto object-contain"
                    />
                  </div>
                )}

                {!gift.partnerLogoDataUri && (
                  <span className="inline-flex h-10 items-center rounded-lg border border-[#E9DDF0] bg-[#FAF6FA] px-3 text-sm font-bold text-[#2E1C2E]">
                    {gift.partnerName}
                  </span>
                )}

                <Badge className="inline-flex items-center gap-1 border-0 bg-amber-100 text-[11px] font-bold text-amber-900">
                  <Clock className="size-3" />
                  In Progress
                </Badge>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="rounded bg-[#6C5CFF]/10 px-2 py-0.5 text-[10px] font-semibold text-[#3C22A9]">
                  {gift.partnerBadge}
                </span>
                <span className="rounded bg-[#FAF6FA] px-2 py-0.5 text-[10px] font-medium text-[#5D4A62]">
                  {gift.category}
                </span>
              </div>

              <CardTitle className="mt-2 text-lg font-bold leading-snug text-[#2E1C2E]">
                {gift.partnerName}
              </CardTitle>
            </CardHeader>

            <CardContent className="flex-1">
              <div className="rounded-xl border border-dashed border-[#D8C7E2] bg-[#FAF6FA] px-3.5 py-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#6C5CFF]">
                  W przygotowaniu
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#5D4A62]">
                  Niespodzianka i kod od partnera pojawią się tutaj już wkrótce.
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Compact CTA strip */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E9DDF0] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[#2E1C2E]">
            W międzyczasie możesz działać dalej!
          </p>
          <p className="mt-0.5 text-xs text-[#5D4A62]">
            Zdobywaj certyfikaty A4 w kursach i wpadaj na Discorda — tam ogłosimy start giftów.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            asChild
            size="sm"
            className="gap-1.5 bg-[#6C5CFF] normal-case tracking-normal text-[#FFFFFF] hover:bg-[#5A49F5]"
          >
            <Link to="/courses">
              <BookOpen className="size-3.5" />
              Sprawdź kursy z certyfikatem A4
            </Link>
          </Button>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="gap-1.5 border-[#6C5CFF] bg-white normal-case tracking-normal text-[#2E1C2E] hover:bg-[#FAF6FA]"
          >
            <Link to="/discord">
              <MessageCircle className="size-3.5 text-[#5865F2]" />
              Dołącz na Discorda — tam ogłosimy start giftów
            </Link>
          </Button>
        </div>
      </div>

      {/* Bottom cross-links */}
      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          to="/badanie"
          className="group flex items-center justify-between rounded-xl border border-[#E9DDF0] bg-white p-4 transition-all hover:border-[#6C5CFF] hover:shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#6C5CFF]/10 text-[#6C5CFF]">
              <ClipboardList className="size-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#2E1C2E] group-hover:text-[#6C5CFF]">
                Badanie „Młodzi – Głos, Odwaga, Przyszłość”
              </p>
              <p className="text-xs text-[#5D4A62]">
                Anonimowa ankieta i wyniki na żywo z 20 miast
              </p>
            </div>
          </div>
          <ArrowRight className="size-4 shrink-0 text-[#6C5CFF]" />
        </Link>

        {userBadges.length > 0 && (
          <Link
            to={`/wydarzenie/${encodeURIComponent(userBadges[0].city)}`}
            className="group flex items-center justify-between rounded-xl border border-[#E9DDF0] bg-white p-4 transition-all hover:border-[#6C5CFF] hover:shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#FFA6CC]/25 text-[#2E1C2E]">
                <MapPin className="size-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#2E1C2E] group-hover:text-[#6C5CFF]">
                  Twoje wydarzenie — Agenda, Partnerzy lokalni i Discord
                </p>
                <p className="text-xs text-[#5D4A62]">
                  Otwórz hub miasta{" "}
                  {resolveCityDisplayName(userBadges[0].city) ?? userBadges[0].city}
                </p>
              </div>
            </div>
            <ArrowRight className="size-4 shrink-0 text-[#6C5CFF]" />
          </Link>
        )}

        {userBadges.length === 0 && (
          <a
            href={TRASA_DISCORD_URL}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center justify-between rounded-xl border border-[#E9DDF0] bg-white p-4 transition-all hover:border-[#6C5CFF] hover:shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#5865F2]/10 text-[#5865F2]">
                <MessageCircle className="size-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#2E1C2E] group-hover:text-[#6C5CFF]">
                  Discord Liderów Jutra
                </p>
                <p className="text-xs text-[#5D4A62]">
                  Dołącz do oficjalnej społeczności uczestników Trasy 2027
                </p>
              </div>
            </div>
            <ExternalLink className="size-4 shrink-0 text-[#6C5CFF]" />
          </a>
        )}
      </div>
    </PageWrapper>
  );
}

export { PartnerGiftsPage };
