import { CheckCircle2, ChevronLeft, ChevronRight, Volume2 } from "lucide-react";
import { useState } from "react";

import { cn } from "~/lib/utils";

import type { StoryDeckConfig } from "@repo/shared";

type Props = {
  config: StoryDeckConfig;
  onComplete: (summary: string) => void;
};

export function StoryDeckPlayer({ config, onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [score, setScore] = useState(0);

  const card = config.cards[index];
  const isLast = index === config.cards.length - 1;
  const totalChecks = config.cards.filter((c) => Boolean(c.microCheck)).length;
  const currentAnswer = card ? selectedAnswers[card.id] : undefined;
  const mustAnswerCheck = Boolean(card?.microCheck) && currentAnswer === undefined;

  if (!card) return null;

  const handleSelectOption = (optionIndex: number) => {
    if (currentAnswer !== undefined || !card.microCheck) return;
    setSelectedAnswers((prev) => ({ ...prev, [card.id]: optionIndex }));
    if (optionIndex === card.microCheck.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (mustAnswerCheck) return;
    if (isLast) {
      onComplete(
        totalChecks > 0
          ? `Ukończono talię ${config.cards.length} kart · mikro-sprawdziany: ${score}/${totalChecks}.`
          : `Przejrzano wszystkie ${config.cards.length} kart w talii.`,
      );
      return;
    }
    setIndex((i) => Math.min(config.cards.length - 1, i + 1));
  };

  const accent = card.accentColor || "#6C5CFF";

  return (
    <div className="mx-auto flex w-full max-w-[460px] flex-col gap-4">
      {/* Progress segments (Stories-style) */}
      <div className="flex gap-1.5" aria-label={`Karta ${index + 1} z ${config.cards.length}`}>
        {config.cards.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            onClick={() => idx <= index && setIndex(idx)}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-all",
              idx < index && "bg-[#6C5CFF]",
              idx === index && "bg-[#2E1C2E]",
              idx > index && "bg-[#E9DDF0]",
            )}
          />
        ))}
      </div>

      {/* Main vertical card */}
      <div className="overflow-hidden rounded-3xl border border-[#E9DDF0] bg-white shadow-sm">
        <div
          className="h-2 w-full"
          style={{ backgroundColor: accent }}
        />
        <div className="flex flex-col gap-4 p-6 sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6FA] px-3 py-1 text-xs font-semibold text-[#5D4A62]">
              {card.badge || `Karta ${index + 1}/${config.cards.length}`}
            </span>
            {card.audioUrl && (
              <audio controls src={card.audioUrl} className="h-8 max-w-[180px]" aria-label="Audio do karty">
                <Volume2 className="size-4" />
              </audio>
            )}
          </div>

          <div className="flex items-start gap-3">
            {card.emoji && (
              <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#FAF6FA] text-2xl">
                {card.emoji}
              </div>
            )}
            <h3 className="text-xl font-bold leading-snug text-[#2E1C2E]">
              {card.title}
            </h3>
          </div>

          <p className="text-[15px] leading-relaxed text-[#433348]">{card.body}</p>

          {card.bullets && card.bullets.length > 0 && (
            <ul className="space-y-2 rounded-2xl bg-[#FAF6FA] p-4">
              {card.bullets.map((bullet, bi) => (
                <li key={bi} className="flex items-start gap-2.5 text-sm text-[#2E1C2E]">
                  <span
                    className="mt-1.5 size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          )}

          {card.takeaway && (
            <div className="rounded-2xl border border-[#6C5CFF]/20 bg-[#6C5CFF]/5 px-4 py-3 text-sm font-medium text-[#2E1C2E]">
              <span className="mr-1.5 font-bold text-[#6C5CFF]">Zapamiętaj:</span>
              {card.takeaway}
            </div>
          )}

          {card.microCheck && (
            <div className="mt-1 space-y-2.5 rounded-2xl border border-[#E9DDF0] bg-[#FAF6FA] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6C5CFF]">
                Szybki check
              </p>
              <p className="text-sm font-semibold text-[#2E1C2E]">{card.microCheck.question}</p>
              <div className="flex flex-col gap-2">
                {card.microCheck.options.map((opt, oi) => {
                  const chosen = currentAnswer === oi;
                  const isRight = oi === card.microCheck!.correctIndex;
                  const revealed = currentAnswer !== undefined;
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleSelectOption(oi)}
                      className={cn(
                        "rounded-xl border px-3.5 py-2.5 text-left text-sm transition",
                        !revealed &&
                          "border-[#E5DDF5] bg-white text-[#2E1C2E] hover:border-[#6C5CFF] hover:bg-[#6C5CFF]/5",
                        revealed && isRight && "border-emerald-500 bg-emerald-50 font-medium text-emerald-950",
                        revealed && chosen && !isRight && "border-rose-400 bg-rose-50 text-rose-950",
                        revealed && !chosen && !isRight && "border-[#E5DDF5] bg-white/60 text-[#7A6A80]",
                      )}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {currentAnswer !== undefined && (
                <div className="rounded-xl bg-white p-3 text-xs leading-relaxed text-[#433348]">
                  <span
                    className={cn(
                      "font-bold",
                      currentAnswer === card.microCheck.correctIndex
                        ? "text-emerald-700"
                        : "text-rose-700",
                    )}
                  >
                    {currentAnswer === card.microCheck.correctIndex ? "Trafione! " : "Warto zapamiętać: "}
                  </span>
                  {card.microCheck.explanation}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          className="inline-flex items-center gap-1 rounded-xl border border-[#E5DDF5] bg-white px-4 py-2.5 text-sm font-semibold text-[#2E1C2E] transition hover:bg-[#FAF6FA] disabled:opacity-40"
        >
          <ChevronLeft className="size-4" />
          Wstecz
        </button>

        <button
          type="button"
          onClick={handleNext}
          disabled={mustAnswerCheck}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#6C5CFF] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5A49F5] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLast ? (
            <>
              <CheckCircle2 className="size-4" />
              Zakończ talię
            </>
          ) : (
            <>
              {mustAnswerCheck ? "Odpowiedz na pytanie powyżej" : "Dalej"}
              <ChevronRight className="size-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
