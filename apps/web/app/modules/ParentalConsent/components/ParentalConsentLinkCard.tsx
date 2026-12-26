import { Link } from "@remix-run/react";
import { ArrowRight, ShieldCheck } from "lucide-react";

import { cn } from "~/lib/utils";

import { PARENTAL_CONSENT_ROUTE } from "../parentalConsent.utils";

export interface ParentalConsentLinkCardProps {
  variant?: "compact" | "banner";
  className?: string;
}

export function ParentalConsentLinkCard({
  variant = "compact",
  className,
}: ParentalConsentLinkCardProps) {
  if (variant === "banner") {
    return (
      <div
        data-testid="parental-consent-link-banner"
        className={cn(
          "flex flex-col items-start justify-between gap-3 rounded-xl border border-[#6C5CFF]/25 bg-gradient-to-r from-[#F7F5FF] via-white to-[#FFF5F9] p-4 sm:flex-row sm:items-center",
          className,
        )}
      >
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#6C5CFF] text-white">
            <ShieldCheck className="size-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#2E1C2E]">
              Masz mniej niż 16 lat? Przygotuj zgodę rodzica w 60 sekund
            </p>
            <p className="text-xs leading-5 text-[#2E1C2E]/75">
              Generator tworzy gotowy e-mail, wiadomość na WhatsApp/SMS i dokument do druku PDF —
              bez zapisywania danych w przeglądarce.
            </p>
          </div>
        </div>
        <Link
          to={PARENTAL_CONSENT_ROUTE}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#6C5CFF] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#5847E8]"
        >
          Otwórz generator
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <Link
      to={PARENTAL_CONSENT_ROUTE}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="parental-consent-link-compact"
      className={cn(
        "group flex items-center justify-between gap-2 rounded-lg border border-[#6C5CFF]/25 bg-white px-3 py-2 text-[11px] font-medium text-[#2E1C2E] transition hover:border-[#6C5CFF]/60 hover:bg-[#F7F5FF]",
        className,
      )}
    >
      <span className="flex items-center gap-2">
        <ShieldCheck className="size-3.5 shrink-0 text-[#6C5CFF]" />
        <span>Otwórz Generator Zgody Rodzica &lt;16 (PDF / e-mail / SMS)</span>
      </span>
      <ArrowRight className="size-3.5 shrink-0 text-[#6C5CFF] transition group-hover:translate-x-0.5" />
    </Link>
  );
}
