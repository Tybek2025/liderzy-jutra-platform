import {
  INTERACTIVE_CHECKPOINTS_BYO_AI_PROMPT,
  validateInteractiveCheckpoints,
  type InteractiveCheckpoint,
} from "@repo/shared";
import { ChevronDown, ChevronUp, ClipboardCopy, PauseCircle, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { useToast } from "~/components/ui/use-toast";

type Props = {
  value: InteractiveCheckpoint[];
  onChange: (next: InteractiveCheckpoint[]) => void;
};

export function InteractiveCheckpointsEditor({ value, onChange }: Props) {
  const { toast } = useToast();
  const [open, setOpen] = useState(value.length > 0);
  const [showJson, setShowJson] = useState(false);
  const [jsonText, setJsonText] = useState(() => JSON.stringify(value, null, 2));

  const addCheckpoint = () => {
    const next: InteractiveCheckpoint = {
      id: `cp-${Date.now()}`,
      timestampSec: (value.length + 1) * 30,
      question: "Co powinno się wydarzyć dalej?",
      options: ["Opcja A", "Opcja B"],
      correctOptionIndex: 0,
      explanation: "Krótkie wyjaśnienie.",
    };
    const updated = [...value, next];
    onChange(updated);
    setJsonText(JSON.stringify(updated, null, 2));
    setOpen(true);
  };

  const updateItem = (idx: number, patch: Partial<InteractiveCheckpoint>) => {
    const updated = value.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onChange(updated);
    setJsonText(JSON.stringify(updated, null, 2));
  };

  const removeItem = (idx: number) => {
    const updated = value.filter((_, i) => i !== idx);
    onChange(updated);
    setJsonText(JSON.stringify(updated, null, 2));
  };

  const applyJson = () => {
    try {
      const parsed = JSON.parse(jsonText);
      const res = validateInteractiveCheckpoints(parsed);
      if (!res.valid || !res.data) {
        toast({ variant: "destructive", description: res.errors[0] || "Błędny JSON." });
        return;
      }
      onChange(res.data);
      setShowJson(false);
      toast({ description: `Załadowano ${res.data.length} punktów kontrolnych.` });
    } catch {
      toast({ variant: "destructive", description: "Nieprawidłowa składnia JSON." });
    }
  };

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(INTERACTIVE_CHECKPOINTS_BYO_AI_PROMPT);
      toast({ description: "Skopiowano prompt AI dla punktów kontrolnych." });
    } catch {
      toast({ variant: "destructive", description: "Nie udało się skopiować promptu." });
    }
  };

  return (
    <div className="mt-6 rounded-2xl border border-[#E9DDF0] bg-[#FAF6FA] p-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-left"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-[#2E1C2E]">
          <PauseCircle className="size-4 text-[#6C5CFF]" />
          <span>Punkty kontrolne Wideo / Audio (pauza predykcyjna)</span>
          <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-[#6C5CFF]">
            {value.length}
          </span>
        </div>
        {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
      </button>

      {open && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={addCheckpoint} className="gap-1.5">
              <Plus className="size-3.5" />
              Dodaj punkt
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={copyPrompt} className="gap-1.5">
              <ClipboardCopy className="size-3.5" />
              Kopiuj prompt AI
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setShowJson((s) => !s)}>
              {showJson ? "Ukryj JSON" : "Wklej JSON"}
            </Button>
          </div>

          {showJson && (
            <div className="space-y-2 rounded-xl bg-white p-3">
              <Textarea
                rows={8}
                className="font-mono text-xs"
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
              />
              <Button type="button" size="sm" onClick={applyJson}>
                Zastosuj JSON
              </Button>
            </div>
          )}

          {value.map((cp, idx) => (
            <div key={cp.id} className="space-y-2 rounded-xl border border-[#E5DDF5] bg-white p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Label className="text-xs font-bold">#{idx + 1} · Sekunda:</Label>
                  <Input
                    type="number"
                    min={0}
                    className="h-8 w-24"
                    value={cp.timestampSec}
                    onChange={(e) =>
                      updateItem(idx, { timestampSec: Math.max(0, Number(e.target.value) || 0) })
                    }
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeItem(idx)}
                  className="text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
              <Input
                value={cp.question}
                onChange={(e) => updateItem(idx, { question: e.target.value })}
                placeholder="Pytanie predykcyjne..."
              />
              <div className="grid gap-1.5 sm:grid-cols-2">
                {cp.options.map((opt, oi) => (
                  <div key={oi} className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name={`cp-correct-${cp.id}`}
                      checked={cp.correctOptionIndex === oi}
                      onChange={() => updateItem(idx, { correctOptionIndex: oi })}
                    />
                    <Input
                      value={opt}
                      className="h-8 text-xs"
                      onChange={(e) => {
                        const opts = [...cp.options];
                        opts[oi] = e.target.value;
                        updateItem(idx, { options: opts });
                      }}
                    />
                  </div>
                ))}
              </div>
              <Input
                value={cp.explanation}
                onChange={(e) => updateItem(idx, { explanation: e.target.value })}
                placeholder="Krótkie wyjaśnienie po odpowiedzi..."
                className="text-xs"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
