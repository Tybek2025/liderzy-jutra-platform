import { useLocation, useNavigate } from "@remix-run/react";
import {
  Activity,
  Award,
  BookOpen,
  Compass,
  ExternalLink,
  FileText,
  FolderKanban,
  Gift,
  MapPin,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Timer,
  UserCheck,
  Users,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { cn } from "~/lib/utils";

import type { ComponentType, KeyboardEvent as ReactKeyboardEvent } from "react";

export interface CommandQuickJumpProps {
  hideTrigger?: boolean;
}

interface QuickJumpItem {
  id: string;
  label: string;
  description: string;
  href: string;
  keywords: string;
  group: "platform" | "legal";
  external?: boolean;
  icon: ComponentType<{ className?: string }>;
}

const QUICK_JUMP_ITEMS: QuickJumpItem[] = [
  {
    id: "start",
    label: "Jak to działa (Start)",
    description: "30-sekundowy przewodnik po platformie w 4 krokach",
    href: "/start",
    keywords: "start przewodnik pomoc jak to dziala mapa faq",
    group: "platform",
    icon: Compass,
  },
  {
    id: "courses",
    label: "Kursy",
    description: "Przeglądaj wszystkie kursy i ścieżki nauki",
    href: "/courses",
    keywords: "kursy lekcje nauka szkolenia courses",
    group: "platform",
    icon: BookOpen,
  },
  {
    id: "mentoring",
    label: "Programy mentoringowe",
    description: "Katalog mentorów, dopasowanie i dziennik celów",
    href: "/mentoring",
    keywords: "mentoring mentorzy cele sesje programy",
    group: "platform",
    icon: Compass,
  },
  {
    id: "future-skills",
    label: "Kompetencje & TeenBond",
    description: "Kompas kompetencji, karty motywatorów i wyzwania XP",
    href: "/future-skills",
    keywords: "kompetencje teenbond motywatory wyzwania xp radar",
    group: "platform",
    icon: Sparkles,
  },
  {
    id: "focus-lab",
    label: "Focus Lab & Kanwa",
    description: "Timer Pomodoro, kanwa projektu i AI Prompt Kit",
    href: "/focus-lab",
    keywords: "focus lab pomodoro kanwa projekt ai prompt startup",
    group: "platform",
    icon: Timer,
  },
  {
    id: "projects",
    label: "Studio Projektów 30 Dni",
    description: "Plan 30 dni, check-in, heatmapa i case study zespołu",
    href: "/projects",
    keywords: "projekty studio 30 dni heatmapa standup case study zwolnieni",
    group: "platform",
    icon: FolderKanban,
  },
  {
    id: "quests",
    label: "Symulacje Lidera",
    description: "7 scenariuszy decyzyjnych, daily streak i karta Stories PNG",
    href: "/quests",
    keywords: "symulacje quests streak wyzwania scenariusze stories png xp",
    group: "platform",
    icon: Zap,
  },
  {
    id: "portfolio",
    label: "Paszport Lidera",
    description: "Twój certyfikat kompetencji, odznaki i eksport do CV",
    href: "/portfolio",
    keywords: "paszport portfolio certyfikat odznaki cv linkedin",
    group: "platform",
    icon: Award,
  },
  {
    id: "trasa",
    label: "Trasa Liderów Jutra 2027",
    description: "20 miast, harmonogram, odliczanie i kody QR miast",
    href: "/trasa",
    keywords: "trasa 2027 miasta konferencje harmonogram qr",
    group: "platform",
    icon: MapPin,
  },
  {
    id: "badanie",
    label: "Badanie & QR (Civitas)",
    description: "Anonimowa ankieta 27 pytań, wyniki na żywo i tryb projektora",
    href: "/badanie",
    keywords: "badanie ankieta kwestionariusz qr civitas mocek projektor",
    group: "platform",
    icon: QrCode,
  },
  {
    id: "gifty",
    label: "Gifty i Kody Partnerów",
    description: "Bonusy od partnerów Trasy 2027 (Calmsie, Founders Path, Kogito, SuperMemo, TeenBond)",
    href: "/gifty",
    keywords: "gifty kody partnerzy rabaty calmsie supermemo kogito founder teenbond",
    group: "platform",
    icon: Gift,
  },
  {
    id: "statystyki",
    label: "Statystyki Live",
    description: "Puls platformy na żywo, aktywni użytkownicy i wykresy",
    href: "/statystyki",
    keywords: "statystyki live online aktywni wykresy recharts pulse",
    group: "platform",
    icon: Activity,
  },
  {
    id: "teenbond-live",
    label: "TeenBond Live",
    description: "Otwórz platformę zespołową teenbond.com",
    href: "https://teenbond.com",
    keywords: "teenbond live gry zespołowe relacje external",
    group: "platform",
    external: true,
    icon: Users,
  },
  {
    id: "terms",
    label: "Regulamin",
    description: "Zasady korzystania z platformy (UŚUDE, 16+)",
    href: "/legal/regulamin",
    keywords: "regulamin legal warunki 16+ usude",
    group: "legal",
    icon: FileText,
  },
  {
    id: "privacy",
    label: "Polityka Prywatności (RODO)",
    description: "Ochrona danych, prawa użytkownika i cookies",
    href: "/legal/polityka-prywatnosci",
    keywords: "polityka prywatnosci rodo cookies uodo dane",
    group: "legal",
    icon: ShieldCheck,
  },
  {
    id: "parental-consent",
    label: "Zgoda rodzica (<16)",
    description: "Generator zgody art. 8 RODO i strefa zaufania dla rodziców",
    href: "/legal/zgoda-rodzica",
    keywords: "zgoda rodzica opiekuna 16 art 8 rodo nauczyciel zaufanie",
    group: "legal",
    icon: UserCheck,
  },
];

function isRestrictedPath(pathname: string): boolean {
  return pathname.startsWith("/auth") || pathname.startsWith("/legal");
}

export function CommandQuickJump({ hideTrigger = false }: CommandQuickJumpProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const hidden = isRestrictedPath(pathname);

  const filteredItems = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return QUICK_JUMP_ITEMS;

    return QUICK_JUMP_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(trimmed) ||
        item.description.toLowerCase().includes(trimmed) ||
        item.keywords.toLowerCase().includes(trimmed),
    );
  }, [query]);

  useEffect(() => {
    if (hidden) return;

    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, [hidden]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (hidden) {
    return null;
  }

  const executeItem = (item: QuickJumpItem) => {
    setOpen(false);
    if (item.external) {
      window.open(item.href, "_blank", "noopener,noreferrer");
      return;
    }

    navigate(item.href);
  };

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filteredItems.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filteredItems.length === 0) return;
      setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const target = filteredItems[activeIndex];
      if (target) {
        executeItem(target);
      }
    }
  };

  return (
    <>
      {!hideTrigger && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          data-testid="command-quick-jump-trigger"
          aria-label={t("youthUx.quickJump.triggerAria", {
            defaultValue: "Otwórz szybkie wyszukiwanie (Ctrl+K)",
          })}
          className="fixed bottom-4 right-4 z-30 hidden items-center gap-2 rounded-full border border-[#6C5CFF]/35 bg-[#2E1C2E]/95 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:border-[#FFA6CC]/60 hover:bg-[#3A2046] md:flex print:hidden"
        >
          <Search className="size-3.5 text-[#FFA6CC]" />
          <span>Szybki skok</span>
          <kbd className="rounded-md border border-white/20 bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-white/90">
            Ctrl K
          </kbd>
        </button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-w-lg gap-0 overflow-hidden border-[#2E1C2E]/15 bg-white p-0 shadow-2xl"
          data-testid="command-quick-jump-dialog"
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Szybka nawigacja po platformie Liderzy Jutra</DialogTitle>
            <DialogDescription>
              Wpisz nazwę modułu lub dokumentu i użyj strzałek oraz Enter, aby przejść.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-3 border-b border-[#2E1C2E]/10 px-4 py-3">
            <Search className="size-4 shrink-0 text-[#6C5CFF]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder={t("youthUx.quickJump.placeholder", {
                defaultValue: "Dokąd chcesz przejść? (np. mentoring, focus, paszport)...",
              })}
              aria-label={t("youthUx.quickJump.inputAria", {
                defaultValue: "Szukaj strony lub dokumentu",
              })}
              data-testid="command-quick-jump-input"
              className="w-full bg-transparent text-sm text-[#2E1C2E] placeholder:text-[#2E1C2E]/45 focus:outline-none"
            />
          </div>

          <div
            role="listbox"
            aria-label={t("youthUx.quickJump.listAria", {
              defaultValue: "Dostępne skróty nawigacyjne",
            })}
            className="max-h-80 overflow-y-auto p-2"
          >
            {filteredItems.length === 0 ? (
              <div className="px-3 py-8 text-center text-xs text-[#2E1C2E]/60">
                Brak pasujących sekcji dla „{query}”. Spróbuj np. „mentoring”, „teenbond” lub
                „rodo”.
              </div>
            ) : (
              filteredItems.map((item, index) => {
                const IconComponent = item.icon;
                const isSelected = index === activeIndex;

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => executeItem(item)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition",
                      isSelected
                        ? "bg-[#F7F5FF] text-[#2E1C2E] ring-1 ring-[#6C5CFF]/25"
                        : "text-[#2E1C2E]/85 hover:bg-[#FAF6FA]",
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-xl transition",
                        isSelected
                          ? "bg-[#6C5CFF] text-white"
                          : "bg-[#2E1C2E]/5 text-[#6C5CFF]",
                      )}
                    >
                      <IconComponent className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-semibold text-[#2E1C2E]">
                          {item.label}
                        </span>
                        {item.external && (
                          <ExternalLink className="size-3 shrink-0 text-[#6C5CFF]" />
                        )}
                      </div>
                      <p className="truncate text-xs text-[#2E1C2E]/65">{item.description}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#FAF6FA] px-2 py-0.5 text-[10px] font-semibold text-[#2E1C2E]/55">
                      {item.group === "legal" ? "Prawo" : "Moduł"}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[#2E1C2E]/10 bg-[#FAF6FA] px-4 py-2 text-[11px] text-[#2E1C2E]/60">
            <span>↑↓ nawigacja • Enter otwórz • Esc zamknij</span>
            <span className="font-semibold text-[#6C5CFF]">Liderzy Jutra</span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
