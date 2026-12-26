import { CheckCircle2, PauseCircle, PlayCircle } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { cn } from "~/lib/utils";

import type { InteractiveCheckpoint } from "@repo/shared";

type Props = {
  checkpoints: InteractiveCheckpoint[];
};

const formatSec = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

export function InteractiveCheckpointsPanel({ checkpoints }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sorted = useMemo(
    () => [...checkpoints].sort((a, b) => a.timestampSec - b.timestampSec),
    [checkpoints],
  );
  const [answered, setAnswered] = useState<Record<string, number>>({});
  const [activeId, setActiveId] = useState<string | null>(null);

  // Hook into any native <video> or <audio> elements rendered inside the lesson article
  useEffect(() => {
    const parent = containerRef.current?.parentElement;
    if (!parent) return;

    const mediaEls = Array.from(parent.querySelectorAll("video, audio"));
    if (mediaEls.length === 0) return;

    const onTimeUpdate = (event: Event) => {
      const el = event.currentTarget as HTMLMediaElement;
      const current = el.currentTime;
      const due = sorted.find(
        (cp) => answered[cp.id] === undefined && current >= cp.timestampSec,
      );
      if (due && activeId !== due.id) {
        el.pause();
        setActiveId(due.id);
      }
    };

    mediaEls.forEach((el) => el.addEventListener("timeupdate", onTimeUpdate));
    return () => {
      mediaEls.forEach((el) => el.removeEventListener("timeupdate", onTimeUpdate));
    };
  }, [activeId, answered, sorted]);

  const activeCheckpoint = sorted.find((cp) => cp.id === activeId) ?? null;
  const doneCount = Object.keys(answered).length;

  if (sorted.length === 0) return null;

  return (
    <div
      ref={containerRef}
      className="mt-6 rounded-3xl border border-[#E9DDF0] bg-[#FAF6FA] p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-[#2E1C2E]">
          <PauseCircle className="size-4 text-[#6C5CFF]" />
          Punkty kontrolne (pauza predykcyjna)
        </div>
        <span className="rounded-full bg-white px-3 py-0.5 text-xs font-semibold text-[#6C5CFF]">
          {doneCount} / {sorted.length} sprawdzone
        </span>
      </div>

      {/* Clickable timeline chips (also works for YouTube/Loom embeds & text lessons) */}
      <div className="flex flex-wrap gap-2">
        {sorted.map((cp, idx) => {
          const isDone = answered[cp.id] !== undefined;
          const isActive = activeId === cp.id;
          return (
            <button
              key={cp.id}
              type="button"
              onClick={() => setActiveId(cp.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                isDone
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : isActive
                    ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                    : "border-[#E5DDF5] bg-white text-[#2E1C2E] hover:border-[#6C5CFF]",
              )}
            >
              {isDone ? (
                <CheckCircle2 className="size-3.5" />
              ) : (
                <PlayCircle className="size-3.5" />
              )}
              <span>
                #{idx + 1} · {formatSec(cp.timestampSec)}
              </span>
            </button>
          );
        })}
      </div>

      {activeCheckpoint && (
        <div className="mt-4 space-y-3 rounded-2xl border border-[#E5DDF5] bg-white p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6C5CFF]">
            Zatrzymaj się i obstaw ({formatSec(activeCheckpoint.timestampSec)})
          </div>
          <p className="text-sm font-semibold text-[#2E1C2E]">
            {activeCheckpoint.question}
          </p>
          <div className="flex flex-col gap-2">
            {activeCheckpoint.options.map((opt, oi) => {
              const chosen = answered[activeCheckpoint.id] === oi;
              const isRight = oi === activeCheckpoint.correctOptionIndex;
              const revealed = answered[activeCheckpoint.id] !== undefined;
              return (
                <button
                  key={oi}
                  type="button"
                  disabled={revealed}
                  onClick={() =>
                    setAnswered((prev) => ({ ...prev, [activeCheckpoint.id]: oi }))
                  }
                  className={cn(
                    "rounded-xl border px-3.5 py-2.5 text-left text-sm transition",
                    !revealed && "border-[#E5DDF5] bg-[#FAF6FA] hover:border-[#6C5CFF]",
                    revealed && isRight && "border-emerald-500 bg-emerald-50 font-medium text-emerald-950",
                    revealed && chosen && !isRight && "border-rose-400 bg-rose-50 text-rose-950",
                  )}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {answered[activeCheckpoint.id] !== undefined && (
            <div className="rounded-xl bg-[#FAF6FA] p-3 text-xs text-[#433348]">
              <span
                className={cn(
                  "font-bold",
                  answered[activeCheckpoint.id] === activeCheckpoint.correctOptionIndex
                    ? "text-emerald-700"
                    : "text-rose-700",
                )}
              >
                {answered[activeCheckpoint.id] === activeCheckpoint.correctOptionIndex
                  ? "Świetna intuicja! "
                  : "Wyjaśnienie: "}
              </span>
              {activeCheckpoint.explanation}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
