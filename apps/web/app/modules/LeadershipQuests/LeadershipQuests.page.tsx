import { Link } from "@remix-run/react";
import {
  ArrowRight,
  CircleCheck,
  Clock,
  Compass,
  Flame,
  Shield,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { PageWrapper } from "~/components/PageWrapper";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { cn } from "~/lib/utils";
import { setPageTitle } from "~/utils/setPageTitle";

import { ScenarioPlayer } from "./components/ScenarioPlayer";
import { ShareQuestCard } from "./components/ShareQuestCard";
import {
  DEFAULT_QUESTS_STATE,
  LEADERSHIP_SCENARIOS,
  QUEST_CATEGORIES,
  activateStreakFreeze,
  applyQuestCompletion,
  getQuestRank,
  readQuestsState,
  writeQuestsState,
} from "./quests.data";

import type { MetaFunction } from "@remix-run/react";
import type { LeadershipScenario, QuestCategory, QuestsState } from "./quests.data";

type QuestsTab = "scenarios" | "share";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.quests");

function getDifficultyStyle(difficulty: LeadershipScenario["difficulty"]): string {
  if (difficulty === "Łatwa") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (difficulty === "Średnia") return "border-[#6C5CFF]/25 bg-[#6C5CFF]/10 text-[#4D3DD1]";
  return "border-[#FFA6CC]/70 bg-[#FFA6CC]/25 text-[#2E1C2E]";
}

export default function LeadershipQuestsPage() {
  const [activeTab, setActiveTab] = useState<QuestsTab>("scenarios");
  const [categoryFilter, setCategoryFilter] = useState<QuestCategory | "all">("all");
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [state, setState] = useState<QuestsState>(() => ({ ...DEFAULT_QUESTS_STATE }));
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setState(readQuestsState());
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    writeQuestsState(state);
  }, [state, isHydrated]);

  const activeScenario = useMemo(
    () => LEADERSHIP_SCENARIOS.find((item) => item.id === activeScenarioId) ?? null,
    [activeScenarioId],
  );

  const visibleScenarios = useMemo(
    () =>
      categoryFilter === "all"
        ? LEADERSHIP_SCENARIOS
        : LEADERSHIP_SCENARIOS.filter((item) => item.category === categoryFilter),
    [categoryFilter],
  );

  const rank = useMemo(() => getQuestRank(state.totalXp), [state.totalXp]);

  const handleFinishScenario = useCallback(
    (scenario: LeadershipScenario, score: number): number => {
      const result = applyQuestCompletion(state, scenario, score);
      setState(result.nextState);
      return result.awardedXp;
    },
    [state],
  );

  const handleActivateFreeze = () => {
    setState((prev) => activateStreakFreeze(prev));
  };

  const breadcrumbs = [
    { title: "Liderzy Jutra", href: "/dashboard" },
    { title: "Symulacje Lidera & Streak", href: "/quests" },
  ];

  return (
    <PageWrapper
      breadcrumbs={breadcrumbs}
      wrapperClassName="min-h-full bg-[#FAF6FA]"
      className="mx-auto max-w-7xl space-y-6 pb-12"
    >
      <section
        className="relative overflow-hidden rounded-2xl p-6 text-white shadow-lg md:p-8"
        style={{
          background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#6C5CFF]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-20 h-56 w-56 rounded-full bg-[#FFA6CC]/20 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFA6CC]/45 bg-[#FFA6CC]/15 px-3 py-1 text-xs font-semibold text-[#FFD2E6]">
              <Sparkles className="h-3.5 w-3.5 text-[#FFA6CC]" />
              Symulacje Lidera · 3 min dziennie
            </span>
            <h1 className="text-2xl font-bold tracking-tight md:text-4xl">
              Trenuj prawdziwe decyzje liderskie zamiast suchych wykładów
            </h1>
            <p className="text-sm leading-relaxed text-white/85 md:text-base">
              Każda symulacja to 3 realne wybory, natychmiastowy feedback i Quest XP. Masz tydzień
              sprawdzianów? Użyj darmowego Streak Freeze raz w tygodniu!
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button
                type="button"
                disabled={state.freezeUsedThisWeek}
                onClick={handleActivateFreeze}
                className="h-10 rounded-xl border border-[#FFA6CC]/45 bg-white/10 px-4 text-xs font-semibold normal-case tracking-normal text-white hover:bg-white/20 disabled:opacity-60"
              >
                <Shield className="mr-1.5 h-4 w-4 text-[#FFA6CC]" />
                {state.freezeUsedThisWeek
                  ? "Streak Freeze użyty w tym tygodniu"
                  : "Aktywuj Streak Freeze (1/tydzień)"}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_1fr_1.45fr] lg:w-[500px] lg:shrink-0">
            <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-[#FFA6CC]">
                <Flame className="h-3 w-3" />
                Streak
              </p>
              <p className="mt-1 whitespace-nowrap text-xl font-bold">
                {state.streakDays} {state.streakDays === 1 ? "dzień" : "dni"}
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-[#FFA6CC]">
                <Zap className="h-3 w-3" />
                Quest XP
              </p>
              <p className="mt-1 text-xl font-bold">{state.totalXp}</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-[#FFA6CC]">
                <Trophy className="h-3 w-3" />
                Ukończone
              </p>
              <p className="mt-1 text-xl font-bold">
                {state.completedIds.length}/{LEADERSHIP_SCENARIOS.length}
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#FFA6CC]">
                Ranga
              </p>
              <p className="mt-1 whitespace-normal text-sm font-bold leading-snug">{rank}</p>
            </div>
          </div>
        </div>
      </section>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as QuestsTab)}
        className="space-y-6"
      >
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1.5 rounded-2xl border border-[#E8DCE8] bg-white p-1.5 shadow-sm sm:max-w-md">
          <TabsTrigger
            value="scenarios"
            className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#4A374C] data-[state=active]:bg-[#6C5CFF] data-[state=active]:text-white data-[state=active]:shadow-sm"
          >
            <Compass className="h-4 w-4" />
            Symulacje ({LEADERSHIP_SCENARIOS.length})
          </TabsTrigger>
          <TabsTrigger
            value="share"
            className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#4A374C] data-[state=active]:bg-[#6C5CFF] data-[state=active]:text-white data-[state=active]:shadow-sm"
          >
            <Sparkles className="h-4 w-4" />
            Karta Stories (PNG)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="scenarios" className="mt-0 space-y-5">
          {activeScenario ? (
            <ScenarioPlayer
              key={activeScenario.id}
              scenario={activeScenario}
              onFinish={handleFinishScenario}
              onBack={() => setActiveScenarioId(null)}
              onOpenShare={() => {
                setActiveScenarioId(null);
                setActiveTab("share");
              }}
            />
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCategoryFilter("all")}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                    categoryFilter === "all"
                      ? "border-[#2E1C2E] bg-[#2E1C2E] text-white"
                      : "border-[#DFD1E4] bg-white text-[#2E1C2E] hover:border-[#6C5CFF]",
                  )}
                >
                  Wszystkie ({LEADERSHIP_SCENARIOS.length})
                </button>
                {QUEST_CATEGORIES.map((category) => {
                  const isActive = categoryFilter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setCategoryFilter(category)}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                        isActive
                          ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                          : "border-[#DFD1E4] bg-white text-[#2E1C2E] hover:border-[#6C5CFF]",
                      )}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {visibleScenarios.map((scenario) => {
                  const isDone = state.completedIds.includes(scenario.id);
                  const bestScore = state.bestScores[scenario.id];
                  return (
                    <Card
                      key={scenario.id}
                      className={cn(
                        "flex flex-col border transition-all",
                        isDone
                          ? "border-emerald-200 bg-emerald-50/35 shadow-sm"
                          : "border-[#E8DCE8] bg-white shadow-sm hover:border-[#6C5CFF]/50",
                      )}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge className="border-[#6C5CFF]/25 bg-[#6C5CFF]/10 text-[#2E1C2E]">
                            {scenario.category}
                          </Badge>
                          <span
                            className={cn(
                              "rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                              getDifficultyStyle(scenario.difficulty),
                            )}
                          >
                            {scenario.difficulty}
                          </span>
                        </div>
                        <CardTitle className="mt-2 text-lg font-bold leading-snug text-[#2E1C2E]">
                          {scenario.title}
                        </CardTitle>
                        <CardDescription className="text-xs font-medium text-[#6C5CFF]">
                          {scenario.oecdTag}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="flex flex-1 flex-col justify-between gap-4">
                        <p className="text-sm leading-relaxed text-[#4A374C]">{scenario.teaser}</p>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-xs text-[#5E4A5E]">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {scenario.duration} · 3 kroki
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#2E1C2E] px-2.5 py-0.5 font-bold text-[#FFA6CC]">
                              <Zap className="h-3 w-3" />+{scenario.xp} XP
                            </span>
                          </div>

                          {isDone && (
                            <p className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                              <CircleCheck className="h-4 w-4" />
                              Ukończone · najlepszy wynik: {bestScore ?? 0}/9 pkt
                            </p>
                          )}

                          <Button
                            type="button"
                            onClick={() => setActiveScenarioId(scenario.id)}
                            className={cn(
                              "w-full rounded-xl normal-case tracking-normal",
                              isDone
                                ? "border border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50"
                                : "bg-[#6C5CFF] text-white hover:bg-[#5848E8]",
                            )}
                          >
                            {isDone ? "Zagraj ponownie" : "Rozpocznij symulację"}
                            <ArrowRight className="ml-1.5 h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="share" className="mt-0">
          <ShareQuestCard state={state} />
        </TabsContent>
      </Tabs>

      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8DCE8] bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-[#2E1C2E]">
            Przenieś decyzje z symulacji do prawdziwego projektu
          </h2>
          <p className="mt-0.5 text-sm text-[#5E4A5E]">
            Uzupełnij kanwę w Focus Lab albo sprawdź postępy w swoim Paszporcie Lidera.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            asChild
            size="sm"
            variant="secondary"
            className="border-[#DFD1E4] text-[#2E1C2E] normal-case tracking-normal"
          >
            <Link to="/focus-lab">Focus Lab &amp; Kanwa</Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="bg-[#2E1C2E] text-white normal-case tracking-normal hover:bg-[#3A2046]"
          >
            <Link to="/portfolio">
              Paszport Lidera
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </PageWrapper>
  );
}
