import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CircleCheck,
  RotateCcw,
  Sparkles,
  Zap,
} from "lucide-react";
import { useState } from "react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Progress } from "~/components/ui/progress";
import { cn } from "~/lib/utils";

import type { LeadershipScenario, ScenarioChoice } from "../quests.data";

interface ScenarioPlayerProps {
  scenario: LeadershipScenario;
  onFinish: (scenario: LeadershipScenario, score: number) => number;
  onBack: () => void;
  onOpenShare: () => void;
}

function getChoiceClasses(choice: ScenarioChoice, isSelected: boolean, hasAnswered: boolean): string {
  if (!hasAnswered) {
    return "border-[#E6D9EA] bg-white text-[#2E1C2E] hover:border-[#6C5CFF] hover:bg-[#F7F4FF]";
  }
  if (!isSelected) {
    return "border-[#EFE4F0] bg-[#FAF6FA] text-[#6B576F] opacity-75";
  }
  if (choice.score === 3) {
    return "border-emerald-400 bg-emerald-50 text-emerald-950 shadow-sm";
  }
  if (choice.score === 2) {
    return "border-[#6C5CFF] bg-[#F3F1FF] text-[#2E1C2E] shadow-sm";
  }
  return "border-[#FFA6CC] bg-[#FFF2F7] text-[#2E1C2E] shadow-sm";
}

function getVerdictBadgeClasses(score: 1 | 2 | 3): string {
  if (score === 3) return "bg-emerald-100 text-emerald-800 border-emerald-300";
  if (score === 2) return "bg-[#6C5CFF]/15 text-[#4636C7] border-[#6C5CFF]/30";
  return "bg-[#FFA6CC]/35 text-[#2E1C2E] border-[#FFA6CC]";
}

export function ScenarioPlayer({
  scenario,
  onFinish,
  onBack,
  onOpenShare,
}: ScenarioPlayerProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<ScenarioChoice | null>(null);
  const [accumulatedScore, setAccumulatedScore] = useState(0);
  const [finishedAwardedXp, setFinishedAwardedXp] = useState<number | null>(null);

  const isCompleted = finishedAwardedXp !== null;
  const currentStep = scenario.steps[stepIndex];
  const progressPercent = isCompleted
    ? 100
    : Math.round(((stepIndex + (selectedChoice ? 1 : 0)) / scenario.steps.length) * 100);

  const handleChoose = (choice: ScenarioChoice) => {
    if (selectedChoice) return;
    setSelectedChoice(choice);
  };

  const handleAdvance = () => {
    if (!selectedChoice) return;
    const nextScore = accumulatedScore + selectedChoice.score;
    setAccumulatedScore(nextScore);
    if (stepIndex < scenario.steps.length - 1) {
      setStepIndex((idx) => idx + 1);
      setSelectedChoice(null);
    } else {
      const awarded = onFinish(scenario, nextScore);
      setFinishedAwardedXp(awarded);
    }
  };

  const handleReplay = () => {
    setStepIndex(0);
    setSelectedChoice(null);
    setAccumulatedScore(0);
    setFinishedAwardedXp(null);
  };

  return (
    <Card className="overflow-hidden border-[#E8DCE8] bg-white shadow-md">
      <div
        className="h-1.5 w-full"
        style={{
          background: "linear-gradient(90deg, #2e1c2e 0%, #6c5cff 55%, #ffa6cc 100%)",
        }}
      />
      <CardHeader className="border-b border-[#F1E7F2] pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="px-2 text-xs font-semibold normal-case tracking-normal text-[#5E4A5E] hover:text-[#2E1C2E]"
          >
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Wróć do wszystkich symulacji
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-[#6C5CFF]/30 bg-[#6C5CFF]/10 text-[#2E1C2E]">
              {scenario.oecdTag}
            </Badge>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#2E1C2E] px-2.5 py-0.5 text-xs font-bold text-[#FFA6CC]">
              <Zap className="h-3 w-3" />+{scenario.xp} XP
            </span>
          </div>
        </div>

        <CardTitle className="mt-2 text-xl font-bold text-[#2E1C2E] md:text-2xl">
          {scenario.title}
        </CardTitle>

        <div className="mt-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5E4A5E]">
            <span>
              {isCompleted
                ? "Symulacja ukończona!"
                : `Krok ${stepIndex + 1} z ${scenario.steps.length}`}
            </span>
            <span className="text-[#6C5CFF]">{progressPercent}%</span>
          </div>
          <Progress
            value={progressPercent}
            className="h-2 bg-[#EFE4F0]"
            indicatorClassName="bg-[#6C5CFF]"
          />
        </div>
      </CardHeader>

      <CardContent className="p-6">
        {isCompleted ? (
          <div className="mx-auto max-w-xl space-y-5 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2E1C2E] via-[#6C5CFF] to-[#FFA6CC] text-white shadow-md">
              <Award className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl font-bold text-[#2E1C2E]">Świetna decyzja liderska!</h3>
              <p className="text-sm text-[#5E4A5E]">
                Twój wynik w symulacji:{" "}
                <span className="font-bold text-[#6C5CFF]">{accumulatedScore} / 9 pkt</span>
                {finishedAwardedXp > 0 && (
                  <span className="ml-2 inline-flex items-center rounded-full bg-[#2E1C2E] px-2.5 py-0.5 text-xs font-bold text-[#FFA6CC]">
                    +{finishedAwardedXp} XP
                  </span>
                )}
              </p>
            </div>

            <div className="rounded-xl border border-[#ECE2EC] bg-[#FAF6FA] p-4 text-left">
              <p className="text-xs font-bold uppercase tracking-wide text-[#6C5CFF]">
                Główny wniosek lidera
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#2E1C2E]">{scenario.takeaway}</p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Button
                type="button"
                onClick={onOpenShare}
                className="rounded-xl bg-[#6C5CFF] px-5 text-sm font-semibold normal-case tracking-normal text-white hover:bg-[#5848E8]"
              >
                <Sparkles className="mr-1.5 h-4 w-4" />
                Pobierz kartę na Stories (PNG)
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleReplay}
                className="rounded-xl border-[#DFD1E4] text-sm font-semibold normal-case tracking-normal text-[#2E1C2E]"
              >
                <RotateCcw className="mr-1.5 h-4 w-4" />
                Zagraj ponownie
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={onBack}
                className="text-sm font-semibold normal-case tracking-normal text-[#5E4A5E]"
              >
                Wybierz kolejną
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-xl border border-[#ECE2EC] bg-[#FAF6FA] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#6C5CFF]">
                Sytuacja
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#2E1C2E] md:text-base">
                {currentStep.situation}
              </p>
            </div>

            <h3 className="text-base font-bold text-[#2E1C2E] md:text-lg">
              {currentStep.question}
            </h3>

            <div className="space-y-3">
              {currentStep.choices.map((choice, idx) => {
                const isSelected = selectedChoice?.id === choice.id;
                const hasAnswered = selectedChoice !== null;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={hasAnswered}
                    onClick={() => handleChoose(choice)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-all disabled:cursor-default",
                      getChoiceClasses(choice, isSelected, hasAnswered),
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                        isSelected
                          ? "bg-[#2E1C2E] text-[#FFA6CC]"
                          : "bg-[#EFE4F0] text-[#5E4A5E]",
                      )}
                    >
                      {isSelected ? <Check className="h-3.5 w-3.5" /> : String.fromCharCode(65 + idx)}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="text-sm font-semibold leading-snug">{choice.label}</p>
                      {isSelected && (
                        <div className="space-y-1.5 pt-1">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold",
                              getVerdictBadgeClasses(choice.score),
                            )}
                          >
                            <CircleCheck className="h-3 w-3" />
                            {choice.verdict} · +{choice.score} pkt
                          </span>
                          <p className="text-xs leading-relaxed text-[#3F2D42]">
                            {choice.feedback}
                          </p>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedChoice && (
              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  onClick={handleAdvance}
                  className="h-10 rounded-xl bg-[#6C5CFF] px-5 text-sm font-semibold normal-case tracking-normal text-white hover:bg-[#5848E8]"
                >
                  {stepIndex < scenario.steps.length - 1
                    ? "Następny krok"
                    : "Zobacz wynik i odbierz XP"}
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
