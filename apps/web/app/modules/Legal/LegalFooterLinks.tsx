import { Link } from "@remix-run/react";
import { useTranslation } from "react-i18next";

import { cn } from "~/lib/utils";

export interface LegalFooterLinksProps {
  variant?: "card" | "dark";
  className?: string;
}

export function LegalFooterLinks({ variant = "card", className }: LegalFooterLinksProps) {
  const { t } = useTranslation();
  const isDark = variant === "dark";

  return (
    <nav
      aria-label={t("legal.footer.ariaLabel", {
        defaultValue: "Dokumenty prawne i informacja o wieku",
      })}
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs",
        isDark ? "text-white/80" : "text-neutral-600 dark:text-[#B8B8CA]",
        className,
      )}
    >
      <Link
        to="/legal/regulamin"
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "underline-offset-2 transition hover:underline",
          isDark ? "hover:text-white" : "hover:text-[#5B4CE6] dark:hover:text-[#C9C2FF]",
        )}
      >
        Regulamin
      </Link>
      <Link
        to="/legal/polityka-prywatnosci"
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "underline-offset-2 transition hover:underline",
          isDark ? "hover:text-white" : "hover:text-[#5B4CE6] dark:hover:text-[#C9C2FF]",
        )}
      >
        Polityka prywatności (RODO)
      </Link>
      <Link
        to="/legal/zgoda-rodzica"
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "underline-offset-2 transition hover:underline",
          isDark ? "hover:text-white" : "hover:text-[#5B4CE6] dark:hover:text-[#C9C2FF]",
        )}
      >
        Zgoda rodzica (&lt;16)
      </Link>
      <span
        className={cn(
          "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold",
          isDark
            ? "border border-[#FFA6CC]/40 bg-[#FFA6CC]/20 text-[#FFE8F2]"
            : "border border-[#6C5CFF]/25 bg-[#F3F0FF] text-[#5B4CE6] dark:border-[#6C5CFF]/40 dark:bg-[#6C5CFF]/20 dark:text-[#C9C2FF]",
        )}
      >
        16+
      </span>
    </nav>
  );
}
