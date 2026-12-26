import { Link } from "@remix-run/react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  Compass,
  Flame,
  Lock,
  Mic,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Users,
} from "lucide-react";
import { useState } from "react";

import { Badge } from "~/components/ui/badge";
import { Progress } from "~/components/ui/progress";
import { cn } from "~/lib/utils";

import type { PortfolioBadge, PortfolioIconKey } from "../portfolio.utils";

interface SkillBadgesShowcaseProps {
  badges: PortfolioBadge[];
}

type BadgeFilter = "all" | "unlocked" | "locked";

function BadgeIcon({ iconKey, className }: { iconKey: PortfolioIconKey; className?: string }) {
  switch (iconKey) {
    case "rocket":
      return <Rocket className={className} />;
    case "brain":
      return <Brain className={className} />;
    case "mic":
      return <Mic className={className} />;
    case "shield":
      return <ShieldCheck className={className} />;
    case "users":
      return <Users className={className} />;
    case "trophy":
      return <Trophy className={className} />;
    case "flame":
      return <Flame className={className} />;
    case "target":
      return <Target className={className} />;
    case "award":
      return <Award className={className} />;
    case "book":
      return <BookOpen className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    default:
      return <Compass className={className} />;
  }
}

export function SkillBadgesShowcase({ badges }: SkillBadgesShowcaseProps) {
  const [filter, setFilter] = useState<BadgeFilter>("all");

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const lockedCount = badges.length - unlockedCount;

  const visibleBadges = badges.filter((badge) => {
    if (filter === "unlocked") return badge.unlocked;
    if (filter === "locked") return !badge.unlocked;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#2E1C2E]">Odznaki Lidera Jutra</h2>
          <p className="text-sm text-[#5D4A62]">
            Zdobyto <strong>{unlockedCount}</strong> z {badges.length} odznak na podstawie Twojej
            aktywności w Kompasie, TeenBond, Mentoringu i Focus Lab.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              filter === "all"
                ? "border-[#2E1C2E] bg-[#2E1C2E] text-white"
                : "border-[#E9DDF0] bg-white text-[#5D4A62] hover:border-[#6C5CFF]",
            )}
          >
            Wszystkie ({badges.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("unlocked")}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              filter === "unlocked"
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-[#E9DDF0] bg-white text-[#5D4A62] hover:border-[#6C5CFF]",
            )}
          >
            Zdobyte ({unlockedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("locked")}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              filter === "locked"
                ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                : "border-[#E9DDF0] bg-white text-[#5D4A62] hover:border-[#6C5CFF]",
            )}
          >
            Do zdobycia ({lockedCount})
          </button>
        </div>
      </div>

      {visibleBadges.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8C7E2] bg-white p-8 text-center text-sm text-[#5D4A62]">
          Brak odznak w tej kategorii. Przełącz filtr lub wykonaj kolejne wyzwanie!
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {visibleBadges.map((badge) => (
            <div
              key={badge.id}
              className={cn(
                "flex flex-col justify-between rounded-2xl border p-4 transition-all",
                badge.unlocked
                  ? "border-[#6C5CFF]/40 bg-white shadow-md shadow-[#6C5CFF]/10"
                  : "border-[#E9DDF0] bg-[#FAF6FA]/70",
              )}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={cn(
                      "flex size-11 items-center justify-center rounded-xl",
                      badge.unlocked
                        ? "bg-gradient-to-br from-[#6C5CFF] to-[#FFA6CC] text-white shadow-sm"
                        : "bg-[#EAE0EE] text-[#7A6480]",
                    )}
                  >
                    <BadgeIcon iconKey={badge.iconKey} className="size-5" />
                  </div>

                  {badge.unlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="size-3" />
                      Zdobyta
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EFE7F3] px-2 py-0.5 text-[11px] font-medium text-[#6C5A73]">
                      <Lock className="size-3" />
                      W toku
                    </span>
                  )}
                </div>

                <div>
                  <Badge className="mb-1.5 w-fit border-0 bg-[#6C5CFF]/10 text-[10px] font-semibold text-[#3C22A9]">
                    {badge.category}
                  </Badge>
                  <h3 className="text-sm font-bold text-[#2E1C2E]">{badge.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5D4A62]">{badge.description}</p>
                </div>
              </div>

              <div className="mt-4 space-y-2 border-t border-[#F0E7F4] pt-3">
                <div className="flex items-center justify-between text-[11px] font-medium text-[#5D4A62]">
                  <span>Postęp</span>
                  <span className="font-semibold text-[#2E1C2E]">
                    {badge.current}/{badge.target} ({badge.progressPercent}%)
                  </span>
                </div>
                <Progress
                  value={badge.progressPercent}
                  className="h-1.5 bg-[#E9DDF0]"
                  indicatorClassName={badge.unlocked ? "bg-emerald-500" : "bg-[#6C5CFF]"}
                />
                {!badge.unlocked && (
                  <Link
                    to={badge.hintHref}
                    className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#6C5CFF] hover:underline"
                  >
                    {badge.hintLabel}
                    <ArrowRight className="size-3" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
