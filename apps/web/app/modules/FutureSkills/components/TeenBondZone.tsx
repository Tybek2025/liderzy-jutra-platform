import {
  ArrowDown,
  ArrowUp,
  Check,
  Circle,
  CircleCheck,
  Clock,
  Copy,
  ExternalLink,
  Heart,
  Info,
  LayoutGrid,
  Moon,
  Network,
  RotateCcw,
  Sparkles,
  Users,
  Waves,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Progress } from "~/components/ui/progress";
import { cn } from "~/lib/utils";

import {
  FACILITATOR_CHECKLIST,
  MOTIVATORS,
  TEENBOND_GAMES,
  TEENBOND_URL,
  getMotivatorById,
} from "../futureSkills.data";

import type { MotivatorId, TeenBondGame } from "../futureSkills.data";

interface TeenBondZoneProps {
  motivatorOrder: MotivatorId[];
  onMoveMotivator: (index: number, direction: "up" | "down") => void;
  onPromoteToTop: (index: number) => void;
  onResetMotivators: () => void;
}

function renderGameIcon(gameId: TeenBondGame["id"]) {
  switch (gameId) {
    case "ksiezyc":
      return <Moon className="h-4 w-4" />;
    case "ocean":
      return <Waves className="h-4 w-4" />;
    case "tablica":
      return <LayoutGrid className="h-4 w-4" />;
    case "drzewko":
      return <Network className="h-4 w-4" />;
    default:
      return <Heart className="h-4 w-4" />;
  }
}

export function TeenBondZone({
  motivatorOrder,
  onMoveMotivator,
  onPromoteToTop,
  onResetMotivators,
}: TeenBondZoneProps) {
  const { t } = useTranslation();
  const [selectedGameId, setSelectedGameId] = useState<TeenBondGame["id"]>("ksiezyc");
  const [checkedSteps, setCheckedSteps] = useState<string[]>([]);
  const [copiedTop3, setCopiedTop3] = useState(false);

  const top3 = useMemo(
    () => motivatorOrder.slice(0, 3).map((id) => getMotivatorById(id)),
    [motivatorOrder],
  );

  const selectedGame = useMemo(
    () => TEENBOND_GAMES.find((game) => game.id === selectedGameId) ?? TEENBOND_GAMES[0],
    [selectedGameId],
  );

  const checklistPercent = Math.round((checkedSteps.length / FACILITATOR_CHECKLIST.length) * 100);

  const toggleStep = (stepId: string) => {
    setCheckedSteps((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  };

  const handleCopyTop3 = async () => {
    const message = [
      "Moje TOP 3 Karty Motywatorów (TeenBond x Liderzy Jutra):",
      ...top3.map((card, idx) => `${idx + 1}. ${card.name} — ${card.meaning}`),
      "",
      `Co pomaga mi najlepiej działać w zespole: ${top3[0].teamQuestion}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(message);
      setCopiedTop3(true);
      window.setTimeout(() => setCopiedTop3(false), 2200);
    } catch {
      setCopiedTop3(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        className="relative overflow-hidden rounded-2xl p-6 text-white shadow-md md:p-8"
        style={{
          background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#FFA6CC]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#6C5CFF]/25 blur-3xl"
        />

        <div className="relative grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FFA6CC]/45 bg-[#FFA6CC]/15 px-3 py-1 text-xs font-semibold text-[#FFD2E6]">
              <Users className="h-3.5 w-3.5 text-[#FFA6CC]" />
              Integracja na żywo · teenbond.com
            </div>
            <h2 className="text-2xl font-bold leading-tight md:text-3xl">
              Zespół to więcej niż grupa na czacie
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-white/85 md:text-base">
              TeenBond prowadzi młode zespoły (3+ osoby) przez gry online na Discordzie lub Google
              Meet: Karty Motywatorów, Przetrwanie na Księżycu i Oceanie, wspólną tablicę Teen Board
              oraz Drzewko Relacji dla lidera.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={TEENBOND_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#6C5CFF] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5A4AE8]"
              >
                Otwórz TeenBond na żywo
                <ExternalLink className="h-4 w-4" />
              </a>
              <a
                href={TEENBOND_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <Sparkles className="h-4 w-4 text-[#FFA6CC]" />
                Wypróbuj w demo (bez konta)
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xl font-bold text-[#FFA6CC]">148 badań</p>
              <p className="mt-1 text-xs leading-snug text-white/80">
                Współpraca zamiast rywalizacji wzmacnia relacje i wyniki młodych ludzi (Roseth i in., 2008).
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xl font-bold text-[#FFA6CC]">72 programy</p>
              <p className="mt-1 text-xs leading-snug text-white/80">
                Ćwiczenia w zespole realnie poprawiają współpracę — sam wykład nie wystarcza (McEwan i in., 2017).
              </p>
            </div>
            <div className="col-span-2 flex items-start gap-2 rounded-xl border border-white/10 bg-black/20 px-3.5 py-2.5 text-[11px] text-white/75">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFA6CC]" />
              <span>
                Powyższe metaanalizy dotyczą współpracy zespołowej ogólnie. Sesje live TeenBond
                odbywają się na zewnętrznej platformie teenbond.com — tutaj masz mini-warsztat i
                scenariusz dla lidera.
              </span>
            </div>
          </div>
        </div>
      </div>

      <Card className="border-[#E8DCE8] bg-white shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-bold text-[#2E1C2E]">
            W co zagracie w TeenBond?
          </CardTitle>
          <CardDescription className="text-[#5E4A5E]">
            Wybierz moduł, żeby zobaczyć przebieg ćwiczenia i rozwijane kompetencje.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {TEENBOND_GAMES.map((game) => {
              const isActive = game.id === selectedGameId;
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => setSelectedGameId(game.id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all md:text-sm",
                    isActive
                      ? "border-[#6C5CFF] bg-[#6C5CFF] text-white shadow-sm"
                      : "border-[#E6D9EA] bg-[#FAF6FA] text-[#2E1C2E] hover:border-[#6C5CFF] hover:text-[#6C5CFF]",
                  )}
                >
                  {renderGameIcon(game.id)}
                  {game.title}
                </button>
              );
            })}
          </div>

          <div className="grid gap-4 rounded-xl border border-[#ECE2EC] bg-[#FAF6FA] p-4 md:grid-cols-12 md:items-center">
            <div className="space-y-2 md:col-span-9">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border-[#FFA6CC]/60 bg-[#FFA6CC]/25 text-[#2E1C2E]">
                  {selectedGame.badge}
                </Badge>
                <Badge className="border-[#6C5CFF]/25 bg-white text-[#6C5CFF]">
                  {selectedGame.skillTag}
                </Badge>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5E4A5E]">
                  <Clock className="h-3.5 w-3.5" />
                  {selectedGame.duration}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5E4A5E]">
                  <Users className="h-3.5 w-3.5" />
                  {selectedGame.players}
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#2E1C2E]">{selectedGame.title}</h3>
              <p className="text-sm font-medium text-[#3F2D42]">{selectedGame.summary}</p>
              <p className="text-sm leading-relaxed text-[#5E4A5E]">{selectedGame.details}</p>
            </div>
            <div className="md:col-span-3 md:text-right">
              <a
                href={TEENBOND_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2E1C2E] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3A2046]"
              >
                Zagraj na teenbond.com
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="border-[#E8DCE8] bg-white shadow-sm xl:col-span-7">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Badge className="mb-2 border-[#FFA6CC]/60 bg-[#FFA6CC]/20 text-[#2E1C2E]">
                  Mini-warsztat TeenBond
                </Badge>
                <CardTitle className="text-xl font-bold text-[#2E1C2E]">
                  Karty Motywatorów (10 kart)
                </CardTitle>
                <CardDescription className="mt-1 text-[#5E4A5E]">
                  Ułóż karty od najważniejszej (#1) do najmniej ważnej (#10) przyciskami góra/dół.
                  Twoje TOP 3 od razu zmieniają podsumowanie lidera!
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onResetMotivators}
                className="text-[#5E4A5E] normal-case tracking-normal"
              >
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                Resetuj kolejność
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-2.5">
            {motivatorOrder.map((id, index) => {
              const card = MOTIVATORS.find((item) => item.id === id) ?? MOTIVATORS[0];
              const isTopThree = index < 3;
              return (
                <div
                  key={card.id}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-3 transition-all",
                    isTopThree
                      ? "border-[#6C5CFF]/45 bg-gradient-to-r from-[#6C5CFF]/[0.07] via-white to-[#FFA6CC]/[0.12] shadow-sm"
                      : "border-[#ECE2EC] bg-[#FAF6FA]/60",
                  )}
                >
                  <div
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
                      isTopThree
                        ? "bg-[#2E1C2E] text-[#FFA6CC]"
                        : "border border-[#DFD1E4] bg-white text-[#5E4A5E]",
                    )}
                  >
                    #{index + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#2E1C2E]">{card.name}</span>
                      <span
                        className="rounded-md px-2 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor: isTopThree ? "#FFA6CC44" : "#EFE4F0",
                          color: "#2E1C2E",
                        }}
                      >
                        {isTopThree ? `TOP ${index + 1} · ${card.tag}` : card.tag}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-snug text-[#5E4A5E]">{card.meaning}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {!isTopThree && (
                      <button
                        type="button"
                        onClick={() => onPromoteToTop(index)}
                        aria-label={t("futureSkills.teenbond.promoteAria", {
                          name: card.name,
                          defaultValue: `Przenieś kartę ${card.name} na pierwszą pozycję`,
                        })}
                        className="hidden rounded-lg border border-[#E2D4E6] bg-white px-2 py-1 text-[11px] font-semibold text-[#6C5CFF] transition hover:border-[#6C5CFF] hover:bg-[#6C5CFF]/10 sm:inline-flex"
                      >
                        Na #1
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => onMoveMotivator(index, "up")}
                      aria-label={t("futureSkills.teenbond.moveUpAria", {
                        name: card.name,
                        defaultValue: `Przesuń kartę ${card.name} wyżej`,
                      })}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DFD1E4] bg-white text-[#2E1C2E] transition hover:border-[#6C5CFF] hover:text-[#6C5CFF] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === motivatorOrder.length - 1}
                      onClick={() => onMoveMotivator(index, "down")}
                      aria-label={t("futureSkills.teenbond.moveDownAria", {
                        name: card.name,
                        defaultValue: `Przesuń kartę ${card.name} niżej`,
                      })}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DFD1E4] bg-white text-[#2E1C2E] transition hover:border-[#6C5CFF] hover:text-[#6C5CFF] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="space-y-6 xl:col-span-5">
          <Card className="border-[#6C5CFF]/35 bg-gradient-to-br from-[#F7F4FF] via-white to-[#FFF4F9] shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <Badge className="border-[#6C5CFF]/35 bg-[#6C5CFF]/15 text-[#2E1C2E]">
                  <Sparkles className="mr-1 h-3.5 w-3.5 text-[#6C5CFF]" />
                  Twój profil lidera
                </Badge>
                <span className="text-[11px] font-semibold text-[#6C5CFF]">Zapisano lokalnie</span>
              </div>
              <CardTitle className="mt-2 text-lg font-bold text-[#2E1C2E]">
                Co najbardziej napędza Twoje decyzje?
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {top3.map((card, idx) => (
                <div
                  key={card.id}
                  className="rounded-xl border border-[#EAE0EC] bg-white p-3.5 shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2E1C2E] text-xs font-bold text-[#FFA6CC]">
                      {idx + 1}
                    </span>
                    <span className="text-sm font-bold text-[#2E1C2E]">{card.name}</span>
                    <span className="text-xs text-[#6C5CFF]">· {card.tag}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4F3B50]">
                    {card.leaderInsight}
                  </p>
                  {idx === 0 && (
                    <div className="mt-2 space-y-1.5 border-t border-[#F0E6F2] pt-2 text-xs">
                      <p className="text-[#2E1C2E]">
                        <span className="font-semibold">Pytanie do zespołu: </span>
                        {card.teamQuestion}
                      </p>
                      <p className="text-[#7A5168]">
                        <span className="font-semibold">Na co uważać: </span>
                        {card.demotivatorRisk}
                      </p>
                    </div>
                  )}
                </div>
              ))}

              <Button
                type="button"
                onClick={() => void handleCopyTop3()}
                className="w-full bg-[#6C5CFF] text-white normal-case tracking-normal hover:bg-[#5A4AE8]"
              >
                {copiedTop3 ? (
                  <Check className="mr-1.5 h-4 w-4" />
                ) : (
                  <Copy className="mr-1.5 h-4 w-4" />
                )}
                {copiedTop3 ? "Skopiowano gotową wiadomość!" : "Udostępnij moje TOP 3 zespołowi"}
              </Button>
            </CardContent>
          </Card>

          <Card className="border-[#E8DCE8] bg-white shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg font-bold text-[#2E1C2E]">
                  Przewodnik lidera (20 min)
                </CardTitle>
                <Badge className="border-[#DFD1E4] bg-[#FAF6FA] text-[#2E1C2E]">
                  {checkedSteps.length}/{FACILITATOR_CHECKLIST.length}
                </Badge>
              </div>
              <CardDescription className="text-[#5E4A5E]">
                Gotowa checklista na pierwszą sesję TeenBond w Twojej szkole lub projekcie.
              </CardDescription>
              <Progress
                value={checklistPercent}
                className="mt-2 h-2.5 bg-[#EFE4F0]"
                indicatorClassName="bg-[#6C5CFF]"
              />
            </CardHeader>
            <CardContent className="space-y-2.5">
              {FACILITATOR_CHECKLIST.map((step) => {
                const isDone = checkedSteps.includes(step.id);
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    aria-pressed={isDone}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all",
                      isDone
                        ? "border-emerald-200 bg-emerald-50/70"
                        : "border-[#ECE2EC] bg-[#FAF6FA]/60 hover:border-[#6C5CFF]/50",
                    )}
                  >
                    {isDone ? (
                      <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#9B87A1]" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={cn(
                            "text-sm font-bold",
                            isDone ? "text-emerald-900 line-through" : "text-[#2E1C2E]",
                          )}
                        >
                          {step.order}. {step.title}
                        </span>
                        <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-[#6C5CFF] ring-1 ring-[#E8DCE8]">
                          {step.duration}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#5E4A5E]">{step.instruction}</p>
                      <p className="mt-1 text-[11px] italic text-[#6C5CFF]">{step.script}</p>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
