import { Link, useLocation } from "@remix-run/react";
import { Award, BookOpen, Compass, Sparkles, Timer } from "lucide-react";
import { useTranslation } from "react-i18next";

import { cn } from "~/lib/utils";

import type { ComponentType } from "react";

interface QuickDockItem {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const DOCK_ITEMS: QuickDockItem[] = [
  { to: "/courses", label: "Kursy", icon: BookOpen },
  { to: "/mentoring", label: "Mentoring", icon: Compass },
  { to: "/future-skills", label: "Kompetencje", icon: Sparkles },
  { to: "/focus-lab", label: "Focus", icon: Timer },
  { to: "/portfolio", label: "Paszport", icon: Award },
];

export function shouldHideYouthUx(pathname: string): boolean {
  if (pathname.startsWith("/auth") || pathname.startsWith("/legal")) {
    return true;
  }

  return /^\/course\/[^/]+\/lesson(\/|$)/.test(pathname);
}

export function TeenQuickDock() {
  const { pathname } = useLocation();
  const { t } = useTranslation();

  if (shouldHideYouthUx(pathname)) {
    return null;
  }

  return (
    <nav
      aria-label={t("youthUx.quickDock.ariaLabel", {
        defaultValue: "Szybka nawigacja mobilna Liderzy Jutra",
      })}
      data-testid="teen-quick-dock"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#2E1C2E]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden print:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 px-1.5 py-1.5">
        {DOCK_ITEMS.map((item) => {
          const IconComponent = item.icon;
          const isActive = pathname === item.to || pathname.startsWith(`${item.to}/`);

          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-semibold tracking-tight transition",
                isActive
                  ? "bg-white/10 text-[#FFA6CC] shadow-[0_0_16px_rgba(108,92,255,0.35)]"
                  : "text-white/75 hover:bg-white/5 hover:text-white",
              )}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 h-0.5 w-6 rounded-full bg-gradient-to-r from-[#6C5CFF] to-[#FFA6CC]"
                />
              )}
              <IconComponent
                className={cn(
                  "size-4 shrink-0 transition",
                  isActive ? "text-[#FFA6CC]" : "text-white/80",
                )}
              />
              <span className="truncate leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
