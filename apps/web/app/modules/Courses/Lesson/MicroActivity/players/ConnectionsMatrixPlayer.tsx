import { CheckCircle2, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";

import { cn } from "~/lib/utils";

import type { ConnectionsGroup, ConnectionsMatrixConfig } from "@repo/shared";

type Props = {
  config: ConnectionsMatrixConfig;
  onComplete: (summary: string) => void;
};

const DIFFICULTY_STYLES: Record<1 | 2 | 3 | 4, string> = {
  1: "bg-emerald-100 border-emerald-300 text-emerald-950",
  2: "bg-amber-100 border-amber-300 text-amber-950",
  3: "bg-indigo-100 border-indigo-300 text-indigo-950",
  4: "bg-pink-100 border-pink-300 text-pink-950",
};

function deterministicShuffle(items: string[]): string[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (i * 7 + 3) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function ConnectionsMatrixPlayer({ config, onComplete }: Props) {
  const maxMistakes = config.maxMistakes ?? 4;
  const allItems = useMemo(
    () => deterministicShuffle(config.groups.flatMap((g) => g.items)),
    [config.groups],
  );

  const [solvedGroupIds, setSolvedGroupIds] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [mistakesLeft, setMistakesLeft] = useState(maxMistakes);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const solvedGroups: ConnectionsGroup[] = solvedGroupIds
    .map((id) => config.groups.find((g) => g.id === id))
    .filter((g): g is ConnectionsGroup => Boolean(g));
  const solvedItems = new Set(solvedGroups.flatMap((g) => g.items));
  const remainingItems = allItems.filter((item) => !solvedItems.has(item));

  const isWon = solvedGroupIds.length === config.groups.length;
  const isOut = mistakesLeft <= 0 && !isWon;

  const toggleItem = (item: string) => {
    if (isWon || isOut) return;
    setStatusMessage(null);
    setSelected((prev) => {
      if (prev.includes(item)) return prev.filter((x) => x !== item);
      if (prev.length >= 4) return prev;
      return [...prev, item];
    });
  };

  const handleSubmit = () => {
    if (selected.length !== 4 || isWon || isOut) return;
    const matchedGroup = config.groups.find(
      (g) =>
        !solvedGroupIds.includes(g.id) &&
        g.items.every((item) => selected.includes(item)),
    );

    if (matchedGroup) {
      setSolvedGroupIds((prev) => [...prev, matchedGroup.id]);
      setSelected([]);
      setStatusMessage(`Odkryto grupę: „${matchedGroup.title}”!`);
      return;
    }

    const almostMatch = config.groups.some(
      (g) =>
        !solvedGroupIds.includes(g.id) &&
        g.items.filter((item) => selected.includes(item)).length === 3,
    );
    setMistakesLeft((m) => Math.max(0, m - 1));
    setStatusMessage(
      almostMatch ? "Blisko! 3 z 4 pasują do jednej kategorii." : "To nie jest jedna grupa — spróbuj inaczej.",
    );
  };

  const handleReset = () => {
    setSolvedGroupIds([]);
    setSelected([]);
    setMistakesLeft(maxMistakes);
    setStatusMessage(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-[#5D4A62]">{config.intro}</p>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2E1C2E]">
          <span>Pozostałe próby:</span>
          {Array.from({ length: maxMistakes }).map((_, i) => (
            <span
              key={i}
              className={cn(
                "size-3 rounded-full",
                i < mistakesLeft ? "bg-[#6C5CFF]" : "bg-[#E5DDF5]",
              )}
            />
          ))}
        </div>
      </div>

      {/* Solved groups */}
      <div className="space-y-2">
        {solvedGroups.map((g) => (
          <div
            key={g.id}
            className={cn(
              "rounded-2xl border p-3.5 text-center",
              DIFFICULTY_STYLES[g.difficulty],
            )}
          >
            <div className="text-sm font-black uppercase tracking-wide">{g.title}</div>
            <div className="mt-1 text-xs font-semibold">{g.items.join(" · ")}</div>
            <div className="mt-1 text-[11px] opacity-80">{g.explanation}</div>
          </div>
        ))}
      </div>

      {/* Remaining 4x4 grid */}
      {remainingItems.length > 0 && !isOut && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {remainingItems.map((item) => {
            const isSelected = selected.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleItem(item)}
                className={cn(
                  "flex min-h-[64px] items-center justify-center rounded-2xl border px-2.5 py-2 text-center text-xs font-bold leading-tight transition sm:text-[13px]",
                  isSelected
                    ? "border-[#2E1C2E] bg-[#2E1C2E] text-white shadow-sm"
                    : "border-[#E5DDF5] bg-white text-[#2E1C2E] hover:border-[#6C5CFF] hover:bg-[#FAF6FA]",
                )}
              >
                {item}
              </button>
            );
          })}
        </div>
      )}

      {/* Reveal remaining when out of mistakes */}
      {isOut && (
        <div className="space-y-2 rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <div className="text-sm font-bold text-amber-950">
            Wykorzystano wszystkie próby — oto poprawne grupy:
          </div>
          {config.groups
            .filter((g) => !solvedGroupIds.includes(g.id))
            .map((g) => (
              <div key={g.id} className="rounded-xl bg-white p-2.5 text-xs">
                <span className="font-bold text-[#2E1C2E]">{g.title}: </span>
                <span>{g.items.join(", ")}</span>
              </div>
            ))}
        </div>
      )}

      {statusMessage && (
        <div className="rounded-xl bg-[#FAF6FA] px-4 py-2 text-center text-xs font-semibold text-[#2E1C2E]">
          {statusMessage}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-2.5">
        {!isWon && !isOut ? (
          <>
            <button
              type="button"
              onClick={() => setSelected([])}
              disabled={selected.length === 0}
              className="rounded-xl border border-[#E5DDF5] bg-white px-4 py-2.5 text-sm font-semibold text-[#2E1C2E] disabled:opacity-40"
            >
              Wyczyść ({selected.length}/4)
            </button>
            <button
              type="button"
              disabled={selected.length !== 4}
              onClick={handleSubmit}
              className="flex-1 rounded-xl bg-[#6C5CFF] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5A49F5] disabled:opacity-45"
            >
              Sprawdź czwórkę
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DDF5] bg-white px-4 py-2.5 text-sm font-semibold text-[#2E1C2E]"
            >
              <RotateCcw className="size-4" />
              Zagraj ponownie
            </button>
            <button
              type="button"
              onClick={() =>
                onComplete(
                  `Macierz 4×4 zakończona · odkryto ${solvedGroupIds.length}/4 grup (pozostałe próby: ${mistakesLeft}).`,
                )
              }
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2E1C2E] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <CheckCircle2 className="size-4 text-[#FFA6CC]" />
              Zalicz lekcję
            </button>
          </>
        )}
      </div>
    </div>
  );
}
