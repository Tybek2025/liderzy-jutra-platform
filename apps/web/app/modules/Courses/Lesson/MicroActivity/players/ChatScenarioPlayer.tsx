import { AlertTriangle, CheckCircle2, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";

import { cn } from "~/lib/utils";

import type { ChatChoiceItem, ChatScenarioConfig } from "@repo/shared";

type Props = {
  config: ChatScenarioConfig;
  onComplete: (summary: string) => void;
};

type TranscriptItem =
  | { kind: "npc"; senderId: string; text: string; tag?: string }
  | { kind: "user"; text: string; isMistake?: boolean }
  | { kind: "feedback"; text: string };

export function ChatScenarioPlayer({ config, onComplete }: Props) {
  const charMap = useMemo(
    () => new Map(config.characters.map((c) => [c.id, c])),
    [config.characters],
  );
  const nodeMap = useMemo(
    () => new Map(config.nodes.map((n) => [n.id, n])),
    [config.nodes],
  );

  const startNode = nodeMap.get(config.startNodeId);
  const [currentNodeId, setCurrentNodeId] = useState(config.startNodeId);
  const [flags, setFlags] = useState<string[]>([]);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [transcript, setTranscript] = useState<TranscriptItem[]>(() =>
    startNode
      ? startNode.messages.map((m) => ({
          kind: "npc" as const,
          senderId: m.senderId,
          text: m.text,
          tag: m.tag,
        }))
      : [],
  );

  const currentNode = nodeMap.get(currentNodeId);
  if (!currentNode) return null;

  const availableChoices = (currentNode.choices ?? []).filter(
    (ch) =>
      !ch.requiredFlags?.length || ch.requiredFlags.every((f) => flags.includes(f)),
  );

  const handleChoose = (choice: ChatChoiceItem) => {
    if (choice.isMistake) {
      setMistakesCount((m) => m + 1);
      setTranscript((prev) => [
        ...prev,
        { kind: "user", text: choice.label, isMistake: true },
        {
          kind: "feedback",
          text:
            choice.mistakeFeedback ||
            "To podejście nie zadziała najlepiej — spróbuj innej odpowiedzi powyżej.",
        },
      ]);
      return;
    }

    const nextNode = choice.nextNodeId ? nodeMap.get(choice.nextNodeId) : undefined;
    if (choice.setFlags?.length) {
      setFlags((prev) => [...new Set([...prev, ...choice.setFlags!])]);
    }
    setTranscript((prev) => [
      ...prev,
      { kind: "user", text: choice.label },
      ...(nextNode
        ? nextNode.messages.map((m) => ({
            kind: "npc" as const,
            senderId: m.senderId,
            text: m.text,
            tag: m.tag,
          }))
        : []),
    ]);
    if (nextNode) {
      setCurrentNodeId(nextNode.id);
    }
  };

  const handleReset = () => {
    setCurrentNodeId(config.startNodeId);
    setFlags([]);
    setMistakesCount(0);
    setTranscript(
      startNode
        ? startNode.messages.map((m) => ({
            kind: "npc" as const,
            senderId: m.senderId,
            text: m.text,
            tag: m.tag,
          }))
        : [],
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col overflow-hidden rounded-3xl border border-[#E9DDF0] bg-white shadow-sm">
      {/* Channel Header */}
      <div className="flex items-center justify-between bg-[#2E1C2E] px-5 py-3.5 text-white">
        <div className="min-w-0">
          <div className="truncate text-sm font-bold">{config.channelName}</div>
          <div className="truncate text-xs text-[#FFA6CC]">{config.intro}</div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/20"
        >
          <RotateCcw className="size-3.5" />
          Od nowa
        </button>
      </div>

      {/* Messages */}
      <div className="flex max-h-[420px] flex-col gap-3 overflow-y-auto bg-[#FAF6FA] p-5">
        {transcript.map((item, idx) => {
          if (item.kind === "npc") {
            const char = charMap.get(item.senderId);
            return (
              <div key={idx} className="flex items-start gap-2.5">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#2E1C2E] text-base">
                  {char?.avatarEmoji || "💬"}
                </div>
                <div className="max-w-[82%] rounded-2xl rounded-tl-md border border-[#E9DDF0] bg-white px-4 py-2.5 shadow-sm">
                  <div className="mb-0.5 flex items-center gap-2">
                    <span className="text-xs font-bold text-[#2E1C2E]">
                      {char?.name || item.senderId}
                    </span>
                    {char?.role && (
                      <span className="text-[11px] text-[#7A6A80]">{char.role}</span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-[#2E1C2E]">{item.text}</p>
                </div>
              </div>
            );
          }

          if (item.kind === "user") {
            return (
              <div key={idx} className="flex justify-end">
                <div
                  className={cn(
                    "max-w-[82%] rounded-2xl rounded-tr-md px-4 py-2.5 text-sm font-medium",
                    item.isMistake
                      ? "border border-rose-300 bg-rose-50 text-rose-900"
                      : "bg-[#6C5CFF] text-white",
                  )}
                >
                  {item.text}
                </div>
              </div>
            );
          }

          return (
            <div
              key={idx}
              className="flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
              <div>
                <span className="font-bold">Podpowiedź (spróbuj ponownie): </span>
                {item.text}
              </div>
            </div>
          );
        })}
      </div>

      {/* Choices or Ending */}
      <div className="border-t border-[#E9DDF0] bg-white p-4">
        {currentNode.isEnding ? (
          <div className="space-y-3 rounded-2xl bg-emerald-50 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                <CheckCircle2 className="size-3.5" />
                {currentNode.endingBadge || "Scenariusz ukończony"}
              </span>
              {flags.length > 0 && (
                <span className="text-xs font-medium text-emerald-800">
                  Zebrane flagi: {flags.join(", ")}
                </span>
              )}
            </div>
            <h4 className="text-base font-bold text-[#2E1C2E]">
              {currentNode.endingTitle || "Świetnie poprowadzona rozmowa!"}
            </h4>
            {currentNode.endingSummary && (
              <p className="text-sm text-[#433348]">{currentNode.endingSummary}</p>
            )}
            <button
              type="button"
              onClick={() =>
                onComplete(
                  `${currentNode.endingTitle || "Ukończono rozmowę"} · korekty po drodze: ${mistakesCount}.`,
                )
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6C5CFF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5A49F5]"
            >
              <CheckCircle2 className="size-4" />
              Zalicz lekcję
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B5B70]">
              Wybierz swoją odpowiedź:
            </p>
            {availableChoices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleChoose(ch)}
                className="rounded-xl border border-[#E5DDF5] bg-[#FAF6FA] px-4 py-3 text-left text-sm font-medium text-[#2E1C2E] transition hover:border-[#6C5CFF] hover:bg-[#6C5CFF]/10"
              >
                {ch.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
