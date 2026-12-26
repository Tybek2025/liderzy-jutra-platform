import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { useState } from "react";

import { cn } from "~/lib/utils";

import type { DilemmaSwipeConfig } from "@repo/shared";

type Props = {
  config: DilemmaSwipeConfig;
  onComplete: (summary: string) => void;
};

const clamp = (val: number) => Math.max(0, Math.min(100, val));

export function DilemmaSwipePlayer({ config, onComplete }: Props) {
  const [index, setIndex] = useState(0);
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(config.meters.map((m) => [m.id, clamp(m.initialValue)])),
  );
  const [lastFeedback, setLastFeedback] = useState<{
    label: string;
    consequence: string;
    effects: Record<string, number>;
  } | null>(null);
  const [dragStartX, setDragStartX] = useState<number | null>(null);
  const [dragDeltaX, setDragDeltaX] = useState(0);

  const card = config.cards[index];

  const applyChoice = (side: "left" | "right") => {
    if (!card || lastFeedback) return;
    const choice = side === "left" ? card.leftChoice : card.rightChoice;
    setValues((prev) => {
      const next = { ...prev };
      for (const [meterId, delta] of Object.entries(choice.effects)) {
        if (meterId in next) {
          next[meterId] = clamp(next[meterId] + delta);
        }
      }
      return next;
    });
    setLastFeedback({
      label: choice.label,
      consequence: choice.consequence,
      effects: choice.effects,
    });
    setDragDeltaX(0);
    setDragStartX(null);
  };

  const handleNext = () => {
    setLastFeedback(null);
    if (index + 1 >= config.cards.length) {
      const meterSummary = config.meters
        .map((m) => `${m.emoji} ${m.label}: ${values[m.id]}%`)
        .join(" · ");
      onComplete(`${config.summaryTitle || "Podsumowanie decyzji"} — ${meterSummary}`);
      return;
    }
    setIndex((i) => i + 1);
  };

  if (!card) return null;

  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-col gap-4">
      <p className="text-sm text-[#5D4A62]">{config.intro}</p>

      {/* 4 balance meters */}
      <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-[#E9DDF0] bg-[#FAF6FA] p-3 sm:grid-cols-4">
        {config.meters.map((meter) => {
          const val = values[meter.id] ?? 50;
          const delta = lastFeedback?.effects[meter.id];
          return (
            <div key={meter.id} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs font-semibold text-[#2E1C2E]">
                <span className="truncate">
                  {meter.emoji} {meter.label}
                </span>
                <span
                  className={cn(
                    "tabular-nums",
                    delta && delta > 0 && "text-emerald-600",
                    delta && delta < 0 && "text-rose-600",
                  )}
                >
                  {val}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#E5DDF5]">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    val <= 20 ? "bg-rose-500" : val >= 75 ? "bg-emerald-500" : "bg-[#6C5CFF]",
                  )}
                  style={{ width: `${val}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Swipeable card */}
      <div
        onPointerDown={(e) => {
          if (lastFeedback) return;
          setDragStartX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragStartX === null || lastFeedback) return;
          setDragDeltaX(e.clientX - dragStartX);
        }}
        onPointerUp={() => {
          if (dragStartX === null || lastFeedback) return;
          if (dragDeltaX < -85) applyChoice("left");
          else if (dragDeltaX > 85) applyChoice("right");
          else {
            setDragDeltaX(0);
            setDragStartX(null);
          }
        }}
        onPointerCancel={() => {
          setDragDeltaX(0);
          setDragStartX(null);
        }}
        style={{
          transform: `translateX(${dragDeltaX}px) rotate(${dragDeltaX * 0.03}deg)`,
          transition: dragStartX === null ? "transform 200ms ease" : "none",
        }}
        className="select-none rounded-3xl border border-[#E9DDF0] bg-white p-6 shadow-sm"
      >
        <div className="mb-3 flex items-center justify-between text-xs font-semibold text-[#5D4A62]">
          <span>
            Dylemat {index + 1} / {config.cards.length}
          </span>
          <span className="rounded-full bg-[#FAF6FA] px-2.5 py-0.5">
            ← przesuń lub wybierz →
          </span>
        </div>

        <div className="mb-4 flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#2E1C2E] text-2xl text-white">
            {card.emoji || "🧭"}
          </div>
          <div>
            <div className="text-base font-bold text-[#2E1C2E]">{card.speaker}</div>
            {card.role && <div className="text-xs text-[#6B5B70]">{card.role}</div>}
          </div>
        </div>

        <p className="text-[15px] leading-relaxed text-[#2E1C2E]">{card.situation}</p>

        {lastFeedback ? (
          <div className="mt-5 space-y-3 rounded-2xl border border-[#6C5CFF]/25 bg-[#6C5CFF]/5 p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#6C5CFF]">
              Wybrałeś: {lastFeedback.label}
            </div>
            <p className="text-sm leading-relaxed text-[#2E1C2E]">{lastFeedback.consequence}</p>
            <div className="flex flex-wrap gap-1.5">
              {config.meters.map((m) => {
                const d = lastFeedback.effects[m.id] ?? 0;
                if (!d) return null;
                return (
                  <span
                    key={m.id}
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      d > 0 ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800",
                    )}
                  >
                    {m.emoji} {d > 0 ? `+${d}` : d}
                  </span>
                );
              })}
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6C5CFF] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5A49F5]"
            >
              {index + 1 >= config.cards.length ? (
                <>
                  <CheckCircle2 className="size-4" />
                  Zobacz podsumowanie
                </>
              ) : (
                <>
                  Kolejny dylemat
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => applyChoice("left")}
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#E5DDF5] bg-[#FAF6FA] px-4 py-3 text-sm font-semibold text-[#2E1C2E] transition hover:border-[#6C5CFF] hover:bg-[#6C5CFF]/10"
            >
              <ArrowLeft className="size-4 shrink-0 text-[#6C5CFF]" />
              <span>{card.leftChoice.label}</span>
            </button>
            <button
              type="button"
              onClick={() => applyChoice("right")}
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#2E1C2E] bg-[#2E1C2E] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#3A2046]"
            >
              <span>{card.rightChoice.label}</span>
              <ArrowRight className="size-4 shrink-0 text-[#FFA6CC]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
