import { BookOpen, CheckCircle2, ShieldAlert } from "lucide-react";
import { useState } from "react";

import { cn } from "~/lib/utils";

import type { FactCheckConfig } from "@repo/shared";

type Props = {
  config: FactCheckConfig;
  onComplete: (summary: string) => void;
};

export function FactCheckPlayer({ config, onComplete }: Props) {
  const [itemIndex, setItemIndex] = useState(0);
  const [selectedSegIds, setSelectedSegIds] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [fallacyAnswer, setFallacyAnswer] = useState<number | null>(null);
  const [totalFound, setTotalFound] = useState(0);
  const [totalExpected, setTotalExpected] = useState(0);

  const item = config.items[itemIndex];
  if (!item) return null;

  const suspiciousSegs = item.segments.filter((s) => s.isSuspicious);
  const toggleSegment = (id: string) => {
    if (checked) return;
    setSelectedSegIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleVerify = () => {
    if (checked) return;
    const found = suspiciousSegs.filter((s) => selectedSegIds.includes(s.id)).length;
    setTotalFound((t) => t + found);
    setTotalExpected((t) => t + suspiciousSegs.length);
    setChecked(true);
  };

  const handleNext = () => {
    if (itemIndex + 1 >= config.items.length) {
      onComplete(
        `Zweryfikowano ${config.items.length} wpis(y) · wykryto podejrzanych fragmentów: ${totalFound}/${totalExpected}.`,
      );
      return;
    }
    setItemIndex((i) => i + 1);
    setSelectedSegIds([]);
    setChecked(false);
    setFallacyAnswer(null);
  };

  const needsFallacyAnswer = Boolean(item.fallacyQuestion) && fallacyAnswer === null;

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-[#5D4A62]">{config.intro}</p>
        <span className="shrink-0 rounded-full bg-[#FAF6FA] px-3 py-1 text-xs font-semibold text-[#2E1C2E]">
          {itemIndex + 1} / {config.items.length}
        </span>
      </div>

      {/* Main post / AI response card */}
      <div className="rounded-3xl border border-[#E9DDF0] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-3 flex items-center gap-2.5 border-b border-[#F0E8F5] pb-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-[#2E1C2E] text-white">
            <ShieldAlert className="size-4 text-[#FFA6CC]" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#2E1C2E]">{item.headerTitle}</div>
            <div className="text-xs text-[#7A6A80]">{item.headerMeta}</div>
          </div>
        </div>

        <div className="mb-4 rounded-xl bg-[#FAF6FA] px-3.5 py-2 text-xs font-medium text-[#5D4A62]">
          {config.mode === "ai_hallucination" ? "Prompt użytkownika: " : "Kontekst: "}
          <span className="text-[#2E1C2E]">{item.promptOrContext}</span>
        </div>

        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#6C5CFF]">
          Kliknij podejrzane fragmenty ({selectedSegIds.length} zaznaczono):
        </p>

        <div className="flex flex-col gap-2">
          {item.segments.map((seg) => {
            const isSelected = selectedSegIds.includes(seg.id);
            return (
              <div
                key={seg.id}
                role="button"
                tabIndex={0}
                onClick={() => toggleSegment(seg.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && toggleSegment(seg.id)}
                className={cn(
                  "cursor-pointer rounded-2xl border p-3.5 text-sm leading-relaxed transition",
                  !checked &&
                    !isSelected &&
                    "border-[#E5DDF5] bg-white text-[#2E1C2E] hover:border-[#6C5CFF]",
                  !checked &&
                    isSelected &&
                    "border-[#6C5CFF] bg-[#6C5CFF]/10 font-medium text-[#2E1C2E]",
                  checked &&
                    seg.isSuspicious &&
                    "border-rose-400 bg-rose-50 text-rose-950",
                  checked &&
                    !seg.isSuspicious &&
                    isSelected &&
                    "border-amber-300 bg-amber-50 text-amber-950",
                  checked &&
                    !seg.isSuspicious &&
                    !isSelected &&
                    "border-emerald-200 bg-emerald-50/40 text-[#2E1C2E]",
                )}
              >
                <p>{seg.text}</p>
                {checked && seg.isSuspicious && (
                  <div className="mt-2 rounded-xl bg-white/90 p-2.5 text-xs text-[#2E1C2E]">
                    <span className="font-bold text-rose-700">
                      {seg.issueLabel || "Błędny / podejrzany fragment"}
                    </span>
                    {seg.correction && (
                      <div className="mt-1">
                        <span className="font-semibold">Poprawka: </span>
                        {seg.correction}
                      </div>
                    )}
                    {seg.explanation && (
                      <div className="mt-0.5 text-[#5D4A62]">{seg.explanation}</div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sources */}
        <div className="mt-5 space-y-2 rounded-2xl border border-[#E5DDF5] bg-[#FAF6FA] p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2E1C2E]">
            <BookOpen className="size-3.5 text-[#6C5CFF]" />
            Źródła do porównania
          </div>
          {item.sources.map((src, si) => (
            <div key={si} className="rounded-xl bg-white p-3 text-xs">
              <div className="font-bold text-[#2E1C2E]">{src.title}</div>
              <div className="mt-0.5 text-[#5D4A62]">{src.snippet}</div>
            </div>
          ))}
        </div>

        {/* Optional fallacy question after verify */}
        {checked && item.fallacyQuestion && (
          <div className="mt-4 space-y-2 rounded-2xl border border-[#6C5CFF]/25 bg-[#6C5CFF]/5 p-4">
            <p className="text-sm font-semibold text-[#2E1C2E]">
              {item.fallacyQuestion.question}
            </p>
            <div className="flex flex-col gap-2">
              {item.fallacyQuestion.options.map((opt, oi) => {
                const chosen = fallacyAnswer === oi;
                const isRight = oi === item.fallacyQuestion!.correctIndex;
                const revealed = fallacyAnswer !== null;
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={revealed}
                    onClick={() => setFallacyAnswer(oi)}
                    className={cn(
                      "rounded-xl border px-3.5 py-2.5 text-left text-sm transition",
                      !revealed && "border-[#E5DDF5] bg-white hover:border-[#6C5CFF]",
                      revealed && isRight && "border-emerald-500 bg-emerald-50 font-medium text-emerald-950",
                      revealed && chosen && !isRight && "border-rose-400 bg-rose-50 text-rose-950",
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {fallacyAnswer !== null && (
              <p className="text-xs text-[#433348]">{item.fallacyQuestion.explanation}</p>
            )}
          </div>
        )}

        <div className="mt-5 flex gap-3">
          {!checked ? (
            <button
              type="button"
              disabled={selectedSegIds.length === 0}
              onClick={handleVerify}
              className="w-full rounded-xl bg-[#6C5CFF] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5A49F5] disabled:opacity-50"
            >
              Sprawdź moją weryfikację
            </button>
          ) : (
            <button
              type="button"
              disabled={needsFallacyAnswer}
              onClick={handleNext}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2E1C2E] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3A2046] disabled:opacity-50"
            >
              <CheckCircle2 className="size-4 text-[#FFA6CC]" />
              {itemIndex + 1 >= config.items.length
                ? "Zakończ Fact-Check"
                : "Kolejny wpis do sprawdzenia"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
