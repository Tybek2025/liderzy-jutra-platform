import {
  Award,
  ChevronDown,
  ChevronUp,
  Circle,
  CircleCheck,
  Clock,
  Flame,
  RotateCcw,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Progress } from "~/components/ui/progress";
import { cn } from "~/lib/utils";

import {
  FUTURE_SKILLS,
  MICRO_CHALLENGES,
  getLevelInfo,
  getSkillById,
} from "../futureSkills.data";

import type { FutureSkillId, MicroChallengesState } from "../futureSkills.data";

interface MicroChallengesBoardProps {
  state: MicroChallengesState;
  onToggleComplete: (challengeId: string) => void;
  onUpdateReflection: (challengeId: string, note: string) => void;
  onResetWeek: () => void;
}

function getDifficultyClasses(difficulty: "Łatwe" | "Średnie" | "Wyzwanie"): string {
  if (difficulty === "Łatwe") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (difficulty === "Średnie") {
    return "bg-[#6C5CFF]/10 text-[#5242D6] border-[#6C5CFF]/25";
  }
  return "bg-[#FFA6CC]/25 text-[#2E1C2E] border-[#FFA6CC]/70";
}

export function MicroChallengesBoard({
  state,
  onToggleComplete,
  onUpdateReflection,
  onResetWeek,
}: MicroChallengesBoardProps) {
  const [filterSkill, setFilterSkill] = useState<FutureSkillId | "all">("all");
  const [expandedId, setExpandedId] = useState<string | null>(MICRO_CHALLENGES[0].id);

  const totalXp = useMemo(
    () =>
      MICRO_CHALLENGES.reduce(
        (sum, item) => (state.completedIds.includes(item.id) ? sum + item.xp : sum),
        0,
      ),
    [state.completedIds],
  );

  const maxPossibleXp = useMemo(
    () => MICRO_CHALLENGES.reduce((sum, item) => sum + item.xp, 0),
    [],
  );

  const levelInfo = useMemo(() => getLevelInfo(totalXp), [totalXp]);

  const filteredChallenges = useMemo(
    () =>
      filterSkill === "all"
        ? MICRO_CHALLENGES
        : MICRO_CHALLENGES.filter((item) => item.skillId === filterSkill),
    [filterSkill],
  );

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-[#E8DCE8] bg-white shadow-sm">
        <div
          className="h-1.5 w-full"
          style={{
            background: "linear-gradient(90deg, #2e1c2e 0%, #6c5cff 55%, #ffa6cc 100%)",
          }}
        />
        <CardContent className="p-6">
          <div className="grid gap-5 lg:grid-cols-12 lg:items-center">
            <div className="space-y-2 lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border-[#FFA6CC]/60 bg-[#FFA6CC]/25 text-[#2E1C2E]">
                  <Award className="mr-1 h-3.5 w-3.5 text-[#2E1C2E]" />
                  Poziom: {levelInfo.current.name}
                </Badge>
                <span className="text-xs font-medium text-[#5E4A5E]">
                  {levelInfo.current.badgeHint}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-[#2E1C2E]">{totalXp} XP</span>
                <span className="text-sm font-medium text-[#5E4A5E]">/ {maxPossibleXp} XP</span>
              </div>
              <Progress
                value={levelInfo.progressPercent}
                className="h-3 bg-[#EFE4F0]"
                indicatorClassName="bg-[#6C5CFF]"
              />
              <p className="text-xs text-[#5E4A5E]">
                {levelInfo.next
                  ? `Jeszcze ${levelInfo.xpToNext} XP do poziomu „${levelInfo.next.name}”`
                  : "Osiągnięto najwyższy poziom tygodnia!"}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 lg:col-span-7">
              <div className="rounded-xl border border-[#ECE2EC] bg-[#FAF6FA] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5E4A5E]">
                  <Flame className="h-4 w-4 text-[#6C5CFF]" />
                  Seria (Streak)
                </div>
                <p className="mt-1.5 text-xl font-bold text-[#2E1C2E]">
                  {state.streakDays} {state.streakDays === 1 ? "dzień" : "dni"}
                </p>
              </div>
              <div className="rounded-xl border border-[#ECE2EC] bg-[#FAF6FA] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5E4A5E]">
                  <Trophy className="h-4 w-4 text-[#6C5CFF]" />
                  Ukończone
                </div>
                <p className="mt-1.5 text-xl font-bold text-[#2E1C2E]">
                  {state.completedIds.length}/{MICRO_CHALLENGES.length}
                </p>
              </div>
              <div className="flex flex-col justify-between rounded-xl border border-[#ECE2EC] bg-[#FAF6FA] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5E4A5E]">
                  <Sparkles className="h-4 w-4 text-[#6C5CFF]" />
                  Sprint tygodniowy
                </div>
                <button
                  type="button"
                  onClick={onResetWeek}
                  disabled={state.completedIds.length === 0}
                  className="mt-1.5 inline-flex items-center gap-1 text-left text-xs font-semibold text-[#6C5CFF] transition hover:text-[#2E1C2E] disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Wyczyść tydzień
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilterSkill("all")}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
            filterSkill === "all"
              ? "border-[#2E1C2E] bg-[#2E1C2E] text-white"
              : "border-[#DFD1E4] bg-white text-[#2E1C2E] hover:border-[#6C5CFF]",
          )}
        >
          Wszystkie ({MICRO_CHALLENGES.length})
        </button>
        {FUTURE_SKILLS.map((skill) => {
          const isActive = filterSkill === skill.id;
          return (
            <button
              key={skill.id}
              type="button"
              onClick={() => setFilterSkill(skill.id)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                isActive
                  ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                  : "border-[#DFD1E4] bg-white text-[#2E1C2E] hover:border-[#6C5CFF]",
              )}
            >
              {skill.shortLabel}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filteredChallenges.map((challenge) => {
          const skill = getSkillById(challenge.skillId);
          const isCompleted = state.completedIds.includes(challenge.id);
          const isExpanded = expandedId === challenge.id;
          const noteId = `challenge-reflection-${challenge.id}`;
          const noteValue = state.reflections[challenge.id] ?? "";

          return (
            <Card
              key={challenge.id}
              className={cn(
                "flex flex-col border transition-all",
                isCompleted
                  ? "border-emerald-200 bg-emerald-50/35 shadow-sm"
                  : "border-[#E8DCE8] bg-white shadow-sm hover:border-[#6C5CFF]/45",
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge className="border-[#6C5CFF]/25 bg-[#6C5CFF]/10 text-[#2E1C2E]">
                      {skill.shortLabel}
                    </Badge>
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                        getDifficultyClasses(challenge.difficulty),
                      )}
                    >
                      {challenge.difficulty}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5E4A5E]">
                      <Clock className="h-3.5 w-3.5" />
                      {challenge.duration}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#2E1C2E] px-2.5 py-0.5 text-xs font-bold text-[#FFA6CC]">
                      <Zap className="h-3 w-3" />+{challenge.xp} XP
                    </span>
                  </div>
                </div>

                <CardTitle
                  className={cn(
                    "mt-2 text-lg font-bold leading-snug",
                    isCompleted ? "text-emerald-900" : "text-[#2E1C2E]",
                  )}
                >
                  {challenge.title}
                </CardTitle>
                <CardDescription className="text-xs font-medium text-[#6C5CFF]">
                  Powiązanie: {challenge.linkedProgram}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col justify-between gap-4">
                <div className="space-y-3">
                  <p className="text-sm leading-relaxed text-[#4A374C]">{challenge.actionStep}</p>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : challenge.id)}
                    aria-expanded={isExpanded}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#6C5CFF] transition hover:text-[#2E1C2E]"
                  >
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                    Pytanie do refleksji i Twoja notatka
                  </button>

                  {isExpanded && (
                    <div className="space-y-2 rounded-xl border border-[#ECE2EC] bg-[#FAF6FA] p-3">
                      <p className="text-xs font-semibold text-[#2E1C2E]">
                        {challenge.reflectionPrompt}
                      </p>
                      <label htmlFor={noteId} className="sr-only">
                        {challenge.reflectionPrompt}
                      </label>
                      <textarea
                        id={noteId}
                        rows={2}
                        value={noteValue}
                        onChange={(event) => onUpdateReflection(challenge.id, event.target.value)}
                        placeholder="Zapisz krótki wniosek (zostaje tylko w Twojej przeglądarce)..."
                        className="w-full rounded-lg border border-[#DFD1E4] bg-white px-3 py-2 text-xs text-[#2E1C2E] placeholder:text-[#96829B] focus:border-[#6C5CFF] focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
                      />
                    </div>
                  )}
                </div>

                <Button
                  type="button"
                  onClick={() => onToggleComplete(challenge.id)}
                  className={cn(
                    "w-full normal-case tracking-normal",
                    isCompleted
                      ? "border border-emerald-300 bg-white text-emerald-700 hover:bg-emerald-50"
                      : "bg-[#6C5CFF] text-white hover:bg-[#5848E8]",
                  )}
                >
                  {isCompleted ? (
                    <CircleCheck className="mr-1.5 h-4 w-4 text-emerald-600" />
                  ) : (
                    <Circle className="mr-1.5 h-4 w-4" />
                  )}
                  {isCompleted ? "Ukończone — kliknij, by cofnąć" : "Oznacz jako wykonane"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
