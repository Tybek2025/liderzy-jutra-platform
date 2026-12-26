import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, Sparkles, Star } from "lucide-react";
import { useState } from "react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Progress } from "~/components/ui/progress";
import { cn } from "~/lib/utils";

import {
  AVAILABILITY_META,
  computeMentorMatch,
  MATCHER_QUESTIONS,
  type MatcherAnswers,
  type MatcherResult,
} from "../mentoring.data";

interface MentorMatcherModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaveRecommendation: (result: MatcherResult) => void;
}

export function MentorMatcherModal({
  open,
  onOpenChange,
  onSaveRecommendation,
}: MentorMatcherModalProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<MatcherAnswers>({});
  const [result, setResult] = useState<MatcherResult | null>(null);
  const [saved, setSaved] = useState(false);

  const totalSteps = MATCHER_QUESTIONS.length;
  const currentQuestion = MATCHER_QUESTIONS[stepIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const progressValue = result ? 100 : Math.round(((stepIndex + (currentAnswer ? 1 : 0)) / totalSteps) * 100);

  const handleSelectOption = (questionId: keyof MatcherAnswers, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    if (!currentQuestion || !currentAnswer) return;
    if (stepIndex < totalSteps - 1) {
      setStepIndex((prev) => prev + 1);
    } else {
      setResult(computeMentorMatch(answers));
      setSaved(false);
    }
  };

  const handleBack = () => {
    if (result) {
      setResult(null);
      setSaved(false);
      return;
    }
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleReset = () => {
    setStepIndex(0);
    setAnswers({});
    setResult(null);
    setSaved(false);
  };

  const handleSave = () => {
    if (!result) return;
    onSaveRecommendation(result);
    setSaved(true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-[#E9DDF0] bg-[#FAF6FA] p-0 sm:max-w-2xl">
        <div
          className="rounded-t-lg px-6 pb-5 pt-6 text-white"
          style={{
            background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
          }}
        >
          <DialogHeader className="text-left">
            <div className="mb-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#FFA6CC]/20 px-3 py-1 text-xs font-semibold text-[#FFA6CC]">
              <Sparkles className="size-3.5" />
              Inteligentne dopasowanie • 60 sekund
            </div>
            <DialogTitle className="text-xl font-bold text-white sm:text-2xl">
              {result ? "Twoja rekomendacja mentoringowa" : "Dobierz program i mentora"}
            </DialogTitle>
            <DialogDescription className="text-sm text-white/80">
              {result
                ? "Oto ścieżka oraz dwójka mentorów najlepiej dopasowanych do Twoich odpowiedzi."
                : "Odpowiedz na 3 krótkie pytania, a wskażemy najlepszy program i mentorów dla Ciebie."}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium text-white/80">
              <span>{result ? "Dopasowanie gotowe!" : currentQuestion?.stepLabel}</span>
              <span>{progressValue}%</span>
            </div>
            <Progress
              value={progressValue}
              className="h-2 bg-white/15"
              indicatorClassName="bg-[#FFA6CC] transition-all duration-300"
            />
          </div>
        </div>

        <div className="p-6">
          {!result && currentQuestion ? (
            <div className="space-y-5">
              <div>
                <h3 className="text-lg font-semibold text-[#2E1C2E]">{currentQuestion.question}</h3>
                <p className="mt-1 text-sm text-[#5D4A62]">{currentQuestion.helper}</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {currentQuestion.options.map((option) => {
                  const isSelected = currentAnswer === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelectOption(currentQuestion.id, option.value)}
                      className={cn(
                        "group flex flex-col items-start rounded-xl border-2 bg-white p-4 text-left transition-all",
                        isSelected
                          ? "border-[#6C5CFF] bg-[#6C5CFF]/[0.05] shadow-sm"
                          : "border-[#E9DDF0] hover:border-[#6C5CFF]/50 hover:bg-white",
                      )}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#2E1C2E]">{option.label}</span>
                        <span
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                            isSelected
                              ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                              : "border-[#CBBCD2]",
                          )}
                        >
                          {isSelected && <CheckCircle2 className="size-3.5" />}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5D4A62]">
                        {option.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-t border-[#E9DDF0] pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleBack}
                  disabled={stepIndex === 0}
                  className="gap-1.5 normal-case tracking-normal text-[#5D4A62]"
                >
                  <ArrowLeft className="size-4" />
                  Wstecz
                </Button>

                <Button
                  type="button"
                  onClick={handleNext}
                  disabled={!currentAnswer}
                  className="gap-1.5 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
                >
                  {stepIndex === totalSteps - 1 ? "Pokaż rekomendację" : "Następne pytanie"}
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>
          ) : result ? (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#6C5CFF]/30 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge className="border-0 bg-[#6C5CFF]/10 text-[#3C22A9]">
                    Najlepszy program dla Ciebie
                  </Badge>
                  <span className="rounded-full bg-[#FFA6CC]/25 px-3 py-1 text-xs font-bold text-[#2E1C2E]">
                    {result.matchPercentage}% dopasowania
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-bold text-[#2E1C2E]">{result.program.title}</h3>
                <p className="mt-1 text-sm text-[#5D4A62]">{result.rationale}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#2E1C2E]">
                  <span className="rounded-md bg-[#FAF6FA] px-2.5 py-1 font-medium">
                    {result.program.durationLabel}
                  </span>
                  <span className="rounded-md bg-[#FAF6FA] px-2.5 py-1 font-medium">
                    {result.program.cadence}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <h4 className="text-sm font-semibold text-[#2E1C2E]">
                  Rekomendowani mentorzy (Top 2)
                </h4>
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.mentors.map((mentor) => {
                    const availability = AVAILABILITY_META[mentor.availability];
                    return (
                      <div
                        key={mentor.id}
                        className="rounded-xl border border-[#E9DDF0] bg-white p-4"
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className="flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                            style={{ background: mentor.avatarGradient }}
                          >
                            {mentor.initials}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#2E1C2E]">
                              {mentor.name}
                            </p>
                            <p className="truncate text-xs text-[#5D4A62]">{mentor.role}</p>
                            <div className="mt-1.5 flex items-center gap-2 text-xs">
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium",
                                  availability.badgeClass,
                                )}
                              >
                                <span
                                  className={cn("size-1.5 rounded-full", availability.dotClass)}
                                />
                                {availability.label}
                              </span>
                              <span className="inline-flex items-center gap-0.5 font-medium text-[#2E1C2E]">
                                <Star className="size-3 fill-amber-400 text-amber-400" />
                                {mentor.rating.toFixed(1)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <p className="mt-2.5 line-clamp-2 text-xs text-[#5D4A62]">
                          {mentor.specialties.join(" • ")}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-[#FFA6CC]/50 bg-[#FFA6CC]/10 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#2E1C2E]">
                  Twój pierwszy krok przed sesją
                </p>
                <p className="mt-1 text-sm text-[#2E1C2E]">{result.starterAction}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E9DDF0] pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleReset}
                  className="gap-1.5 normal-case tracking-normal text-[#5D4A62]"
                >
                  <RotateCcw className="size-4" />
                  Dopasuj ponownie
                </Button>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    className="border-[#D8C7E2] normal-case tracking-normal text-[#2E1C2E]"
                  >
                    Zmień odpowiedzi
                  </Button>
                  <Button
                    type="button"
                    onClick={handleSave}
                    className={cn(
                      "gap-1.5 normal-case tracking-normal text-white",
                      saved
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-[#6C5CFF] hover:bg-[#5A49F5]",
                    )}
                  >
                    <CheckCircle2 className="size-4" />
                    {saved
                      ? "Zapisano w moim planie!"
                      : "Zapisz w moim planie mentoringowym"}
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
