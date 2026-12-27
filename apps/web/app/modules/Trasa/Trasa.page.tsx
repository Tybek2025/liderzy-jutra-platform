import { Link, useParams, useSearchParams } from "@remix-run/react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  ExternalLink,
  Gift,
  Loader2,
  Lock,
  LogIn,
  MapPin,
  MessageCircle,
  QrCode,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { useCurrentUser } from "~/api/queries/useCurrentUser";
import { PageWrapper } from "~/components/PageWrapper";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { useNavigationHistoryStore } from "~/lib/stores/navigationHistory";
import { cn } from "~/lib/utils";
import {
  checkinTrasaBadge,
  claimTrasaBadge,
  clearPendingTrasaCheckin,
  clearPendingTrasaClaim,
  fetchMyTrasaBadges,
  readPendingTrasaCheckin,
  readPendingTrasaClaim,
  savePendingTrasaCheckin,
  savePendingTrasaClaim,
} from "~/modules/TrasaSurvey/survey.data";
import { setPageTitle } from "~/utils/setPageTitle";

import { WizytowkaGenerator } from "./components/WizytowkaGenerator";
import {
  getTrasaCityBySlug,
  isValidCityCheckinCode,
  TRASA_DISCORD_URL,
  TRASA_EVENT_BENEFITS,
  TRASA_GLOBAL_PARTNERS,
  TRASA_HOURS,
  TRASA_PILLARS,
  TRASA_SOCIALS,
} from "./trasa.data";

import type { TrasaCity, TrasaPartner, TrasaSpeaker } from "./trasa.data";
import type { MetaFunction } from "@remix-run/react";
import type { UserTrasaBadgeItem } from "~/modules/TrasaSurvey/survey.data";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.trasa");

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function SpeakerCard({ speaker }: { speaker: TrasaSpeaker }) {
  const [imgError, setImgError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const isLongBio = speaker.bio.length > 220;
  const displayedBio =
    isLongBio && !expanded ? `${speaker.bio.slice(0, 220).trimEnd()}…` : speaker.bio;

  return (
    <Card className="flex h-full flex-col border-[#E9DDF0] bg-white transition-shadow hover:shadow-md">
      <CardContent className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start gap-3.5">
          {speaker.photoUrl && !imgError ? (
            <img
              src={speaker.photoUrl}
              alt={speaker.name}
              loading="lazy"
              onError={() => setImgError(true)}
              className="size-16 shrink-0 rounded-2xl border border-[#E9DDF0] object-cover object-top"
            />
          ) : (
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2E1C2E] via-[#3A2046] to-[#6C5CFF] text-lg font-bold text-[#FFA6CC]">
              {getInitials(speaker.name) || "LJ"}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold leading-snug text-[#2E1C2E]">{speaker.name}</h3>
            {speaker.role && (
              <p className="mt-0.5 text-xs font-medium leading-snug text-[#6C5CFF]">
                {speaker.role}
              </p>
            )}
          </div>
        </div>

        {speaker.bio && (
          <div className="flex-1 space-y-1.5">
            <p className="text-xs leading-relaxed text-[#5D4A62]">{displayedBio}</p>
            {isLongBio && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#6C5CFF] hover:underline"
              >
                {expanded ? (
                  <>
                    Zwiń bio
                    <ChevronUp className="size-3.5" />
                  </>
                ) : (
                  <>
                    Czytaj więcej
                    <ChevronDown className="size-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {speaker.linkedinUrl && (
          <div className="pt-1">
            <a
              href={speaker.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9DDF0] bg-[#FAF6FA] px-3 py-1.5 text-xs font-semibold text-[#2E1C2E] transition-colors hover:border-[#6C5CFF] hover:text-[#6C5CFF]"
            >
              <span
                aria-hidden="true"
                className="inline-flex size-4 items-center justify-center rounded bg-[#0A66C2] text-[10px] font-extrabold leading-none text-white"
              >
                in
              </span>
              Profil LinkedIn
              <ExternalLink className="size-3" />
            </a>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function PartnerCard({ partner }: { partner: TrasaPartner }) {
  const [imgError, setImgError] = useState(false);

  const cardInner = (
    <div className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-[#E9DDF0] bg-white p-4 transition-all hover:border-[#6C5CFF] hover:shadow-md">
      <div className="flex h-16 items-center justify-center rounded-xl border border-[#F0E7F4] bg-[#FFFFFF] px-3 py-2">
        {partner.logoUrl && !imgError ? (
          <img
            src={partner.logoUrl}
            alt={partner.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="max-h-12 w-auto max-w-full object-contain"
          />
        ) : (
          <span className="text-center text-sm font-bold leading-tight text-[#2E1C2E]">
            {partner.name}
          </span>
        )}
      </div>
      <div className="space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#6C5CFF]">
          {partner.role}
        </p>
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-bold leading-snug text-[#2E1C2E]">{partner.name}</p>
          {partner.url && (
            <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-[#6C5CFF]" />
          )}
        </div>
      </div>
    </div>
  );

  if (partner.url) {
    return (
      <a href={partner.url} target="_blank" rel="noreferrer" className="block h-full">
        {cardInner}
      </a>
    );
  }

  return cardInner;
}

function DiscordCommunityCard({ cityName }: { cityName?: string }) {
  return (
    <section
      className="relative overflow-hidden rounded-2xl p-6 text-white shadow-lg sm:p-8"
      style={{
        background: "linear-gradient(135deg, #2E1C2E 0%, #3C22A9 55%, #5865F2 100%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 size-52 rounded-full bg-[#FFA6CC]/20 blur-3xl"
      />
      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-bold text-white">
            <MessageCircle className="size-3.5 text-[#FFA6CC]" />
            Oficjalna społeczność Liderów Jutra
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Dołącz na oficjalnego Discorda Liderów Jutra!
          </h2>
          <p className="text-sm leading-relaxed text-white/90">
            {cityName
              ? `Poznaj uczestników z miasta ${cityName} i całej Polski, wymieniaj się notatkami ze sceny, szukaj ludzi do projektów i bądź na bieżąco z kolejnymi wyzwaniami.`
              : "Dołącz do uczniów z całej Polski — poznaj społeczność Trasy 2027, pytaj mentorów, szukaj zespołu do projektów i łap informacje o wydarzeniach."}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
          <a
            href={TRASA_DISCORD_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#2E1C2E] shadow-md transition-colors hover:bg-[#FAF6FA]"
          >
            <MessageCircle className="size-4 text-[#5865F2]" />
            Dołącz na Discorda
            <ExternalLink className="size-4" />
          </a>
          <div className="flex flex-wrap justify-start gap-2 lg:justify-end">
            {TRASA_SOCIALS.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                {social.label}
                <ExternalLink className="size-3" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function TrasaPage() {
  const { data: currentUser } = useCurrentUser();
  const isAuthenticated = Boolean(currentUser);
  const params = useParams();
  const [searchParams] = useSearchParams();

  const requestedCitySlug = (params.city || searchParams.get("miasto") || "").trim().toLowerCase();
  const kodParam = (searchParams.get("kod") || "").trim().toLowerCase();
  const claimParam = (searchParams.get("claim") || "").trim();

  const requestedCity = useMemo(
    () => getTrasaCityBySlug(requestedCitySlug),
    [requestedCitySlug],
  );
  const hasValidQrCheckin = Boolean(
    requestedCity && kodParam && isValidCityCheckinCode(requestedCity.slug, kodParam),
  );

  const [userBadges, setUserBadges] = useState<UserTrasaBadgeItem[]>([]);
  const [badgesLoading, setBadgesLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedCitySlug, setSelectedCitySlug] = useState<string>("");

  useEffect(() => {
    setSelectedCitySlug("");
  }, [requestedCitySlug]);

  // Persist valid QR check-in or survey claim token immediately so guests keep it across login/register.
  useEffect(() => {
    if (hasValidQrCheckin && requestedCity && kodParam) {
      savePendingTrasaCheckin({ city: requestedCity.slug, code: kodParam });
    }
    if (claimParam && claimParam.length >= 16) {
      savePendingTrasaClaim({
        token: claimParam,
        city: requestedCity?.slug || "cala-polska",
      });
    }
  }, [hasValidQrCheckin, requestedCity, kodParam, claimParam]);

  // Auto-claim pending/URL direct check-in or survey claim when logged in and load earned city badges.
  useEffect(() => {
    if (!isAuthenticated) {
      setUserBadges([]);
      setBadgesLoading(false);
      return;
    }

    let active = true;
    setBadgesLoading(true);

    const navStore = useNavigationHistoryStore.getState();
    const lastEntry = navStore.navigationHistory[0];
    if (lastEntry?.pathname?.startsWith("/wydarzenie/")) {
      navStore.consumeLastUnauthorizedEntry();
    }

    const syncBadges = async () => {
      let latestBadges: UserTrasaBadgeItem[] | null = null;

      const pendingCheckin = readPendingTrasaCheckin();
      const checkinTarget =
        hasValidQrCheckin && requestedCity && kodParam
          ? { city: requestedCity.slug, code: kodParam }
          : pendingCheckin;

      if (checkinTarget) {
        const res = await checkinTrasaBadge(checkinTarget.city, checkinTarget.code);
        if (!active) return;
        if (res.ok) {
          clearPendingTrasaCheckin();
          latestBadges = res.allBadges;
          const badgeCity = getTrasaCityBySlug(res.badge.city);
          const cityLabel = badgeCity?.city ?? res.badge.city;
          setNotice(
            res.newlyUnlocked
              ? `Zdobyto odznakę: Trasa Liderów Jutra 2027 — ${cityLabel}!`
              : `Twoja odznaka „Trasa Liderów Jutra 2027 — ${cityLabel}” jest aktywna na Twoim koncie.`,
          );
        }
      }

      const pendingClaim = readPendingTrasaClaim();
      const tokenToClaim = claimParam.length >= 16 ? claimParam : pendingClaim?.token;

      if (tokenToClaim && tokenToClaim.length >= 16) {
        const claimRes = await claimTrasaBadge(tokenToClaim);
        if (!active) return;
        if (claimRes.ok) {
          clearPendingTrasaClaim();
          latestBadges = claimRes.allBadges;
          const badgeCity = getTrasaCityBySlug(claimRes.badge.city);
          const cityLabel = badgeCity?.city ?? claimRes.badge.city;
          setNotice(`Zdobyto odznakę: Trasa Liderów Jutra 2027 — ${cityLabel}!`);
        }
      }

      if (!latestBadges) {
        latestBadges = await fetchMyTrasaBadges();
      }

      if (active) {
        setUserBadges(latestBadges);
        setBadgesLoading(false);
      }
    };

    void syncBadges();

    return () => {
      active = false;
    };
  }, [isAuthenticated, hasValidQrCheckin, requestedCity, kodParam, claimParam]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const unlockedCities = useMemo<TrasaCity[]>(() => {
    const map = new Map<string, TrasaCity>();
    for (const badge of userBadges) {
      const found = getTrasaCityBySlug(badge.city);
      if (found) map.set(found.slug, found);
    }
    if (hasValidQrCheckin && requestedCity) {
      map.set(requestedCity.slug, requestedCity);
    }
    return Array.from(map.values()).sort((a, b) => a.order - b.order);
  }, [userBadges, hasValidQrCheckin, requestedCity]);

  const activeCity = useMemo<TrasaCity | undefined>(() => {
    if (selectedCitySlug) {
      const chosen = unlockedCities.find((c) => c.slug === selectedCitySlug);
      if (chosen) return chosen;
    }
    if (hasValidQrCheckin && requestedCity) {
      return requestedCity;
    }
    if (requestedCity && unlockedCities.some((c) => c.slug === requestedCity.slug)) {
      return requestedCity;
    }
    return unlockedCities[0];
  }, [selectedCitySlug, unlockedCities, hasValidQrCheckin, requestedCity]);

  const authQuery = useMemo(() => {
    const qs = new URLSearchParams();
    if (activeCity) qs.set("miasto", activeCity.slug);
    if (hasValidQrCheckin && kodParam) qs.set("kod", kodParam);
    const str = qs.toString();
    return str ? `?${str}` : "";
  }, [activeCity, hasValidQrCheckin, kodParam]);

  const breadcrumbs = activeCity
    ? [
        { title: "Liderzy Jutra", href: "/courses" },
        { title: `Wydarzenie: ${activeCity.city}`, href: `/wydarzenie/${activeCity.slug}` },
      ]
    : [
        { title: "Liderzy Jutra", href: "/courses" },
        { title: "Twoje wydarzenie", href: "/trasa" },
      ];

  const defaultUserName = currentUser
    ? [currentUser.firstName, currentUser.lastName].filter(Boolean).join(" ").trim()
    : "";

  const getBenefitHref = (benefitTo?: string, external?: boolean): string | undefined => {
    if (!benefitTo || external || !activeCity) return benefitTo;
    if (benefitTo === "/gifty" || benefitTo === "/badanie") {
      return `${benefitTo}?miasto=${encodeURIComponent(activeCity.slug)}`;
    }
    return benefitTo;
  };

  const getBenefitIcon = (id: string) => {
    switch (id) {
      case "gifts":
        return <Gift className="size-5 text-[#6C5CFF]" />;
      case "courses":
        return <BookOpen className="size-5 text-[#6C5CFF]" />;
      case "pillars-qa":
        return <Sparkles className="size-5 text-[#6C5CFF]" />;
      case "discord":
        return <MessageCircle className="size-5 text-[#5865F2]" />;
      default:
        return <ClipboardList className="size-5 text-[#6C5CFF]" />;
    }
  };

  // Loading state while checking badges for authenticated user without valid QR param
  if (isAuthenticated && badgesLoading && !hasValidQrCheckin && unlockedCities.length === 0) {
    return (
      <PageWrapper
        breadcrumbs={breadcrumbs}
        wrapperClassName="min-h-full bg-[#FAF6FA]"
        className="mx-auto max-w-4xl pb-12"
      >
        <Card className="border-[#E9DDF0] bg-white shadow-sm">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <Loader2 className="size-8 animate-spin text-[#6C5CFF]" />
            <p className="text-sm font-semibold text-[#2E1C2E]">
              Sprawdzamy Twoje odznaki uczestnika Trasy 2027…
            </p>
          </CardContent>
        </Card>
      </PageWrapper>
    );
  }

  // Locked view: 0 earned city badges AND no valid city check-in QR
  if (!activeCity) {
    return (
      <PageWrapper
        breadcrumbs={breadcrumbs}
        wrapperClassName="min-h-full bg-[#FAF6FA]"
        className="mx-auto max-w-5xl space-y-6 pb-12"
      >
        <section
          className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl sm:p-10"
          style={{
            background: "linear-gradient(135deg, #2E1C2E 0%, #3A2046 52%, #3C22A9 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-[#FFA6CC]/15 blur-3xl"
          />
          <div className="relative z-10 mx-auto max-w-2xl space-y-5 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-[#FFA6CC]/40 bg-white/10 text-[#FFA6CC]">
              <Lock className="size-8" />
            </div>
            <Badge className="mx-auto w-fit border-0 bg-[#FFA6CC] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#2E1C2E] hover:bg-[#FFA6CC]">
              Odblokowywane kodem QR na wydarzeniu
            </Badge>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              Hub Twojego Miasta — Trasa Liderów Jutra 2027
            </h1>
            <p className="text-sm leading-relaxed text-[#EADFF5] sm:text-base">
              Agenda na żywo, sylwetki prelegentów, partnerzy lokalni i benefity odblokowują się
              dopiero po zeskanowaniu kodu QR podczas konferencji w Twoim mieście.
            </p>

            <div className="grid gap-3 pt-2 text-left sm:grid-cols-3">
              {[
                {
                  step: "1",
                  title: "Zeskanuj kod QR na sali",
                  desc: "Kod check-in wyświetlamy przy rejestracji i na ekranie głównym.",
                },
                {
                  step: "2",
                  title: "Zdobądź odznakę miasta",
                  desc: "Zapisze się na stałe w Twoim profilu Liderów Jutra.",
                },
                {
                  step: "3",
                  title: "Odblokuj hub wydarzenia",
                  desc: "Agenda Tapdesk, prelegenci, partnerzy lokalni i bonusy.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"
                >
                  <span className="inline-flex size-6 items-center justify-center rounded-full bg-[#FFA6CC] text-xs font-bold text-[#2E1C2E]">
                    {item.step}
                  </span>
                  <p className="mt-2 text-sm font-bold text-white">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/80">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <Button
                asChild
                className="h-11 rounded-xl bg-[#6C5CFF] px-5 text-sm font-semibold normal-case tracking-normal text-white hover:bg-[#5A49F5]"
              >
                <Link to="/courses">
                  <BookOpen className="mr-2 size-4" />
                  Wróć do kursów
                </Link>
              </Button>
              {!isAuthenticated && (
                <Button
                  asChild
                  variant="secondary"
                  className="h-11 rounded-xl border border-white/40 bg-white px-5 text-sm font-semibold normal-case tracking-normal text-[#2E1C2E] hover:bg-[#FAF6FA]"
                >
                  <Link to="/auth/login">
                    <LogIn className="mr-2 size-4 text-[#6C5CFF]" />
                    Zaloguj się
                  </Link>
                </Button>
              )}
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-xl border-[#FFA6CC]/50 bg-[#2E1C2E]/80 px-5 text-sm font-semibold normal-case tracking-normal text-white hover:bg-[#3A2046]"
              >
                <Link to="/gifty">
                  <Gift className="mr-2 size-4 text-[#FFA6CC]" />
                  Zobacz gifty partnerów
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <DiscordCommunityCard />
      </PageWrapper>
    );
  }

  // Unlocked personal City Event Hub
  return (
    <PageWrapper
      breadcrumbs={breadcrumbs}
      wrapperClassName="min-h-full bg-[#FAF6FA]"
      className="mx-auto max-w-6xl space-y-6 pb-12"
    >
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#6C5CFF] bg-[#2E1C2E] px-4 py-3 text-sm text-white shadow-md"
        >
          <span className="flex items-center gap-2 font-semibold">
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

      {/* Guest banner preserving QR check-in until login/register */}
      {!isAuthenticated && hasValidQrCheckin && (
        <Card className="border-2 border-[#6C5CFF] bg-white shadow-md">
          <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#6C5CFF] text-white">
                <Award className="size-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#2E1C2E] sm:text-base">
                  Zapisz odznakę „{activeCity.city}” na swoim koncie!
                </p>
                <p className="mt-0.5 text-xs text-[#5D4A62] sm:text-sm">
                  Zaloguj się lub załóż darmowe konto (16+), aby Twoja odznaka uczestnika i dostęp
                  do hubu miasta zostały na stałe w Twoim profilu.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                asChild
                className="rounded-xl bg-[#6C5CFF] px-4 text-xs font-semibold normal-case tracking-normal text-white hover:bg-[#5A49F5]"
              >
                <Link
                  to={`/auth/register${authQuery}`}
                  onClick={() => {
                    const target = `/wydarzenie/${encodeURIComponent(activeCity.slug)}${
                      hasValidQrCheckin && kodParam ? `?kod=${encodeURIComponent(kodParam)}` : ""
                    }`;
                    useNavigationHistoryStore.getState().addLastUnauthorizedEntry({
                      pathname: target,
                      timestamp: Date.now(),
                    });
                  }}
                >
                  <UserPlus className="mr-1.5 size-4" />
                  Załóż konto (16+)
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="rounded-xl border-[#2E1C2E] bg-white px-4 text-xs font-semibold normal-case tracking-normal text-[#2E1C2E] hover:bg-[#FAF6FA]"
              >
                <Link
                  to={`/auth/login${authQuery}`}
                  onClick={() => {
                    const target = `/wydarzenie/${encodeURIComponent(activeCity.slug)}${
                      hasValidQrCheckin && kodParam ? `?kod=${encodeURIComponent(kodParam)}` : ""
                    }`;
                    useNavigationHistoryStore.getState().addLastUnauthorizedEntry({
                      pathname: target,
                      timestamp: Date.now(),
                    });
                  }}
                >
                  <LogIn className="mr-1.5 size-4" />
                  Zaloguj się
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Switcher only among user's OWN unlocked cities */}
      {unlockedCities.length >= 2 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E9DDF0] bg-white p-3 shadow-sm">
          <span className="px-2 text-xs font-bold uppercase tracking-wide text-[#5D4A62]">
            Twoje miasta:
          </span>
          {unlockedCities.map((city) => {
            const isSelected = city.slug === activeCity.slug;
            return (
              <button
                key={city.slug}
                type="button"
                onClick={() => setSelectedCitySlug(city.slug)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  isSelected
                    ? "border-[#2E1C2E] bg-[#2E1C2E] text-[#FFA6CC]"
                    : "border-[#E9DDF0] bg-[#FAF6FA] text-[#2E1C2E] hover:border-[#6C5CFF]",
                )}
              >
                <Award className="size-3.5" />
                {city.city}
              </button>
            );
          })}
        </div>
      )}

      {/* 1. City Event Hub Hero */}
      <section
        className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl sm:p-8 lg:p-10"
        style={{
          background: "linear-gradient(135deg, #2E1C2E 0%, #3A2046 50%, #3C22A9 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-[#FFA6CC]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/4 size-72 rounded-full bg-[#6C5CFF]/25 blur-3xl"
        />

        <div className="relative z-10 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFA6CC]/50 bg-[#FFA6CC]/15 px-3.5 py-1 text-xs font-bold text-[#FFA6CC]">
              <Award className="size-3.5" />
              Odznaka uczestnika • Trasa 2027
            </span>
            <Badge
              className={cn(
                "border-0 text-xs font-semibold",
                activeCity.confirmed
                  ? "bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/20"
                  : "bg-amber-400/20 text-amber-200 hover:bg-amber-400/20",
              )}
            >
              {activeCity.confirmed ? "Sala potwierdzona" : "Lokalizacja w potwierdzeniu"}
            </Badge>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#FFA6CC]">
              woj. {activeCity.voivodeship}
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              {activeCity.city}
            </h1>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <Calendar className="size-5 shrink-0 text-[#FFA6CC]" />
              <div>
                <p className="text-[11px] font-medium text-white/75">Data</p>
                <p className="text-sm font-bold text-white">{activeCity.dateLabel}.2027</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <Clock className="size-5 shrink-0 text-[#FFA6CC]" />
              <div>
                <p className="text-[11px] font-medium text-white/75">Godziny</p>
                <p className="text-sm font-bold text-white">{TRASA_HOURS}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <MapPin className="size-5 shrink-0 text-[#FFA6CC]" />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-white/75">Miejsce</p>
                <p className="truncate text-sm font-bold text-white" title={activeCity.venue}>
                  {activeCity.venue}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={activeCity.agendaUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#6C5CFF] px-5 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#5A49F5]"
            >
              <Calendar className="size-4" />
              Otwórz agendę na żywo
              <ExternalLink className="size-4" />
            </a>
            <a
              href={TRASA_DISCORD_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              <MessageCircle className="size-4 text-[#FFA6CC]" />
              Dołącz na Discorda
              <ExternalLink className="size-4" />
            </a>
            <Link
              to={`/gifty?miasto=${encodeURIComponent(activeCity.slug)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#FFA6CC] px-5 py-3 text-sm font-bold text-[#2E1C2E] shadow-md transition-colors hover:bg-[#ff94c2]"
            >
              <Gift className="size-4" />
              Odbierz gifty
              <ArrowRight className="size-4" />
            </Link>
            <a
              href="#wizytowka"
              className="inline-flex items-center gap-2 rounded-xl border border-[#FFA6CC]/70 bg-[#2E1C2E]/70 px-5 py-3 text-sm font-bold text-[#FFA6CC] transition-colors hover:bg-[#3A2046]"
            >
              <Sparkles className="size-4" />
              Stwórz swoją wizytówkę
            </a>
          </div>
        </div>
      </section>

      {/* 1.5 Wizytówka Trasy Liderów Jutra 2027 */}
      <section id="wizytowka" className="scroll-mt-6">
        <WizytowkaGenerator
          city={activeCity}
          defaultName={defaultUserName}
          isAuthenticated={isAuthenticated}
        />
      </section>

      {/* 2. Agenda i prelegenci */}
      <section className="space-y-5">
        <Card className="border-[#E9DDF0] bg-white shadow-sm">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#6C5CFF]/10 text-[#6C5CFF]">
                <QrCode className="size-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#2E1C2E] sm:text-lg">
                  Harmonogram na żywo w Tapdesk ({activeCity.city})
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[#5D4A62] sm:text-sm">
                  Aktualna agenda godzinowa, przerwy i bloki tematyczne aktualizowane w czasie
                  rzeczywistym podczas konferencji.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={activeCity.agendaUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E1C2E] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#3A2046]"
              >
                Otwórz agendę Tapdesk
                <ExternalLink className="size-3.5 text-[#FFA6CC]" />
              </a>
              <a
                href={activeCity.pageUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9DDF0] bg-[#FAF6FA] px-4 py-2.5 text-xs font-semibold text-[#2E1C2E] transition-colors hover:border-[#6C5CFF]"
              >
                Strona miasta
                <ExternalLink className="size-3.5 text-[#6C5CFF]" />
              </a>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <h2 className="text-xl font-bold text-[#2E1C2E]">4 filary programu</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRASA_PILLARS.map((pillar) => (
              <Card key={pillar.id} className="overflow-hidden border-[#E9DDF0] bg-white">
                <div className="h-1.5 w-full" style={{ backgroundColor: pillar.accentHex }} />
                <CardHeader className="pb-2">
                  <p className="text-2xl font-bold text-[#2E1C2E]">{pillar.stat}</p>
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
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-xl font-bold text-[#2E1C2E]">
              <Users className="size-5 text-[#6C5CFF]" />
              Prelegenci w mieście {activeCity.city}
            </h2>
            {activeCity.speakers.length > 0 && (
              <Badge className="border-0 bg-[#6C5CFF]/10 text-xs font-semibold text-[#3C22A9]">
                {activeCity.speakers.length}{" "}
                {activeCity.speakers.length === 1 ? "prelegent" : "prelegentów"}
              </Badge>
            )}
          </div>

          {activeCity.speakers.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {activeCity.speakers.map((speaker) => (
                <SpeakerCard key={`${activeCity.slug}-${speaker.name}`} speaker={speaker} />
              ))}
            </div>
          ) : (
            <Card className="border-dashed border-[#D8C7E2] bg-white">
              <CardContent className="py-10 text-center">
                <Sparkles className="mx-auto size-7 text-[#6C5CFF]" />
                <p className="mt-2 text-sm font-bold text-[#2E1C2E]">
                  Lista prelegentów zostanie ogłoszona wkrótce
                </p>
                <p className="mt-1 text-xs text-[#5D4A62]">
                  Sprawdzaj też oficjalną stronę miasta i agendę Tapdesk przed wydarzeniem.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      {/* 3. Partnerzy lokalni i merytoryczni */}
      <section className="space-y-5">
        <div className="flex items-center gap-2">
          <Building2 className="size-5 text-[#6C5CFF]" />
          <h2 className="text-xl font-bold text-[#2E1C2E]">Partnerzy lokalni i merytoryczni</h2>
        </div>

        {activeCity.localPartners.length > 0 && (
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-[#6C5CFF]">
              Partnerzy lokalni ({activeCity.city})
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {activeCity.localPartners.map((partner) => (
                <PartnerCard key={`${activeCity.slug}-local-${partner.name}`} partner={partner} />
              ))}
            </div>
          </div>
        )}

        {activeCity.venuePartners.length > 0 && (
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-[#6C5CFF]">
              Uczelnia / Partner sali
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {activeCity.venuePartners.map((partner) => (
                <PartnerCard key={`${activeCity.slug}-venue-${partner.name}`} partner={partner} />
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2.5">
          <h3 className="text-sm font-bold uppercase tracking-wide text-[#6C5CFF]">
            Główny Partner Trasy i Partnerzy merytoryczni
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TRASA_GLOBAL_PARTNERS.map((partner) => (
              <PartnerCard key={`global-${partner.name}`} partner={partner} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Benefity wydarzenia */}
      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-bold text-[#2E1C2E]">Benefity wydarzenia</h2>
          <p className="text-sm text-[#5D4A62]">
            Wszystko, co dostajesz jako uczestnik Trasy Liderów Jutra w mieście {activeCity.city}.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TRASA_EVENT_BENEFITS.map((benefit) => {
            const href = getBenefitHref(benefit.ctaTo, benefit.external);
            return (
              <Card key={benefit.id} className="flex flex-col border-[#E9DDF0] bg-white">
                <CardHeader className="pb-2">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-[#FAF6FA]">
                    {getBenefitIcon(benefit.id)}
                  </div>
                  <CardTitle className="pt-2 text-base font-bold text-[#2E1C2E]">
                    {benefit.title}
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed text-[#5D4A62]">
                    {benefit.description}
                  </CardDescription>
                </CardHeader>
                {href && benefit.ctaLabel && (
                  <CardContent className="mt-auto pt-2">
                    {benefit.external ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6C5CFF] hover:underline"
                      >
                        {benefit.ctaLabel}
                        <ExternalLink className="size-3.5" />
                      </a>
                    ) : (
                      <Link
                        to={href}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6C5CFF] hover:underline"
                      >
                        {benefit.ctaLabel}
                        <ArrowRight className="size-3.5" />
                      </Link>
                    )}
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      {/* 5. Official Discord invite & socials */}
      <DiscordCommunityCard cityName={activeCity.city} />
    </PageWrapper>
  );
}

export { TrasaPage };
