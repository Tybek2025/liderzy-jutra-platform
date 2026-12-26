import {
  MICRO_ACTIVITY_META,
  MICRO_ACTIVITY_TYPES,
  validateMicroActivityConfig,
  type MicroActivityConfig,
} from "@repo/shared";
import { AlertCircle, CheckCircle2, Clock, RotateCcw, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";

import { AlwaysSometimesNeverPlayer } from "./players/AlwaysSometimesNeverPlayer";
import { ChatScenarioPlayer } from "./players/ChatScenarioPlayer";
import { ConnectionsMatrixPlayer } from "./players/ConnectionsMatrixPlayer";
import { DilemmaSwipePlayer } from "./players/DilemmaSwipePlayer";
import { DocumentAuditorPlayer } from "./players/DocumentAuditorPlayer";
import { ErrorHunterPlayer } from "./players/ErrorHunterPlayer";
import { FactCheckPlayer } from "./players/FactCheckPlayer";
import { StoryDeckPlayer } from "./players/StoryDeckPlayer";

type MicroActivityPlayerProps = {
  config: unknown;
  isCompleted?: boolean;
  onComplete?: () => void;
  onNext?: () => void;
  isPreview?: boolean;
};

export function MicroActivityPlayer({
  config,
  isCompleted = false,
  onComplete,
  onNext,
  isPreview = false,
}: MicroActivityPlayerProps) {
  const [sessionKey, setSessionKey] = useState(0);
  const [completedSummary, setCompletedSummary] = useState<string | null>(null);

  const validation = useMemo(() => validateMicroActivityConfig(config), [config]);

  if (!validation.valid || !validation.data) {
    return (
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
        <div className="flex items-center gap-2 font-bold">
          <AlertCircle className="size-4 text-amber-600" />
          Nieprawidłowa konfiguracja mikroaktywności
        </div>
        <ul className="mt-2 list-inside list-disc space-y-1 text-xs">
          {validation.errors.map((err, i) => (
            <li key={i}>{err}</li>
          ))}
        </ul>
      </div>
    );
  }

  const data: MicroActivityConfig = validation.data;
  const meta = MICRO_ACTIVITY_META[data.activityType];
  const minutes = data.estimatedMinutes ?? meta.estimatedMinutes;

  const handleFinish = (summary: string) => {
    setCompletedSummary(summary);
    if (!isPreview) {
      onComplete?.();
    }
  };

  const handleRestart = () => {
    setCompletedSummary(null);
    setSessionKey((k) => k + 1);
  };

  return (
    <div className="flex w-full flex-col gap-5">
      {/* Compact youth-friendly editorial header pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E9DDF0] bg-[#FAF6FA] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2E1C2E] px-3 py-1 text-xs font-bold text-[#FFA6CC]">
            <Sparkles className="size-3.5" />
            {meta.shortLabel}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5D4A62]">
            <Clock className="size-3.5" />
            ~{minutes} min
          </span>
          <span className="hidden text-xs text-[#7A6A80] sm:inline">• {meta.tagline}</span>
        </div>
        {(isCompleted || completedSummary) && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="size-3.5" />
            Ukończono
          </span>
        )}
      </div>

      {/* Completion Summary Card */}
      {completedSummary ? (
        <div className="mx-auto flex w-full max-w-[520px] flex-col items-center gap-4 rounded-3xl border border-emerald-200 bg-gradient-to-b from-emerald-50 to-white p-7 text-center shadow-sm">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
            <CheckCircle2 className="size-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-[#2E1C2E]">Aktywność ukończona!</h3>
            <p className="text-sm text-[#433348]">{completedSummary}</p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5DDF5] bg-white px-5 py-2.5 text-sm font-semibold text-[#2E1C2E] hover:bg-[#FAF6FA]"
            >
              <RotateCcw className="size-4" />
              Powtórz
            </button>
            {onNext && !isPreview && (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6C5CFF] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5A49F5]"
              >
                Następna lekcja →
              </button>
            )}
          </div>
        </div>
      ) : (
        <div key={sessionKey}>
          {data.activityType === MICRO_ACTIVITY_TYPES.STORY_DECK && (
            <StoryDeckPlayer config={data} onComplete={handleFinish} />
          )}
          {data.activityType === MICRO_ACTIVITY_TYPES.DILEMMA_SWIPE && (
            <DilemmaSwipePlayer config={data} onComplete={handleFinish} />
          )}
          {data.activityType === MICRO_ACTIVITY_TYPES.CHAT_SCENARIO && (
            <ChatScenarioPlayer config={data} onComplete={handleFinish} />
          )}
          {data.activityType === MICRO_ACTIVITY_TYPES.FACT_CHECK && (
            <FactCheckPlayer config={data} onComplete={handleFinish} />
          )}
          {data.activityType === MICRO_ACTIVITY_TYPES.DOCUMENT_AUDITOR && (
            <DocumentAuditorPlayer config={data} onComplete={handleFinish} />
          )}
          {data.activityType === MICRO_ACTIVITY_TYPES.ERROR_HUNTER && (
            <ErrorHunterPlayer config={data} onComplete={handleFinish} />
          )}
          {data.activityType === MICRO_ACTIVITY_TYPES.CONNECTIONS_MATRIX && (
            <ConnectionsMatrixPlayer config={data} onComplete={handleFinish} />
          )}
          {data.activityType === MICRO_ACTIVITY_TYPES.ALWAYS_SOMETIMES_NEVER && (
            <AlwaysSometimesNeverPlayer config={data} onComplete={handleFinish} />
          )}
        </div>
      )}
    </div>
  );
}
