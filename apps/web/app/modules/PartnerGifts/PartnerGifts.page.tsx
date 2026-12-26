import { Link, useSearchParams } from "@remix-run/react";
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  ExternalLink,
  Gift,
  Lock,
  MapPin,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Sparkles,
  Unlock,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { useCurrentUser } from "~/api/queries/useCurrentUser";
import { PageWrapper } from "~/components/PageWrapper";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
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

import {
  GIFT_CATEGORIES,
  PARTNER_GIFTS,
  readClaimedGiftIds,
  resolveCityDisplayName,
  writeClaimedGiftIds,
} from "./partnerGifts.data";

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
  const [claimedIds, setClaimedIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [userBadges, setUserBadges] = useState<UserTrasaBadgeItem[]>([]);
  const [hasPendingClaim, setHasPendingClaim] = useState(false);

  useEffect(() => {
    setClaimedIds(readClaimedGiftIds());
    if (claimParam && claimParam.length >= 16) {
      savePendingTrasaClaim({ token: claimParam, city: citySlug || "cala-polska" });
    }
    setHasPendingClaim(Boolean(claimParam || readPendingTrasaClaim() || readPendingTrasaCheckin()));
    setHydrated(true);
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
    if (!hydrated) return;
    writeClaimedGiftIds(claimedIds);
  }, [claimedIds, hydrated]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!copiedId) return;
    const timer = window.setTimeout(() => setCopiedId(null), 2200);
    return () => window.clearTimeout(timer);
  }, [copiedId]);

  const filteredGifts = useMemo(() => {
    if (categoryFilter === "Wszystkie") return PARTNER_GIFTS;
    return PARTNER_GIFTS.filter((gift) => gift.category === categoryFilter);
  }, [categoryFilter]);

  const breadcrumbs = [
    { title: "Liderzy Jutra", href: "/courses" },
    { title: "Gifty i Kody Partnerów", href: "/gifty" },
  ];

  const handleCopyCode = async (giftId: string, code: string, partnerName: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(giftId);
      setNotice(`Skopiowano kod ${code} (${partnerName})!`);
    } catch {
      setNotice(`Skopiuj ręcznie kod: ${code}`);
    }
  };

  const handleToggleClaimed = (giftId: string, title: string) => {
    setClaimedIds((prev) => {
      const exists = prev.includes(giftId);
      if (exists) {
        setNotice(`Odznaczono „${title}” jako nieodebrany.`);
        return prev.filter((id) => id !== giftId);
      }
      setNotice(`Oznaczono „${title}” jako odebrany!`);
      return [...prev, giftId];
    });
  };

  const registerHref = citySlug
    ? `/auth/register?miasto=${encodeURIComponent(citySlug)}`
    : "/auth/register";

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
              {cityName && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CFF] px-3 py-1 text-xs font-semibold text-[#FFFFFF]">
                  <Sparkles className="size-3.5" />
                  Cześć, uczestniku Trasy w mieście: {cityName}!
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-4xl">
              Gifty i Kody od <span className="text-[#FFA6CC]">Partnerów</span>
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-[#EBDFF0] sm:text-base">
              Darmowe miesiące aplikacji, kursy startupowe, certyfikaty A4 z logo partnerów i
              dostęp do gier zespołowych TeenBond — wszystko w jednym miejscu dla młodych liderów.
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
              <p className="text-xs font-medium text-[#D9C7E3]">Dostępne pakiety</p>
              <p className="mt-1 text-2xl font-bold text-[#FFFFFF]">{PARTNER_GIFTS.length}</p>
              <p className="mt-0.5 text-[11px] text-[#FFA6CC]">partnerów i narzędzi</p>
            </div>
            <div className="rounded-xl border border-[#5D4370] bg-[#3A2046] p-4">
              <p className="text-xs font-medium text-[#D9C7E3]">Status dostępu</p>
              <p className="mt-1 text-lg font-bold text-[#FFFFFF]">
                {isAuthenticated ? "Odblokowane" : "Zaloguj się"}
              </p>
              <p className="mt-0.5 text-[11px] text-[#EBDFF0]">
                {isAuthenticated
                  ? `Odebrane: ${claimedIds.length}/${PARTNER_GIFTS.length}`
                  : "kody czekają na Ciebie"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Unique Conference City Badge Section (unlocked ONLY via QR + anonymous survey + login) */}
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
              {userBadges.length > 0
                ? `Zdobyte odznaki miast: ${userBadges.length}`
                : hasPendingClaim
                  ? "Czeka na zalogowanie"
                  : "Dostępna po QR z konferencji"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {userBadges.length > 0 ? (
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
                    <Link
                      to={`/wydarzenie/${encodeURIComponent(badge.city)}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/25"
                    >
                      Otwórz hub miasta (Agenda, Partnerzy, Discord)
                      <ArrowRight className="size-3.5 text-[#FFA6CC]" />
                    </Link>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-3 rounded-xl border border-dashed border-[#D8C7E2] bg-[#FAF6FA] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#2E1C2E] text-[#FFA6CC]">
                  <QrCode className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#2E1C2E]">
                    {hasPendingClaim
                      ? "Twoja unikalna odznaka miasta czeka na przypisanie do konta!"
                      : "Jeszcze nie masz unikalnej odznaki konferencyjnej"}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5D4A62]">
                    {hasPendingClaim
                      ? "Zaloguj się lub załóż darmowe konto poniżej — odznaka od razu zapisze się na Twoim profilu."
                      : "Zeskanuj kod QR na konferencji w swoim mieście i wypełnij anonimową ankietę, aby odblokować unikalną odznakę miasta."}
                  </p>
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

      {/* Auth Gate Banner when NOT logged in */}
      {!isAuthenticated && (
        <Card className="border-2 border-[#6C5CFF] bg-white shadow-md">
          <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#6C5CFF] text-[#FFFFFF]">
                <Lock className="size-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#2E1C2E]">
                  Zaloguj się lub załóż darmowe konto (16+), aby odsłonić wszystkie kody i gifty od
                  partnerów!
                </h2>
                <p className="mt-0.5 text-sm text-[#5D4A62]">
                  Rejestracja zajmuje 45 sekund i jest całkowicie bezpłatna. Od razu odblokujesz
                  wszystkie {PARTNER_GIFTS.length} voucherów.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to={registerHref}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#6C5CFF] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#5A49F5]"
              >
                Załóż darmowe konto (16+)
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/auth/login"
                className="inline-flex items-center rounded-xl border border-[#2E1C2E] bg-white px-4 py-2.5 text-sm font-semibold text-[#2E1C2E] transition-colors hover:bg-[#FAF6FA]"
              >
                Zaloguj się
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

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
        {isAuthenticated && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Unlock className="size-3.5" />
            Wszystkie kody odblokowane ({claimedIds.length}/{PARTNER_GIFTS.length} odebranych)
          </span>
        )}
      </div>

      {/* Partner Gifts Grid */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredGifts.map((gift) => {
          const isClaimed = claimedIds.includes(gift.id);
          const isCopied = copiedId === gift.id;

          return (
            <Card
              key={gift.id}
              className={cn(
                "flex flex-col overflow-hidden border bg-white transition-shadow hover:shadow-md",
                isClaimed ? "border-emerald-300" : "border-[#E9DDF0]",
              )}
            >
              <div className="h-1.5 w-full" style={{ backgroundColor: gift.accentHex }} />

              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  {gift.partnerLogoDataUri ? (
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
                        alt={gift.partnerName}
                        className="max-h-7 w-auto object-contain"
                      />
                    </div>
                  ) : (
                    <span className="inline-flex h-10 items-center rounded-lg border border-[#E9DDF0] bg-[#FAF6FA] px-3 text-sm font-bold text-[#2E1C2E]">
                      {gift.partnerName}
                    </span>
                  )}

                  <Badge className="border-0 bg-[#FFA6CC]/30 text-[11px] font-bold text-[#2E1C2E]">
                    {gift.valueTag}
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
                  {gift.title}
                </CardTitle>
                <CardDescription className="text-sm leading-relaxed text-[#5D4A62]">
                  {gift.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-1 space-y-4">
                {/* Promo Code Box */}
                {isAuthenticated ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-[#6C5CFF] bg-[#FAF6FA] px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#6C5CFF]">
                        Twój kod promocyjny
                      </p>
                      <p className="truncate font-mono text-sm font-bold text-[#2E1C2E]">
                        {gift.promoCode}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => void handleCopyCode(gift.id, gift.promoCode, gift.partnerName)}
                      className={cn(
                        "shrink-0 gap-1.5 normal-case tracking-normal text-[#FFFFFF]",
                        isCopied
                          ? "bg-emerald-600 hover:bg-emerald-700"
                          : "bg-[#6C5CFF] hover:bg-[#5A49F5]",
                      )}
                    >
                      {isCopied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                      {isCopied ? "Skopiowano" : "Kopiuj kod"}
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-[#CBBCD2] bg-[#FAF6FA] px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#7A6480]">
                        Kod zabezpieczony
                      </p>
                      <p
                        aria-label="Kod promocyjny ukryty przed zalogowaniem"
                        className="select-none font-mono text-base font-bold tracking-widest text-[#9B88A3] blur-[3px]"
                      >
                        ••••••••••••
                      </p>
                    </div>
                    <Link
                      to="/auth/login"
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#2E1C2E] px-3 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#3A2046]"
                    >
                      <Lock className="size-3.5" />
                      Zaloguj się
                    </Link>
                  </div>
                )}

                {/* Redemption steps */}
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#2E1C2E]">Jak aktywować:</p>
                  <ol className="space-y-1 text-xs leading-relaxed text-[#5D4A62]">
                    {gift.steps.map((step, idx) => (
                      <li key={step} className="flex items-start gap-2">
                        <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#EFE7F3] text-[10px] font-bold text-[#2E1C2E]">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </CardContent>

              <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0E7F4] pt-4">
                {isAuthenticated ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleToggleClaimed(gift.id, gift.title)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors",
                        isClaimed
                          ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          : "bg-[#FAF6FA] text-[#5D4A62] hover:text-[#2E1C2E]",
                      )}
                    >
                      <CheckCircle2 className="size-3.5" />
                      {isClaimed ? "Odebrany" : "Oznacz jako odebrany"}
                    </button>
                    {gift.isExternal ? (
                      <a
                        href={gift.redeemHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#6C5CFF] hover:underline"
                      >
                        {gift.redeemLabel}
                        <ExternalLink className="size-3.5" />
                      </a>
                    ) : (
                      <Link
                        to={gift.redeemHref}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#6C5CFF] hover:underline"
                      >
                        {gift.redeemLabel}
                        <ArrowRight className="size-3.5" />
                      </Link>
                    )}
                  </>
                ) : (
                  <Link
                    to={registerHref}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#6C5CFF] px-3 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#5A49F5]"
                  >
                    <Lock className="size-3.5" />
                    Zaloguj się, aby odsłonić kod
                  </Link>
                )}
              </CardFooter>
            </Card>
          );
        })}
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

        {userBadges.length > 0 ? (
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
                  Otwórz hub miasta {resolveCityDisplayName(userBadges[0].city) ?? userBadges[0].city}
                </p>
              </div>
            </div>
            <ArrowRight className="size-4 shrink-0 text-[#6C5CFF]" />
          </Link>
        ) : (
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
