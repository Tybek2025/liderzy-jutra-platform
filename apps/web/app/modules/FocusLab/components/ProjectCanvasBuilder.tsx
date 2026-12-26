import { Check, Copy, Download, Layers, RotateCcw, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Progress } from "~/components/ui/progress";
import { cn } from "~/lib/utils";

import {
  CANVAS_BLOCKS,
  CANVAS_TEMPLATES,
  build60SecondPitch,
  exportCanvasToMarkdown,
  getCanvasCompletion,
} from "../focusLab.data";

import type { CanvasBlockId, CanvasTemplate, ProjectCanvasState } from "../focusLab.data";

interface ProjectCanvasBuilderProps {
  canvas: ProjectCanvasState;
  onChangeTitle: (title: string) => void;
  onChangeBlock: (blockId: CanvasBlockId, value: string) => void;
  onApplyTemplate: (template: CanvasTemplate) => void;
  onResetCanvas: () => void;
}

export function ProjectCanvasBuilder({
  canvas,
  onChangeTitle,
  onChangeBlock,
  onApplyTemplate,
  onResetCanvas,
}: ProjectCanvasBuilderProps) {
  const [copiedPitch, setCopiedPitch] = useState(false);

  const completion = useMemo(() => getCanvasCompletion(canvas.values), [canvas.values]);

  const handleCopyPitch = async () => {
    const pitch = build60SecondPitch(canvas);
    try {
      await navigator.clipboard.writeText(pitch);
      setCopiedPitch(true);
      window.setTimeout(() => setCopiedPitch(false), 2200);
    } catch {
      setCopiedPitch(false);
    }
  };

  const handleDownloadMarkdown = () => {
    const markdown = exportCanvasToMarkdown(canvas);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    const slug = (canvas.projectTitle.trim() || "kanwa-projektu")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    anchor.href = url;
    anchor.download = `${slug || "kanwa-projektu"}.md`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card className="border-[#E8DCE8] bg-white shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <Badge className="border-[#FFA6CC]/60 bg-[#FFA6CC]/20 text-[#2E1C2E]">
                <Layers className="mr-1 h-3.5 w-3.5 text-[#6C5CFF]" />
                1-stronicowa Kanwa Projektu
              </Badge>
              <CardTitle className="text-xl font-bold text-[#2E1C2E]">
                Zamień pomysł w konkretny plan działania
              </CardTitle>
              <CardDescription className="text-[#5E4A5E]">
                Wybierz gotowy szablon startowy albo wpisz własny projekt. Wszystko zapisuje się
                automatycznie.
              </CardDescription>
            </div>
            <div className="w-full max-w-[200px] rounded-xl border border-[#ECE2EC] bg-[#FAF6FA] p-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#5E4A5E]">Kompletność</span>
                <span className="text-[#6C5CFF]">
                  {completion.filled}/{completion.total} ({completion.percent}%)
                </span>
              </div>
              <Progress
                value={completion.percent}
                className="mt-2 h-2 bg-[#E9DCEB]"
                indicatorClassName="bg-[#6C5CFF]"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#5E4A5E]">Szablony startowe:</span>
            {CANVAS_TEMPLATES.map((template) => {
              const isSelected = canvas.activeTemplateId === template.id;
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => onApplyTemplate(template)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                    isSelected
                      ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                      : "border-[#DFD1E4] bg-[#FAF6FA] text-[#2E1C2E] hover:border-[#6C5CFF]",
                  )}
                >
                  <Sparkles className="h-3 w-3" />
                  {template.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1.5">
              <label htmlFor="canvas-project-title" className="text-xs font-bold text-[#2E1C2E]">
                Nazwa Twojego projektu
              </label>
              <input
                id="canvas-project-title"
                type="text"
                value={canvas.projectTitle}
                onChange={(event) => onChangeTitle(event.target.value)}
                placeholder="Np. Strefa Pierwszych Projektów w Liceum"
                className="w-full rounded-xl border border-[#DFD1E4] bg-[#FAF6FA] px-3.5 py-2.5 text-sm font-semibold text-[#2E1C2E] placeholder:font-normal placeholder:text-[#96829B] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => void handleCopyPitch()}
                className="h-10 rounded-xl bg-[#6C5CFF] px-4 text-xs font-semibold normal-case tracking-normal text-white hover:bg-[#5848E8]"
              >
                {copiedPitch ? (
                  <Check className="mr-1.5 h-3.5 w-3.5" />
                ) : (
                  <Copy className="mr-1.5 h-3.5 w-3.5" />
                )}
                {copiedPitch ? "Skopiowano pitch!" : "Kopiuj 60-sekundowy Pitch"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={handleDownloadMarkdown}
                className="h-10 rounded-xl border-[#DFD1E4] px-4 text-xs font-semibold normal-case tracking-normal text-[#2E1C2E]"
              >
                <Download className="mr-1.5 h-3.5 w-3.5 text-[#6C5CFF]" />
                Eksportuj (.md)
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={onResetCanvas}
                className="h-10 rounded-xl px-3 text-xs font-semibold normal-case tracking-normal text-[#5E4A5E]"
              >
                <RotateCcw className="mr-1 h-3.5 w-3.5" />
                Wyczyść
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {CANVAS_BLOCKS.map((block) => {
          const inputId = `canvas-block-${block.id}`;
          const value = canvas.values[block.id];
          const isFilled = value.trim().length > 0;
          return (
            <Card
              key={block.id}
              className={cn(
                "border transition-colors",
                isFilled ? "border-[#6C5CFF]/40 bg-white shadow-sm" : "border-[#E8DCE8] bg-white",
              )}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex h-6 w-6 items-center justify-center rounded-lg text-xs font-bold",
                      isFilled ? "bg-[#2E1C2E] text-[#FFA6CC]" : "bg-[#EFE4F0] text-[#5E4A5E]",
                    )}
                  >
                    {block.order}
                  </span>
                  <label htmlFor={inputId} className="text-sm font-bold text-[#2E1C2E]">
                    {block.title}
                  </label>
                </div>
                <CardDescription className="text-xs text-[#6B576F]">{block.hint}</CardDescription>
              </CardHeader>
              <CardContent>
                <textarea
                  id={inputId}
                  rows={4}
                  value={value}
                  onChange={(event) => onChangeBlock(block.id, event.target.value)}
                  placeholder={block.placeholder}
                  className="w-full rounded-xl border border-[#E5D7E8] bg-[#FAF6FA] px-3 py-2.5 text-sm leading-relaxed text-[#2E1C2E] placeholder:text-[#98849D] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
                />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
