import { CheckCircle2 } from "lucide-react";
import { useState } from "react";

import { cn } from "~/lib/utils";

import type { AlwaysSometimesNeverBucket, AlwaysSometimesNeverConfig } from "@repo/shared";

type Props = {
  config: AlwaysSometimesNeverConfig;
  onComplete: (summary: string) => void;
};

const BUCKETS: { key: AlwaysSometimesNeverBucket; label: string; tone: string }[] = [
  { key: "always", label: "Zawsze", tone: "hover:border-emerald-500" },
  { key: "sometimes", label: "Czasem", tone: "hover:border-amber-500" },
  { key: "never", label: "Nigdy", tone: "hover:border-rose-500" },
];

export function AlwaysSometimesNeverPlayer({ config, onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [pickedBucket, setPickedBucket] = useState<AlwaysSometimesNeverBucket | null>(null);
  const [conditionAnswer, setConditionAnswer] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  const stmt = config.statements[index];
  if (!stmt) return null;

  const needsCondition =
    pickedBucket !== null &&
    stmt.correctBucket === "sometimes" &&
    Boolean(stmt.conditionOptions?.length) &&
    conditionAnswer === null;

  const handlePickBucket = (bucket: AlwaysSometimesNeverBucket) => {
    if (pickedBucket !== null) return;
    setPickedBucket(bucket);
    if (bucket === stmt.correctBucket) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= config.statements.length) {
      onComplete(
        `Oceniono ${config.statements.length} twierdzeń · trafione klasyfikacje: ${correctCount}/${config.statements.length}.`,
      );
      return;
    }
    setIndex((i) => i + 1);
    setPickedBucket(null);
    setConditionAnswer(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-[#5D4A62]">{config.intro}</p>
        <span className="shrink-0 rounded-full bg-[#FAF6FA] px-3 py-1 text-xs font-semibold text-[#2E1C2E]">
          {index + 1} / {config.statements.length}
        </span>
      </div>

      <div className="rounded-3xl border border-[#E9DDF0] bg-white p-6 shadow-sm">
        <p className="mb-5 text-lg font-bold leading-snug text-[#2E1C2E]">
          „{stmt.text}”
        </p>

        <div className="grid grid-cols-3 gap-2.5">
          {BUCKETS.map((b) => {
            const isPicked = pickedBucket === b.key;
            const isRight = stmt.correctBucket === b.key;
            const revealed = pickedBucket !== null;
            return (
              <button
                key={b.key}
                type="button"
                disabled={revealed}
                onClick={() => handlePickBucket(b.key)}
                className={cn(
                  "rounded-2xl border-2 px-3 py-3.5 text-center text-sm font-bold transition",
                  !revealed && `border-[#E5DDF5] bg-[#FAF6FA] text-[#2E1C2E] ${b.tone}`,
                  revealed && isRight && "border-emerald-500 bg-emerald-50 text-emerald-900",
                  revealed && isPicked && !isRight && "border-rose-400 bg-rose-50 text-rose-900",
                  revealed && !isPicked && !isRight && "border-[#E5DDF5] bg-white/60 text-[#9B8AA1]",
                )}
              >
                {b.label}
              </button>
            );
          })}
        </div>

        {pickedBucket !== null && (
          <div className="mt-5 space-y-3 rounded-2xl bg-[#FAF6FA] p-4">
            <div className="text-xs leading-relaxed text-[#433348]">
              <span
                className={cn(
                  "font-bold",
                  pickedBucket === stmt.correctBucket ? "text-emerald-700" : "text-rose-700",
                )}
              >
                {pickedBucket === stmt.correctBucket
                  ? "Dobry wybór! "
                  : `Poprawna odpowiedź: ${
                      BUCKETS.find((b) => b.key === stmt.correctBucket)?.label
                    }. `}
              </span>
              {stmt.explanation}
            </div>

            {stmt.correctBucket === "sometimes" && stmt.conditionOptions?.length && (
              <div className="space-y-2 border-t border-[#E9DDF0] pt-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6C5CFF]">
                  {stmt.conditionPrompt || "Wskaż warunek:"}
                </p>
                {stmt.conditionOptions.map((opt, oi) => {
                  const chosen = conditionAnswer === oi;
                  const isRight = oi === stmt.correctConditionIndex;
                  const revealed = conditionAnswer !== null;
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={revealed}
                      onClick={() => setConditionAnswer(oi)}
                      className={cn(
                        "block w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition",
                        !revealed && "border-[#E5DDF5] bg-white hover:border-[#6C5CFF]",
                        revealed && isRight && "border-emerald-500 bg-emerald-50 text-emerald-950",
                        revealed && chosen && !isRight && "border-rose-400 bg-rose-50 text-rose-950",
                      )}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              disabled={needsCondition}
              onClick={handleNext}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6C5CFF] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5A49F5] disabled:opacity-45"
            >
              <CheckCircle2 className="size-4" />
              {index + 1 >= config.statements.length ? "Zakończ sortowanie" : "Następne twierdzenie"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
