import { useLocation, useNavigate } from "@remix-run/react";
import { BookOpen, Compass, Gift, Sparkles, Users, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";

import { shouldHideYouthUx } from "./TeenQuickDock";

import type { ComponentType } from "react";

export const WELCOME_SEEN_STORAGE_KEY = "lj_welcome_seen_v1";
export const WELCOME_GOAL_STORAGE_KEY = "lj_welcome_goal_v1";

export type WelcomeGoalId = "guide" | "courses" | "gifts" | "community";

interface WelcomeGoalOption {
  id: WelcomeGoalId;
  label: string;
  subtitle: string;
  href: string;
  accentClass: string;
  icon: ComponentType<{ className?: string }>;
}

const GOAL_OPTIONS: WelcomeGoalOption[] = [
  {
    id: "guide",
    label: "1. Zobacz, jak to działa",
    subtitle: "30-sekundowy przewodnik krok po kroku",
    href: "/start",
    accentClass: "from-[#6C5CFF] to-[#3C22A9]",
    icon: Compass,
  },
  {
    id: "courses",
    label: "2. Kursy z certyfikatami",
    subtitle: "4 darmowe kursy z logotypami partnerów A4",
    href: "/courses",
    accentClass: "from-[#2E1C2E] to-[#6C5CFF]",
    icon: BookOpen,
  },
  {
    id: "gifts",
    label: "3. Odbierz Gifty Partnerów",
    subtitle: "Calmsie Plus, Founders Path, SuperMemo i więcej",
    href: "/gifty",
    accentClass: "from-[#E85496] to-[#6C5CFF]",
    icon: Gift,
  },
  {
    id: "community",
    label: "4. Społeczność i projekty",
    subtitle: "Poznaj innych, znajdź Co-Foundera i wpadaj na Discorda",
    href: "/spolecznosc",
    accentClass: "from-[#3A2046] to-[#A82560]",
    icon: Users,
  },
];

function hasSeenWelcome(): boolean {
  if (typeof window === "undefined") return true;

  try {
    return window.localStorage.getItem(WELCOME_SEEN_STORAGE_KEY) === "1";
  } catch {
    return true;
  }
}

function markWelcomeSeen(goalId?: WelcomeGoalId): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(WELCOME_SEEN_STORAGE_KEY, "1");
    if (goalId) {
      window.localStorage.setItem(WELCOME_GOAL_STORAGE_KEY, goalId);
    }
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function WelcomeOnboardingModal() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const hidden = shouldHideYouthUx(pathname);

  useEffect(() => {
    if (hidden || hasSeenWelcome()) return;

    const timer = window.setTimeout(() => {
      if (!hasSeenWelcome()) {
        setOpen(true);
      }
    }, 600);

    return () => {
      window.clearTimeout(timer);
    };
  }, [hidden]);

  if (hidden) {
    return null;
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      markWelcomeSeen();
    }
    setOpen(nextOpen);
  };

  const handleSelectGoal = (goal: WelcomeGoalOption) => {
    markWelcomeSeen(goal.id);
    setOpen(false);
    navigate(goal.href);
  };

  const handleSkip = () => {
    markWelcomeSeen();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        noCloseButton
        className="z-50 max-w-xl gap-0 overflow-hidden border-[#6C5CFF]/25 bg-white p-0 shadow-2xl"
        data-testid="welcome-onboarding-modal"
      >
        <div
          className="relative px-6 py-5 pr-12 text-white"
          style={{
            background:
              "radial-gradient(circle at 88% 20%, rgba(255, 166, 204, 0.28) 0%, transparent 45%), linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
          }}
        >
          <DialogClose className="absolute right-4 top-4 rounded-lg p-1.5 text-white transition hover:bg-[#FFFFFF]/15 focus:outline-none focus:ring-2 focus:ring-[#FFA6CC]">
            <X className="size-4" />
            <span className="sr-only">{t("common.button.close")}</span>
          </DialogClose>
          <DialogHeader className="text-left">
            <span className="mb-2 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFE8F2]">
              <Sparkles className="size-3.5 text-[#FFA6CC]" />
              Witaj w Liderzy Jutra
            </span>
            <DialogTitle className="font-gothic text-xl font-bold text-white sm:text-2xl">
              Co chcesz dziś rozwinąć?
            </DialogTitle>
            <DialogDescription className="text-xs leading-5 text-white/80 sm:text-sm">
              Wybierz swój główny cel, a od razu zabierzemy Cię w odpowiednie miejsce.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="grid gap-3 p-5 sm:grid-cols-2">
          {GOAL_OPTIONS.map((goal) => {
            const IconComponent = goal.icon;

            return (
              <button
                key={goal.id}
                type="button"
                onClick={() => handleSelectGoal(goal)}
                data-testid={`welcome-goal-${goal.id}`}
                className="group flex flex-col items-start rounded-2xl border border-[#2E1C2E]/10 bg-[#FAF6FA] p-4 text-left transition hover:border-[#6C5CFF]/45 hover:bg-white hover:shadow-md"
              >
                <div
                  className={`mb-3 flex size-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm transition group-hover:scale-105 ${goal.accentClass}`}
                >
                  <IconComponent className="size-5" />
                </div>
                <span className="text-sm font-bold text-[#2E1C2E]">{goal.label}</span>
                <span className="mt-1 text-xs leading-4 text-[#2E1C2E]/70">{goal.subtitle}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t border-[#2E1C2E]/10 bg-[#FAF6FA]/80 px-5 py-3">
          <span className="text-[11px] text-[#2E1C2E]/55">
            Zawsze możesz użyć <kbd className="font-semibold text-[#6C5CFF]">Ctrl+K</kbd>, żeby
            zmienić kierunek.
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleSkip}
            data-testid="welcome-onboarding-skip"
            className="normal-case tracking-normal text-[#2E1C2E]/75 hover:text-[#2E1C2E]"
          >
            Pomiń na razie
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
