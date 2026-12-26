import {
  CircleCheck,
  Clock,
  Coffee,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { cn } from "~/lib/utils";

import { SPRINT_PRESETS, WELLNESS_BREAK_TIPS } from "../focusLab.data";

import type { FocusSprintsState, SprintPreset, SprintPresetId } from "../focusLab.data";

interface PomodoroSprintTimerProps {
  sprintsState: FocusSprintsState;
  onCompleteSprint: (preset: SprintPreset, goal: string) => void;
}

const RING_SIZE = 240;
const RING_STROKE = 12;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function PomodoroSprintTimer({
  sprintsState,
  onCompleteSprint,
}: PomodoroSprintTimerProps) {
  const { t } = useTranslation();
  const [presetId, setPresetId] = useState<SprintPresetId>("deep");
  const [goal, setGoal] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(SPRINT_PRESETS[1].minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [justFinishedLabel, setJustFinishedLabel] = useState<string | null>(null);

  const activePreset = useMemo(
    () => SPRINT_PRESETS.find((item) => item.id === presetId) ?? SPRINT_PRESETS[1],
    [presetId],
  );

  const totalSeconds = activePreset.minutes * 60;
  const progress = Math.min(1, Math.max(0, (totalSeconds - secondsLeft) / totalSeconds));
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setIsRunning(false);
          onCompleteSprint(activePreset, goal.trim() || activePreset.label);
          setJustFinishedLabel(`${activePreset.label} (+${activePreset.xp} XP)`);
          setTipIndex((idx) => (idx + 1) % WELLNESS_BREAK_TIPS.length);
          return activePreset.minutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, activePreset, goal, onCompleteSprint]);

  const handleSelectPreset = (preset: SprintPreset) => {
    setIsRunning(false);
    setPresetId(preset.id);
    setSecondsLeft(preset.minutes * 60);
    setJustFinishedLabel(null);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(activePreset.minutes * 60);
    setJustFinishedLabel(null);
  };

  const handleFinishEarly = () => {
    setIsRunning(false);
    onCompleteSprint(activePreset, goal.trim() || activePreset.label);
    setJustFinishedLabel(`${activePreset.label} (+${activePreset.xp} XP)`);
    setTipIndex((idx) => (idx + 1) % WELLNESS_BREAK_TIPS.length);
    setSecondsLeft(activePreset.minutes * 60);
  };

  const ringAriaLabel = t("focusLab.timer.ringAria", {
    time: formatClock(secondsLeft),
    defaultValue: `Pozostały czas sprintu: ${formatClock(secondsLeft)}`,
  });

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <Card className="overflow-hidden border-[#2E1C2E]/20 bg-[#2E1C2E] text-white shadow-lg xl:col-span-7">
        <CardContent className="relative p-6 md:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#6C5CFF]/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-[#FFA6CC]/15 blur-3xl"
          />

          <div className="relative space-y-6">
            <div className="flex flex-wrap justify-center gap-2">
              {SPRINT_PRESETS.map((preset) => {
                const isActive = preset.id === presetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                      isActive
                        ? "border-[#FFA6CC] bg-[#6C5CFF] text-white shadow-sm"
                        : "border-white/15 bg-white/10 text-white/80 hover:border-white/40 hover:text-white",
                    )}
                  >
                    {preset.label} · {preset.minutes} min
                  </button>
                );
              })}
            </div>

            <div className="mx-auto flex flex-col items-center">
              <div className="relative flex h-[240px] w-[240px] items-center justify-center">
                <svg
                  width={RING_SIZE}
                  height={RING_SIZE}
                  viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                  role="img"
                  aria-label={ringAriaLabel}
                  className="-rotate-90"
                >
                  <defs>
                    <linearGradient id="ljFocusRing" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#6C5CFF" />
                      <stop offset="100%" stopColor="#FFA6CC" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx={RING_SIZE / 2}
                    cy={RING_SIZE / 2}
                    r={RING_RADIUS}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth={RING_STROKE}
                  />
                  <circle
                    cx={RING_SIZE / 2}
                    cy={RING_SIZE / 2}
                    r={RING_RADIUS}
                    fill="none"
                    stroke="url(#ljFocusRing)"
                    strokeWidth={RING_STROKE}
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFA6CC]">
                    {activePreset.isBreak ? (
                      <Coffee className="h-3 w-3" />
                    ) : (
                      <Zap className="h-3 w-3" />
                    )}
                    +{activePreset.xp} XP
                  </span>
                  <span className="mt-2 font-mono text-5xl font-bold tracking-tight text-white">
                    {formatClock(secondsLeft)}
                  </span>
                  <span className="mt-1 text-xs text-white/75">{activePreset.subtitle}</span>
                </div>
              </div>
            </div>

            <div className="mx-auto max-w-md space-y-2">
              <label htmlFor="focus-sprint-goal" className="text-xs font-semibold text-white/80">
                Jedno konkretne zadanie na ten sprint
              </label>
              <input
                id="focus-sprint-goal"
                type="text"
                value={goal}
                onChange={(event) => setGoal(event.target.value)}
                placeholder="Np. napisać szkic problemu w kanwie projektu..."
                className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-[#FFA6CC] focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/40"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button
                type="button"
                onClick={() => {
                  setJustFinishedLabel(null);
                  setIsRunning((prev) => !prev);
                }}
                className="h-11 rounded-xl bg-[#6C5CFF] px-6 text-sm font-semibold normal-case tracking-normal text-white shadow-sm hover:bg-[#5A4AE8]"
              >
                {isRunning ? (
                  <Pause className="mr-2 h-4 w-4" />
                ) : (
                  <Play className="mr-2 h-4 w-4" />
                )}
                {isRunning ? "Pauza" : "Start sprintu"}
              </Button>
              <Button
                type="button"
                variant="outline-inverse"
                onClick={handleReset}
                className="h-11 rounded-xl border-white/25 bg-white/10 px-4 text-sm font-semibold normal-case tracking-normal text-white hover:bg-white/20"
              >
                <RotateCcw className="mr-1.5 h-4 w-4" />
                Reset
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handleFinishEarly}
                className="h-11 rounded-xl px-4 text-xs font-semibold normal-case tracking-normal text-[#FFA6CC] hover:bg-white/10 hover:text-white"
              >
                <CircleCheck className="mr-1.5 h-4 w-4" />
                Zakończ sprint i odbierz XP
              </Button>
            </div>

            {justFinishedLabel && (
              <div className="mx-auto flex max-w-md items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-100">
                <Sparkles className="h-4 w-4 text-[#FFA6CC]" />
                Ukończono: {justFinishedLabel}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6 xl:col-span-5">
        <div className="grid grid-cols-2 gap-3">
          <Card className="border-[#E8DCE8] bg-white shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5E4A5E]">
                <Zap className="h-4 w-4 text-[#6C5CFF]" />
                Focus XP
              </div>
              <p className="mt-1.5 text-2xl font-bold text-[#2E1C2E]">{sprintsState.totalXp}</p>
            </CardContent>
          </Card>
          <Card className="border-[#E8DCE8] bg-white shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5E4A5E]">
                <Clock className="h-4 w-4 text-[#6C5CFF]" />
                Łączne minuty
              </div>
              <p className="mt-1.5 text-2xl font-bold text-[#2E1C2E]">
                {sprintsState.totalMinutes} min
              </p>
            </CardContent>
          </Card>
          <Card className="border-[#E8DCE8] bg-white shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5E4A5E]">
                <CircleCheck className="h-4 w-4 text-[#6C5CFF]" />
                Sprinty
              </div>
              <p className="mt-1.5 text-2xl font-bold text-[#2E1C2E]">
                {sprintsState.history.length}
              </p>
            </CardContent>
          </Card>
          <Card className="border-[#E8DCE8] bg-white shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5E4A5E]">
                <Flame className="h-4 w-4 text-[#6C5CFF]" />
                Seria
              </div>
              <p className="mt-1.5 text-2xl font-bold text-[#2E1C2E]">
                {sprintsState.streakDays} {sprintsState.streakDays === 1 ? "dzień" : "dni"}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-[#FFA6CC]/60 bg-gradient-to-br from-[#FFF4F9] to-white shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <Badge className="border-[#FFA6CC] bg-[#FFA6CC]/30 text-[#2E1C2E]">
                <Coffee className="mr-1 h-3.5 w-3.5" />
                Wskazówka na przerwę
              </Badge>
              <button
                type="button"
                onClick={() => setTipIndex((idx) => (idx + 1) % WELLNESS_BREAK_TIPS.length)}
                className="text-xs font-semibold text-[#6C5CFF] hover:text-[#2E1C2E]"
              >
                Następna
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-[#4A374C]">
              {WELLNESS_BREAK_TIPS[tipIndex]}
            </p>
          </CardContent>
        </Card>

        <Card className="border-[#E8DCE8] bg-white shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold text-[#2E1C2E]">
              Ostatnie sprinty
            </CardTitle>
            <CardDescription className="text-xs text-[#5E4A5E]">
              Historia zapisuje się automatycznie w przeglądarce.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {sprintsState.history.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DFD1E4] bg-[#FAF6FA] px-3 py-4 text-center text-xs text-[#6B576F]">
                Ukończ pierwszy sprint, żeby zobaczyć swoją serię skupienia!
              </p>
            ) : (
              sprintsState.history.slice(0, 5).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#ECE2EC] bg-[#FAF6FA]/70 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#2E1C2E]">{entry.goal}</p>
                    <p className="text-[11px] text-[#6B576F]">
                      {entry.presetLabel} · {entry.minutes} min
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#2E1C2E] px-2.5 py-0.5 text-[11px] font-bold text-[#FFA6CC]">
                    +{entry.xp} XP
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
