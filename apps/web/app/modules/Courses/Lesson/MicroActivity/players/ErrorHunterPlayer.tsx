import { CheckCircle2, Lightbulb, SearchCheck } from "lucide-react";
import { useState } from "react";

import { cn } from "~/lib/utils";

import type { ErrorHunterConfig } from "@repo/shared";

type Props = {
  config: ErrorHunterConfig;
  onComplete: (summary: string) => void;
};

export function ErrorHunterPlayer({ config, onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [foundError, setFoundError] = useState(false);
  const [missedCount, setMissedCount] = useState(0);
  const [clickedLineId, setClickedLineId] = useState<string | null>(null);
  const [selectedFixId, setSelectedFixId] = useState<string | null>(null);
  const [solvedFirstTry, setSolvedFirstTry] = useState(0);

  const challenge = config.challenges[index];
  if (!challenge) return null;

  const handleLineClick = (lineId: string, isError: boolean) => {
    if (foundError) return;
    setClickedLineId(lineId);
    if (isError) {
      setFoundError(true);
      if (missedCount === 0) setSolvedFirstTry((c) => c + 1);
    } else {
      setMissedCount((m) => m + 1);
    }
  };

  const selectedFix = challenge.fixOptions.find((o) => o.id === selectedFixId);

  const handleNext = () => {
    if (index + 1 >= config.challenges.length) {
      onComplete(
        `Ukończono ${config.challenges.length} wyzwań diagnozy · trafione za 1. razem: ${solvedFirstTry}/${config.challenges.length}.`,
      );
      return;
    }
    setIndex((i) => i + 1);
    setFoundError(false);
    setMissedCount(0);
    setClickedLineId(null);
    setSelectedFixId(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-[620px] flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-[#5D4A62]">{config.intro}</p>
        <span className="shrink-0 rounded-full bg-[#FAF6FA] px-3 py-1 text-xs font-semibold text-[#2E1C2E]">
          {index + 1} / {config.challenges.length}
        </span>
      </div>

      <div className="rounded-3xl border border-[#E9DDF0] bg-white p-6 shadow-sm">
        <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6C5CFF]">
          <SearchCheck className="size-4" />
          Krok 1: Kliknij wadliwą linijkę
        </div>
        <h3 className="text-lg font-bold text-[#2E1C2E]">{challenge.title}</h3>
        <p className="mb-4 text-sm text-[#5D4A62]">{challenge.context}</p>

        <div className="space-y-2.5">
          {challenge.lines.map((line, li) => {
            const isClicked = clickedLineId === line.id;
            return (
              <button
                key={line.id}
                type="button"
                disabled={foundError}
                onClick={() => handleLineClick(line.id, line.isError)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-2xl border p-4 text-left text-sm transition",
                  !foundError &&
                    !isClicked &&
                    "border-[#E5DDF5] bg-[#FAF6FA] text-[#2E1C2E] hover:border-[#6C5CFF]",
                  !foundError &&
                    isClicked &&
                    !line.isError &&
                    "border-amber-400 bg-amber-50 text-amber-950",
                  foundError &&
                    line.isError &&
                    "border-rose-500 bg-rose-50 font-medium text-rose-950",
                  foundError &&
                    !line.isError &&
                    "border-[#E5DDF5] bg-white/60 text-[#7A6A80]",
                )}
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-[#5D4A62]">
                  {li + 1}
                </span>
                <span>{line.text}</span>
              </button>
            );
          })}
        </div>

        {/* Progressive hint after first miss to prevent confrustion */}
        {!foundError && missedCount >= 1 && (
          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <div>
              <span className="font-bold">Podpowiedź: </span>
              {challenge.hintAfterFirstMiss}
            </div>
          </div>
        )}

        {/* Step 2: choose fix */}
        {foundError && (
          <div className="mt-5 space-y-3 rounded-2xl border border-[#6C5CFF]/25 bg-[#6C5CFF]/5 p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#6C5CFF]">
              Krok 2: Wybierz poprawkę
            </div>
            <p className="text-sm font-semibold text-[#2E1C2E]">{challenge.fixQuestion}</p>
            <div className="flex flex-col gap-2">
              {challenge.fixOptions.map((opt) => {
                const chosen = selectedFixId === opt.id;
                const revealed = selectedFixId !== null;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={revealed}
                    onClick={() => setSelectedFixId(opt.id)}
                    className={cn(
                      "rounded-xl border px-4 py-3 text-left text-sm transition",
                      !revealed &&
                        "border-[#E5DDF5] bg-white text-[#2E1C2E] hover:border-[#6C5CFF]",
                      revealed &&
                        opt.isCorrect &&
                        "border-emerald-500 bg-emerald-50 font-medium text-emerald-950",
                      revealed && chosen && !opt.isCorrect && "border-rose-400 bg-rose-50 text-rose-950",
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {selectedFix && (
              <div className="space-y-3 rounded-xl bg-white p-3.5 text-xs leading-relaxed text-[#433348]">
                <p>
                  <span
                    className={cn(
                      "font-bold",
                      selectedFix.isCorrect ? "text-emerald-700" : "text-rose-700",
                    )}
                  >
                    {selectedFix.isCorrect ? "Świetnie! " : "Nie do końca: "}
                  </span>
                  {selectedFix.explanation}
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2E1C2E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3A2046]"
                >
                  <CheckCircle2 className="size-4 text-[#FFA6CC]" />
                  {index + 1 >= config.challenges.length ? "Zakończ zadanie" : "Kolejne wyzwanie"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
