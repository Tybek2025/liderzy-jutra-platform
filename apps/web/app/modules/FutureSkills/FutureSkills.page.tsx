import { Link } from "@remix-run/react";
import {
  ArrowRight,
  BookOpen,
  Compass,
  ExternalLink,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { PageWrapper } from "~/components/PageWrapper";
import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { setPageTitle } from "~/utils/setPageTitle";

import { FutureSkillsRadar } from "./components/FutureSkillsRadar";
import { MicroChallengesBoard } from "./components/MicroChallengesBoard";
import { TeenBondZone } from "./components/TeenBondZone";
import {
  DEFAULT_CHALLENGES_STATE,
  DEFAULT_MOTIVATOR_ORDER,
  DEFAULT_SKILL_SCORES,
  FUTURE_SKILLS,
  MICRO_CHALLENGES,
  TEENBOND_URL,
  getLevelInfo,
  getMotivatorById,
  readChallengesState,
  readMotivatorOrder,
  readSkillScores,
  writeChallengesState,
  writeMotivatorOrder,
  writeSkillScores,
} from "./futureSkills.data";

import type { MetaFunction } from "@remix-run/react";
import type {
  FutureSkillId,
  MicroChallengesState,
  MotivatorId,
  SkillScores,
} from "./futureSkills.data";

type FutureSkillsTab = "compass" | "teenbond" | "challenges";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.futureSkills");

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function FutureSkillsPage() {
  const [activeTab, setActiveTab] = useState<FutureSkillsTab>("compass");
  const [scores, setScores] = useState<SkillScores>(() => ({ ...DEFAULT_SKILL_SCORES }));
  const [motivatorOrder, setMotivatorOrder] = useState<MotivatorId[]>(() => [
    ...DEFAULT_MOTIVATOR_ORDER,
  ]);
  const [challengesState, setChallengesState] = useState<MicroChallengesState>(() => ({
    ...DEFAULT_CHALLENGES_STATE,
  }));
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setScores(readSkillScores());
    setMotivatorOrder(readMotivatorOrder());
    setChallengesState(readChallengesState());
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    writeSkillScores(scores);
  }, [scores, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    writeMotivatorOrder(motivatorOrder);
  }, [motivatorOrder, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    writeChallengesState(challengesState);
  }, [challengesState, isHydrated]);

  const averageScore = useMemo(() => {
    const total = FUTURE_SKILLS.reduce((sum, skill) => sum + scores[skill.id], 0);
    return total / FUTURE_SKILLS.length;
  }, [scores]);

  const topMotivator = useMemo(() => getMotivatorById(motivatorOrder[0]), [motivatorOrder]);

  const totalXp = useMemo(
    () =>
      MICRO_CHALLENGES.reduce(
        (sum, item) => (challengesState.completedIds.includes(item.id) ? sum + item.xp : sum),
        0,
      ),
    [challengesState.completedIds],
  );

  const levelInfo = useMemo(() => getLevelInfo(totalXp), [totalXp]);

  const handleChangeScore = (skillId: FutureSkillId, value: number) => {
    const clamped = Math.min(5, Math.max(1, Math.round(value)));
    setScores((prev) => ({ ...prev, [skillId]: clamped }));
  };

  const handleResetScores = () => {
    setScores({ ...DEFAULT_SKILL_SCORES });
  };

  const handleMoveMotivator = (index: number, direction: "up" | "down") => {
    setMotivatorOrder((prev) => {
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const next = [...prev];
      const temp = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = temp;
      return next;
    });
  };

  const handlePromoteToTop = (index: number) => {
    setMotivatorOrder((prev) => {
      if (index <= 0 || index >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.unshift(moved);
      return next;
    });
  };

  const handleResetMotivators = () => {
    setMotivatorOrder([...DEFAULT_MOTIVATOR_ORDER]);
  };

  const handleToggleChallenge = (challengeId: string) => {
    setChallengesState((prev) => {
      const alreadyDone = prev.completedIds.includes(challengeId);
      if (alreadyDone) {
        return {
          ...prev,
          completedIds: prev.completedIds.filter((id) => id !== challengeId),
        };
      }
      const today = getTodayIso();
      const nextStreak = prev.lastCompletedDate === today ? prev.streakDays : prev.streakDays + 1;
      return {
        ...prev,
        completedIds: [...prev.completedIds, challengeId],
        streakDays: Math.max(1, nextStreak),
        lastCompletedDate: today,
      };
    });
  };

  const handleUpdateReflection = (challengeId: string, note: string) => {
    setChallengesState((prev) => ({
      ...prev,
      reflections: {
        ...prev.reflections,
        [challengeId]: note,
      },
    }));
  };

  const handleResetWeek = () => {
    setChallengesState({ ...DEFAULT_CHALLENGES_STATE });
  };

  const breadcrumbs = [
    { title: "Liderzy Jutra", href: "/dashboard" },
    { title: "Kompetencje Przyszłości & TeenBond", href: "/future-skills" },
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
          className="pointer-events-none absolute -bottom-20 left-16 h-56 w-56 rounded-full bg-[#FFA6CC]/20 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFA6CC]/45 bg-[#FFA6CC]/15 px-3 py-1 text-xs font-semibold text-[#FFD2E6]">
              <Sparkles className="h-3.5 w-3.5 text-[#FFA6CC]" />
              Kompetencje Przyszłości · OECD 2030 &amp; TeenBond
            </span>
            <h1 className="text-2xl font-bold tracking-tight md:text-4xl">
              Rozwijaj kompetencje przyszłości i buduj silny zespół
            </h1>
            <p className="text-sm leading-relaxed text-white/85 md:text-base">
              Zrób szybką diagnozę 6 kluczowych umiejętności, ułóż swoje Karty Motywatorów z
              TeenBond i zbieraj XP w 10-minutowych wyzwaniach tygodnia.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href={TEENBOND_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#6C5CFF] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5848E8]"
              >
                Otwórz TeenBond
                <ExternalLink className="h-4 w-4" />
              </a>
              <Button
                asChild
                variant="outline-inverse"
                size="sm"
                className="h-10 rounded-xl border-white/30 bg-white/10 px-4 text-sm font-semibold normal-case tracking-normal text-white hover:bg-white/20"
              >
                <Link to="/mentoring">
                  Programy mentoringowe
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:w-[420px] lg:shrink-0">
            <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#FFA6CC]">
                Kompas
              </p>
              <p className="mt-1 text-xl font-bold">{averageScore.toFixed(1)} / 5</p>
              <p className="text-[11px] text-white/75">średnia z 6 osi</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#FFA6CC]">
                TOP 1 motywator
              </p>
              <p className="mt-1 truncate text-base font-bold">{topMotivator.name}</p>
              <p className="text-[11px] text-white/75">{topMotivator.tag}</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#FFA6CC]">
                Poziom
              </p>
              <p className="mt-1 truncate text-base font-bold">{levelInfo.current.name}</p>
              <p className="text-[11px] text-white/75">{totalXp} XP</p>
            </div>
          </div>
        </div>
      </section>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as FutureSkillsTab)}
        className="space-y-6"
      >
        <TabsList className="grid h-auto w-full grid-cols-1 gap-1.5 rounded-2xl border border-[#E8DCE8] bg-white p-1.5 shadow-sm sm:grid-cols-3">
          <TabsTrigger
            value="compass"
            className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#4A374C] data-[state=active]:bg-[#6C5CFF] data-[state=active]:text-white data-[state=active]:shadow-sm"
          >
            <Compass className="h-4 w-4" />
            Kompas Kompetencji
          </TabsTrigger>
          <TabsTrigger
            value="teenbond"
            className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#4A374C] data-[state=active]:bg-[#6C5CFF] data-[state=active]:text-white data-[state=active]:shadow-sm"
          >
            <Users className="h-4 w-4" />
            Strefa TeenBond
          </TabsTrigger>
          <TabsTrigger
            value="challenges"
            className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#4A374C] data-[state=active]:bg-[#6C5CFF] data-[state=active]:text-white data-[state=active]:shadow-sm"
          >
            <Trophy className="h-4 w-4" />
            Mikro-wyzwania &amp; XP
          </TabsTrigger>
        </TabsList>

        <TabsContent value="compass" className="mt-0">
          <FutureSkillsRadar
            scores={scores}
            onChangeScore={handleChangeScore}
            onResetScores={handleResetScores}
            onOpenTeenBondTab={() => setActiveTab("teenbond")}
          />
        </TabsContent>

        <TabsContent value="teenbond" className="mt-0">
          <TeenBondZone
            motivatorOrder={motivatorOrder}
            onMoveMotivator={handleMoveMotivator}
            onPromoteToTop={handlePromoteToTop}
            onResetMotivators={handleResetMotivators}
          />
        </TabsContent>

        <TabsContent value="challenges" className="mt-0">
          <MicroChallengesBoard
            state={challengesState}
            onToggleComplete={handleToggleChallenge}
            onUpdateReflection={handleUpdateReflection}
            onResetWeek={handleResetWeek}
          />
        </TabsContent>
      </Tabs>

      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8DCE8] bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-[#2E1C2E]">
            Chcesz przełożyć diagnozę na konkretny plan rozwoju?
          </h2>
          <p className="mt-0.5 text-sm text-[#5E4A5E]">
            Połącz wyniki z kursami Liderów Jutra i 1:1 mentoringiem z praktykami.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            asChild
            size="sm"
            variant="secondary"
            className="border-[#DFD1E4] text-[#2E1C2E] normal-case tracking-normal"
          >
            <Link to="/courses">
              <BookOpen className="mr-1.5 h-4 w-4 text-[#6C5CFF]" />
              Przeglądaj kursy
            </Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="bg-[#2E1C2E] text-white normal-case tracking-normal hover:bg-[#3A2046]"
          >
            <Link to="/mentoring">
              Przejdź do mentoringu
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </PageWrapper>
  );
}
