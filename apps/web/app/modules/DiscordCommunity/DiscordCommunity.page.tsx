import { Link } from "@remix-run/react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Headphones,
  MapPin,
  MessagesSquare,
  Mic,
  Radio,
  ShieldCheck,
  Sparkles,
  Users,
  Volume2,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { PageWrapper } from "~/components/PageWrapper";
import { cn } from "~/lib/utils";
import { TRASA_DISCORD_URL } from "~/modules/Trasa/trasa.data";
import { setPageTitle } from "~/utils/setPageTitle";

import {
  DISCORD_CHANNELS,
  DISCORD_REASONS,
  DISCORD_TRUST_BADGES,
} from "./discordCommunity.data";

import type { DiscordReasonIconKey } from "./discordCommunity.data";
import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.discord");

const REASON_ICONS: Record<DiscordReasonIconKey, typeof Users> = {
  users: Users,
  book: BookOpen,
  mic: Mic,
  map: MapPin,
};

const CHANNEL_CATEGORIES = ["START", "PROJEKTY", "NA ŻYWO CO TYDZIEŃ", "NAUKA", "TRASA 2027"];

const DISCORD_EXTERNAL_SERVICE_NOTICE =
  "Serwer działa na zewnętrznej platformie Discord Inc. (poza EOG) - obowiązują regulamin i polityka prywatności Discorda.";

export default function DiscordCommunityPage() {
  const { t } = useTranslation();
  const [selectedChannelId, setSelectedChannelId] = useState<string>(DISCORD_CHANNELS[2].id);

  const activeChannel =
    DISCORD_CHANNELS.find((channel) => channel.id === selectedChannelId) ?? DISCORD_CHANNELS[0];

  const breadcrumbs = [
    { title: "Liderzy Jutra", href: "/courses" },
    { title: "Społeczność Discord", href: "/discord" },
  ];

  return (
    <PageWrapper
      breadcrumbs={breadcrumbs}
      wrapperClassName="min-h-full bg-[#FAF6FA]"
      className="mx-auto max-w-7xl space-y-8 pb-16"
    >
      {/* Hero Section */}
      <section
        className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl sm:p-8 lg:p-12"
        style={{
          background: "linear-gradient(135deg, #2E1C2E 0%, #3A2056 48%, #1E1A3C 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full blur-3xl"
          style={{ backgroundColor: "rgba(108, 92, 255, 0.35)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 size-72 rounded-full blur-3xl"
          style={{ backgroundColor: "rgba(255, 166, 204, 0.2)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-1/3 size-56 rounded-full blur-3xl"
          style={{ backgroundColor: "rgba(88, 101, 242, 0.28)" }}
        />

        <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="space-y-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FFA6CC]/50 px-3.5 py-1 text-xs font-semibold text-[#FFA6CC]"
                style={{ backgroundColor: "rgba(255, 166, 204, 0.14)" }}
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                Oficjalne community dla młodzieży
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-[#5865F2]/60 px-3 py-1 text-xs font-semibold text-[#C7D2FE]"
                style={{ backgroundColor: "rgba(88, 101, 242, 0.24)" }}
              >
                <MessagesSquare className="size-3.5" aria-hidden="true" />
                Serwer Discord
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/90">
                100% za darmo
              </span>
            </div>

            <div className="space-y-4">
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">
                Tu poznasz ludzi, którzy chcą{" "}
                <span className="bg-gradient-to-r from-[#FFA6CC] via-[#D8B4FE] to-[#8B80FF] bg-clip-text text-transparent">
                  czegoś więcej
                </span>{" "}
                niż tylko szkoła
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
                Oficjalny Discord Liderów Jutra. Znajdź ekipę do startupu lub projektu społecznego,
                wymieniaj się notatkami i wpadaj co tydzień na otwarte spotkanie na żywo z mentorem.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href={TRASA_DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5865F2] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#5865F2]/35 transition-all hover:-translate-y-0.5 hover:bg-[#4752C4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFA6CC] sm:text-base"
              >
                <span>Dołącz na Discorda Liderów Jutra</span>
                <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </a>
              <a
                href="#w-srodku"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFA6CC]"
              >
                <span>Zobacz, co jest w środku</span>
              </a>
            </div>
            <p className="text-xs leading-relaxed text-white/65">{DISCORD_EXTERNAL_SERVICE_NOTICE}</p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-medium text-white/75 sm:text-sm">
              {DISCORD_TRUST_BADGES.map((label) => (
                <span key={label} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 shrink-0 text-[#FFA6CC]" aria-hidden="true" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-2xl">
              <div
                aria-hidden="true"
                className="absolute -inset-2 rounded-3xl opacity-70 blur-xl"
                style={{
                  background:
                    "linear-gradient(120deg, rgba(108, 92, 255, 0.5), rgba(255, 166, 204, 0.4), rgba(88, 101, 242, 0.45))",
                }}
              />
              <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/15 bg-[#1E1A3C] shadow-2xl">
                <img
                  src="/community/discord-hero.jpg"
                  alt={t("discordCommunity.heroImageAlt")}
                  className="size-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#1E1A3C]/90 via-[#1E1A3C]/35 to-transparent"
                />
                <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#2E1C2E]/90 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                    <Radio className="size-3.5 text-[#FFA6CC]" aria-hidden="true" />
                    Co tydzień 1h live z mentorem
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#5865F2]/90 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                    discord.gg/Wf5zh74KE
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Weekly Live Mentor Spotlight Banner */}
      <section
        aria-labelledby="mentor-spotlight-title"
        className="relative overflow-hidden rounded-2xl border border-[#6C5CFF]/30 bg-white p-6 shadow-md sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-gradient-to-b from-[#6C5CFF] via-[#5865F2] to-[#FFA6CC]"
        />
        <div className="grid gap-6 pl-3 lg:grid-cols-12 lg:items-center">
          <div className="space-y-3 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CFF]/12 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#5B4AE6]">
                <Mic className="size-3.5" aria-hidden="true" />
                Co tydzień na żywo · 1 godzina
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFA6CC] px-3 py-1 text-xs font-semibold text-[#1A1020]">
                Otwarte dla WSZYSTKICH z Discorda
              </span>
            </div>

            <h2
              id="mentor-spotlight-title"
              className="text-2xl font-extrabold tracking-tight text-[#2E1C2E] sm:text-3xl"
            >
              Otwarte 1-godzinne spotkanie na żywo z mentorem - raz w tygodniu
            </h2>

            <p className="max-w-3xl text-sm leading-relaxed text-[#2E1C2E]/80 sm:text-base">
              Bez zapisów, bez opłat i bez sztywnej szkolnej formy. Wpadasz na kanał głosowy i możesz
              zapytać praktyka biznesu, psychologii albo technologii o swój{" "}
              <strong className="font-semibold text-[#2E1C2E]">
                projekt, startup, naukę, wystąpienia lub wybór ścieżki
              </strong>{" "}
              - albo po prostu posłuchać innych i złapać inspirację.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FAF6FA] px-3 py-1.5 text-xs font-semibold text-[#2E1C2E]">
                <Clock className="size-3.5 text-[#6C5CFF]" aria-hidden="true" />
                60 min praktycznego Q&amp;A
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FAF6FA] px-3 py-1.5 text-xs font-semibold text-[#2E1C2E]">
                <Headphones className="size-3.5 text-[#5865F2]" aria-hidden="true" />
                Możesz pytać albo tylko słuchać
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FAF6FA] px-3 py-1.5 text-xs font-semibold text-[#2E1C2E]">
                <Calendar className="size-3.5 text-[#D9468F]" aria-hidden="true" />
                Regularnie co tydzień
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
            <a
              href={TRASA_DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2E1C2E] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#3A2056] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6C5CFF] lg:w-auto"
            >
              <span>Wpadnij na najbliższy live</span>
              <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
            </a>
            <p className="text-xs text-[#2E1C2E]/65 lg:text-right">
              Link do spotkania pojawia się zawsze na kanale{" "}
              <span className="font-mono font-semibold text-[#5B4AE6]">
                #spotkanie-z-mentorem-1h
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 4 Concrete Reasons */}
      <section aria-labelledby="why-join-title" className="space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#6C5CFF]">
              Dlaczego warto tu być?
            </span>
            <h2
              id="why-join-title"
              className="mt-1 text-2xl font-extrabold tracking-tight text-[#2E1C2E] sm:text-3xl"
            >
              4 konkretne powody, żeby wpaść na serwer
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#2E1C2E]/70">
            Żadnego spamu i martwych kanałów - stawiamy na ludzi, którzy chcą działać, uczyć się i
            wspierać nawzajem.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {DISCORD_REASONS.map((reason) => {
            const ReasonIcon = REASON_ICONS[reason.icon];

            return (
              <article
                key={reason.id}
                className="group relative overflow-hidden rounded-2xl border border-[#2E1C2E]/10 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#6C5CFF]/40 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div
                    className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                    style={{ backgroundColor: reason.accentHex }}
                  >
                    <ReasonIcon
                      className={cn(
                        "size-6",
                        reason.accentHex === "#FFA6CC" ? "text-[#1A1020]" : "text-white",
                      )}
                      aria-hidden="true"
                    />
                  </div>
                  <span className="rounded-full bg-[#FAF6FA] px-3 py-1 text-xs font-semibold text-[#2E1C2E]/80">
                    {reason.badgeText}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-extrabold text-[#2E1C2E]">{reason.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#2E1C2E]/75">
                  {reason.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive Server Preview */}
      <section id="w-srodku" aria-labelledby="server-preview-title" className="scroll-mt-6 space-y-5">
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#5865F2]">
            Podgląd serwera
          </span>
          <h2
            id="server-preview-title"
            className="text-2xl font-extrabold tracking-tight text-[#2E1C2E] sm:text-3xl"
          >
            Jak to wygląda w środku?
          </h2>
          <p className="text-sm text-[#2E1C2E]/70">
            Kliknij dowolny kanał poniżej, żeby sprawdzić, o czym rozmawiamy i jak możesz zacząć.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#2E1C2E]/20 bg-[#313338] text-white shadow-2xl">
          {/* Mock App Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#1E1F22] px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="size-3 rounded-full bg-[#FF5F57]" />
                <span className="size-3 rounded-full bg-[#FEBC2E]" />
                <span className="size-3 rounded-full bg-[#28C840]" />
              </div>
              <div className="h-4 w-px bg-white/10" aria-hidden="true" />
              <div className="flex items-center gap-2">
                <span className="inline-flex size-6 items-center justify-center rounded-md bg-gradient-to-br from-[#6C5CFF] to-[#FFA6CC] text-[10px] font-black text-[#1A1020]">
                  LJ
                </span>
                <span className="text-sm font-bold text-white">Liderzy Jutra · Community</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {DISCORD_TRUST_BADGES.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/85"
                >
                  <ShieldCheck className="size-3 text-[#FFA6CC]" aria-hidden="true" />
                  {badge}
                </span>
              ))}
            </div>
          </div>

          <div className="grid min-h-[420px] grid-cols-1 md:grid-cols-12">
            {/* Channel List Sidebar */}
            <aside
              aria-label={t("discordCommunity.channelListAriaLabel")}
              className="border-b border-white/10 bg-[#2B2D31] p-3 md:col-span-5 md:border-b-0 md:border-r lg:col-span-4"
            >
              <div className="space-y-4">
                {CHANNEL_CATEGORIES.map((category) => {
                  const categoryChannels = DISCORD_CHANNELS.filter(
                    (channel) => channel.category === category,
                  );
                  if (!categoryChannels.length) return null;

                  return (
                    <div key={category} className="space-y-1">
                      <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-white/45">
                        {category}
                      </p>
                      <div className="space-y-0.5">
                        {categoryChannels.map((channel) => {
                          const isSelected = channel.id === activeChannel.id;

                          return (
                            <button
                              key={channel.id}
                              type="button"
                              onClick={() => setSelectedChannelId(channel.id)}
                              aria-pressed={isSelected}
                              className={cn(
                                "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFA6CC]",
                                isSelected
                                  ? "bg-[#404249] font-semibold text-white"
                                  : "text-[#949BA4] hover:bg-[#35373C] hover:text-[#DBDEE1]",
                              )}
                            >
                              {channel.type === "voice" ? (
                                <Volume2
                                  className="size-4 shrink-0 text-[#FFA6CC]"
                                  aria-hidden="true"
                                />
                              ) : (
                                <span
                                  className="w-4 shrink-0 text-center font-mono text-base font-bold leading-none text-white/50"
                                  aria-hidden="true"
                                >
                                  #
                                </span>
                              )}
                              <span className="truncate">
                                {channel.emoji} {channel.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </aside>

            {/* Active Channel Preview Pane */}
            <div className="flex flex-col justify-between bg-[#313338] md:col-span-7 lg:col-span-8">
              <div>
                <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-5 py-3.5">
                  {activeChannel.type === "voice" ? (
                    <Volume2 className="size-5 shrink-0 text-[#FFA6CC]" aria-hidden="true" />
                  ) : (
                    <span
                      className="font-mono text-xl font-bold leading-none text-white/50"
                      aria-hidden="true"
                    >
                      #
                    </span>
                  )}
                  <h3 className="text-base font-bold text-white">
                    {activeChannel.emoji} {activeChannel.name}
                  </h3>
                  {activeChannel.type === "voice" && (
                    <span className="rounded-full bg-[#FFA6CC]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#FFA6CC]">
                      Kanał głosowy · Live co tydzień
                    </span>
                  )}
                </div>

                <div className="space-y-5 p-5 sm:p-6">
                  <div className="rounded-xl border border-white/10 bg-[#2B2D31] p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#FFA6CC]">
                      Co dzieje się na tym kanale?
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-white">{activeChannel.topic}</p>
                    <p className="mt-1 text-xs leading-relaxed text-white/70">
                      {activeChannel.description}
                    </p>
                  </div>

                  <div className="space-y-4">
                    {activeChannel.messages.map((message) => (
                      <div key={`${activeChannel.id}-${message.author}`} className="flex gap-3.5">
                        <div
                          className="flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white shadow-sm"
                          style={{ backgroundColor: message.avatarBgHex }}
                          aria-hidden="true"
                        >
                          {message.avatarInitials}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-white">{message.author}</span>
                            <span
                              className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#1E1F22]"
                              style={{ backgroundColor: message.roleColorHex }}
                            >
                              {message.roleBadge}
                            </span>
                            <span className="text-[11px] text-white/45">{message.timestamp}</span>
                          </div>
                          <p className="text-sm leading-relaxed text-[#DBDEE1]">{message.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#2B2D31]/70 px-5 py-3.5">
                <p className="text-xs text-white/60">
                  Podgląd klimatu serwera · Przykładowe wiadomości poglądowe
                </p>
                <a
                  href={TRASA_DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#5865F2] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#4752C4]"
                >
                  <span>Wejdź na prawdziwy serwer</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Card */}
      <section
        className="relative overflow-hidden rounded-3xl p-8 text-center text-white shadow-xl sm:p-10"
        style={{
          background: "linear-gradient(135deg, #2E1C2E 0%, #3C22A9 60%, #5865F2 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-20 size-64 rounded-full blur-3xl"
          style={{ backgroundColor: "rgba(255, 166, 204, 0.22)" }}
        />
        <div className="relative z-10 mx-auto max-w-2xl space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-white">
            <Sparkles className="size-3.5 text-[#FFA6CC]" aria-hidden="true" />
            Dołączenie zajmuje 10 sekund
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
            Gotowy, żeby wpaść i się przywitać?
          </h2>
          <p className="text-sm leading-relaxed text-white/85 sm:text-base">
            Kliknij zaproszenie, wybierz swoje miasto, napisz dwa zdania na{" "}
            <span className="font-mono font-semibold text-[#FFA6CC]">#👋-przedstaw-sie</span> i
            wpadnij na najbliższe otwarte spotkanie na żywo z mentorem.
          </p>
          <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
            <a
              href={TRASA_DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-6 py-3.5 text-sm font-extrabold text-[#1A1020] shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-[#F3F4F6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFA6CC] sm:w-auto sm:text-base"
            >
              <span>Dołącz na Discorda Liderów Jutra</span>
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </a>
            <Link
              to="/courses"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 sm:w-auto"
            >
              <span>Wróć do kursów</span>
            </Link>
          </div>
          <p className="text-xs leading-relaxed text-white/70">{DISCORD_EXTERNAL_SERVICE_NOTICE}</p>
        </div>
      </section>
    </PageWrapper>
  );
}
