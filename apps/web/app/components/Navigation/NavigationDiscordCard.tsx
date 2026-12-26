import { Link } from "@remix-run/react";
import { ArrowRight, ExternalLink, Mic } from "lucide-react";
import { useTranslation } from "react-i18next";

import { TRASA_DISCORD_URL } from "~/modules/Trasa/trasa.data";

import type { Dispatch, SetStateAction } from "react";

type NavigationDiscordCardProps = {
  setIsMobileNavOpen: Dispatch<SetStateAction<boolean>>;
};

export function NavigationDiscordCard({ setIsMobileNavOpen }: NavigationDiscordCardProps) {
  const { t } = useTranslation();

  return (
    <div
      data-testid="sidebar-discord-card"
      className="mb-mds-8 overflow-hidden rounded-xl border border-[#6C5CFF]/35 bg-gradient-to-br from-[#2E1C2E] via-[#3A2056] to-[#1E1A3C] p-2.5 text-white shadow-md"
    >
      <Link
        to="/discord"
        onClick={() => setIsMobileNavOpen(false)}
        className="group relative mb-2 block aspect-video w-full overflow-hidden rounded-lg border border-white/10"
      >
        <img
          src="/community/discord-hero.jpg"
          alt=""
          className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1A3C]/85 via-transparent to-transparent"
        />
        <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-[#2E1C2E]/90 px-2 py-0.5 text-[10px] font-semibold text-[#FFA6CC] backdrop-blur-sm">
          <Mic className="size-2.5 shrink-0" aria-hidden="true" />
          Co tydzień 1h z mentorem
        </span>
      </Link>

      <p className="mb-2.5 text-[11px] leading-snug text-white/85">
        Dołącz do community, znajdź ekipę do projektu i wpadaj na cotygodniowe spotkania z mentorem.
      </p>

      <div className="flex items-center gap-1.5">
        <Link
          to="/discord"
          onClick={() => setIsMobileNavOpen(false)}
          className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-[#6C5CFF] px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#5B4AE6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFA6CC]"
        >
          <span>Zobacz Discorda</span>
          <ArrowRight className="size-3 shrink-0" aria-hidden="true" />
        </Link>
        <a
          href={TRASA_DISCORD_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("navigationSideBar.discordJoinAriaLabel")}
          title={t("navigationSideBar.discordJoinTitle")}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#5865F2] text-white transition-colors hover:bg-[#4752C4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFA6CC]"
        >
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
