import { Check, Copy, Shield, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { cn } from "~/lib/utils";

import { AI_PROMPTS, PROMPT_CATEGORIES, assemblePrompt } from "../focusLab.data";

import type { PromptCategory } from "../focusLab.data";

export function AiPromptStarterKit() {
  const [selectedCategory, setSelectedCategory] = useState<PromptCategory | "all">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [fieldValues, setFieldValues] = useState<Record<string, Record<string, string>>>(() => {
    const initial: Record<string, Record<string, string>> = {};
    for (const prompt of AI_PROMPTS) {
      const inner: Record<string, string> = {};
      for (const ph of prompt.placeholders) {
        inner[ph.key] = ph.defaultValue;
      }
      initial[prompt.id] = inner;
    }
    return initial;
  });

  const visiblePrompts = useMemo(
    () =>
      selectedCategory === "all"
        ? AI_PROMPTS
        : AI_PROMPTS.filter((item) => item.category === selectedCategory),
    [selectedCategory],
  );

  const handleFieldChange = (promptId: string, key: string, value: string) => {
    setFieldValues((prev) => ({
      ...prev,
      [promptId]: {
        ...(prev[promptId] ?? {}),
        [key]: value,
      },
    }));
  };

  const handleCopyPrompt = async (promptId: string, assembled: string) => {
    try {
      await navigator.clipboard.writeText(assembled);
      setCopiedId(promptId);
      window.setTimeout(() => setCopiedId((curr) => (curr === promptId ? null : curr)), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#6C5CFF]/25 bg-gradient-to-r from-[#F5F3FF] via-white to-[#FFF4F9] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2E1C2E] text-[#FFA6CC]">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#2E1C2E]">
              Zasada lidera: zawsze weryfikuj odpowiedzi AI
            </p>
            <p className="text-xs text-[#5E4A5E]">
              Te prompty uczą myślenia i sprawdzania hipotez, zamiast oddawać gotowca bez refleksji.
              Podmień pola poniżej i skopiuj gotowe polecenie jednym kliknięciem.
            </p>
          </div>
        </div>
        <Badge className="shrink-0 border-[#FFA6CC]/60 bg-[#FFA6CC]/25 text-[#2E1C2E]">
          <Sparkles className="mr-1 h-3.5 w-3.5 text-[#6C5CFF]" />
          {AI_PROMPTS.length} promptów
        </Badge>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory("all")}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
            selectedCategory === "all"
              ? "border-[#2E1C2E] bg-[#2E1C2E] text-white"
              : "border-[#DFD1E4] bg-white text-[#2E1C2E] hover:border-[#6C5CFF]",
          )}
        >
          Wszystkie ({AI_PROMPTS.length})
        </button>
        {PROMPT_CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                isActive
                  ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                  : "border-[#DFD1E4] bg-white text-[#2E1C2E] hover:border-[#6C5CFF]",
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {visiblePrompts.map((prompt) => {
          const currentFields = fieldValues[prompt.id] ?? {};
          const assembled = assemblePrompt(prompt.template, currentFields);
          const isCopied = copiedId === prompt.id;

          return (
            <Card key={prompt.id} className="flex flex-col border-[#E8DCE8] bg-white shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge className="border-[#6C5CFF]/25 bg-[#6C5CFF]/10 text-[#2E1C2E]">
                    {prompt.category}
                  </Badge>
                </div>
                <CardTitle className="mt-2 text-lg font-bold text-[#2E1C2E]">
                  {prompt.title}
                </CardTitle>
                <CardDescription className="text-xs text-[#5E4A5E]">
                  {prompt.useCase}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {prompt.placeholders.map((ph) => {
                      const inputId = `prompt-${prompt.id}-${ph.key}`;
                      return (
                        <div key={ph.key} className="space-y-1">
                          <label
                            htmlFor={inputId}
                            className="text-[11px] font-semibold text-[#5E4A5E]"
                          >
                            {ph.label}
                          </label>
                          <input
                            id={inputId}
                            type="text"
                            value={currentFields[ph.key] ?? ""}
                            onChange={(event) =>
                              handleFieldChange(prompt.id, ph.key, event.target.value)
                            }
                            className="w-full rounded-lg border border-[#E2D4E6] bg-[#FAF6FA] px-2.5 py-1.5 text-xs text-[#2E1C2E] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-xl border border-[#ECE2EC] bg-[#FAF6FA] p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#6C5CFF]">
                      Gotowy prompt
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#2E1C2E]">{assembled}</p>
                  </div>

                  <p className="text-[11px] text-[#6B576F]">
                    <span className="font-semibold text-[#2E1C2E]">Weryfikacja: </span>
                    {prompt.verifyTip}
                  </p>
                </div>

                <Button
                  type="button"
                  onClick={() => void handleCopyPrompt(prompt.id, assembled)}
                  className={cn(
                    "w-full normal-case tracking-normal",
                    isCopied
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-[#2E1C2E] text-white hover:bg-[#3A2046]",
                  )}
                >
                  {isCopied ? (
                    <Check className="mr-1.5 h-4 w-4" />
                  ) : (
                    <Copy className="mr-1.5 h-4 w-4" />
                  )}
                  {isCopied ? "Skopiowano prompt!" : "Kopiuj prompt"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
