import { Check, CheckCircle2, FileWarning, Scale, X } from "lucide-react";
import { useState } from "react";

import { cn } from "~/lib/utils";

import type { DocumentAuditorConfig } from "@repo/shared";

type Props = {
  config: DocumentAuditorConfig;
  onComplete: (summary: string) => void;
};

export function DocumentAuditorPlayer({ config, onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [decision, setDecision] = useState<"approve" | "reject" | null>(null);
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const currentCase = config.cases[index];
  if (!currentCase) return null;

  const isCorrectDecision = () => {
    if (decision === "approve") return currentCase.isValid === true;
    if (decision === "reject") {
      return currentCase.isValid === false && selectedRuleId === currentCase.violatedRuleId;
    }
    return false;
  };

  const handleSubmit = () => {
    if (submitted) return;
    if (decision === "approve" || (decision === "reject" && selectedRuleId)) {
      if (isCorrectDecision()) setCorrectCount((c) => c + 1);
      setSubmitted(true);
    }
  };

  const handleNext = () => {
    if (index + 1 >= config.cases.length) {
      onComplete(
        `Przeaudytowano ${config.cases.length} dokumenty · trafne decyzje: ${correctCount}/${config.cases.length}.`,
      );
      return;
    }
    setIndex((i) => i + 1);
    setDecision(null);
    setSelectedRuleId(null);
    setSubmitted(false);
  };

  return (
    <div className="mx-auto flex w-full max-w-[620px] flex-col gap-4">
      <p className="text-sm text-[#5D4A62]">{config.intro}</p>

      {/* Rules bar */}
      <div className="rounded-2xl border border-[#2E1C2E]/15 bg-[#2E1C2E] p-4 text-white">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FFA6CC]">
          <Scale className="size-3.5" />
          Regulamin audytu (3 zasady)
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {config.rules.map((rule) => (
            <div key={rule.id} className="rounded-xl bg-white/10 p-2.5 text-xs leading-snug">
              <span className="mr-1.5 inline-block rounded bg-[#FFA6CC] px-1.5 py-0.5 text-[10px] font-bold text-[#2E1C2E]">
                {rule.code}
              </span>
              {rule.text}
            </div>
          ))}
        </div>
      </div>

      {/* Case card */}
      <div className="rounded-3xl border border-[#E9DDF0] bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6C5CFF]">
              Dokument {index + 1} / {config.cases.length}
            </span>
            <h3 className="text-lg font-bold text-[#2E1C2E]">{currentCase.title}</h3>
            {currentCase.subtitle && (
              <p className="text-xs text-[#7A6A80]">{currentCase.subtitle}</p>
            )}
          </div>
          {submitted && (
            <span
              className={cn(
                "rounded-full border-2 px-3 py-1 text-xs font-black uppercase tracking-wider",
                currentCase.isValid
                  ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                  : "border-rose-600 bg-rose-50 text-rose-700",
              )}
            >
              {currentCase.isValid ? "OK" : "ODRZUĆ"}
            </span>
          )}
        </div>

        <div className="space-y-2.5 rounded-2xl border border-[#E5DDF5] bg-[#FAF6FA] p-4">
          {currentCase.fields.map((f, fi) => (
            <div key={fi} className="grid gap-1 sm:grid-cols-[120px_1fr] sm:gap-3">
              <span className="text-xs font-bold uppercase tracking-wide text-[#7A6A80]">
                {f.label}
              </span>
              <span className="text-sm font-medium text-[#2E1C2E]">{f.value}</span>
            </div>
          ))}
        </div>

        {!submitted && (
          <div className="mt-5 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setDecision("approve");
                  setSelectedRuleId(null);
                }}
                className={cn(
                  "inline-flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition",
                  decision === "approve"
                    ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                    : "border-[#E5DDF5] bg-white text-[#2E1C2E] hover:border-emerald-500",
                )}
              >
                <Check className="size-4" />
                Zatwierdź (OK)
              </button>
              <button
                type="button"
                onClick={() => setDecision("reject")}
                className={cn(
                  "inline-flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition",
                  decision === "reject"
                    ? "border-rose-600 bg-rose-50 text-rose-800"
                    : "border-[#E5DDF5] bg-white text-[#2E1C2E] hover:border-rose-500",
                )}
              >
                <X className="size-4" />
                Odrzuć
              </button>
            </div>

            {decision === "reject" && (
              <div className="space-y-2 rounded-2xl border border-rose-200 bg-rose-50/50 p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-bold text-rose-900">
                  <FileWarning className="size-3.5" />
                  Wskaż złamaną regułę:
                </p>
                <div className="flex flex-wrap gap-2">
                  {config.rules.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRuleId(r.id)}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-xs font-semibold transition",
                        selectedRuleId === r.id
                          ? "border-rose-600 bg-rose-600 text-white"
                          : "border-rose-200 bg-white text-[#2E1C2E] hover:border-rose-400",
                      )}
                    >
                      {r.code}: {r.text}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={!decision || (decision === "reject" && !selectedRuleId)}
              onClick={handleSubmit}
              className="w-full rounded-xl bg-[#6C5CFF] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5A49F5] disabled:opacity-45"
            >
              Postaw pieczęć
            </button>
          </div>
        )}

        {submitted && (
          <div
            className={cn(
              "mt-5 space-y-3 rounded-2xl border p-4 text-sm",
              isCorrectDecision()
                ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                : "border-rose-300 bg-rose-50 text-rose-950",
            )}
          >
            <div className="font-bold">
              {isCorrectDecision()
                ? "Trafna decyzja!"
                : currentCase.isValid
                  ? "Ten dokument spełniał wszystkie reguły (powinien być OK)."
                  : `Ten dokument łamał regułę ${
                      config.rules.find((r) => r.id === currentCase.violatedRuleId)?.code ?? ""
                    }.`}
            </div>
            <p className="text-xs leading-relaxed opacity-90">{currentCase.explanation}</p>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2E1C2E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3A2046]"
            >
              <CheckCircle2 className="size-4 text-[#FFA6CC]" />
              {index + 1 >= config.cases.length ? "Zakończ audyt" : "Następny dokument"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
