import { Link } from "@remix-run/react";
import { ArrowRight, Compass, Layers, Sparkles, Timer, Users } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { PageWrapper } from "~/components/PageWrapper";
import { Button } from "~/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { setPageTitle } from "~/utils/setPageTitle";

import { AiPromptStarterKit } from "./components/AiPromptStarterKit";
import { PomodoroSprintTimer } from "./components/PomodoroSprintTimer";
import { ProjectCanvasBuilder } from "./components/ProjectCanvasBuilder";
import {
  AI_PROMPTS,
  DEFAULT_CANVAS_STATE,
  DEFAULT_SPRINTS_STATE,
  EMPTY_CANVAS_VALUES,
  getCanvasCompletion,
  readFocusSprints,
  readProjectCanvas,
  writeFocusSprints,
  writeProjectCanvas,
} from "./focusLab.data";

import type { MetaFunction } from "@remix-run/react";
import type {
  CanvasBlockId,
  CanvasTemplate,
  FocusSprintsState,
  ProjectCanvasState,
  SprintPreset,
} from "./focusLab.data";

type FocusLabTab = "timer" | "canvas" | "prompts";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.focusLab");

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function FocusLabPage() {
  const [activeTab, setActiveTab] = useState<FocusLabTab>("timer");
  const [sprintsState, setSprintsState] = useState<FocusSprintsState>(() => ({
    ...DEFAULT_SPRINTS_STATE,
  }));
  const [canvasState, setCanvasState] = useState<ProjectCanvasState>(() => ({
    ...DEFAULT_CANVAS_STATE,
    values: { ...EMPTY_CANVAS_VALUES },
  }));
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setSprintsState(readFocusSprints());
    setCanvasState(readProjectCanvas());
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    writeFocusSprints(sprintsState);
  }, [sprintsState, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    writeProjectCanvas(canvasState);
  }, [canvasState, isHydrated]);

  const canvasCompletion = useMemo(
    () => getCanvasCompletion(canvasState.values),
    [canvasState.values],
  );

  const handleCompleteSprint = useCallback((preset: SprintPreset, goal: string) => {
    setSprintsState((prev) => {
      const today = getTodayIso();
      const nextStreak = prev.lastCompletedDate === today ? prev.streakDays : prev.streakDays + 1;
      return {
        history: [
          {
            id: `sprint-${Date.now()}`,
            presetId: preset.id,
            presetLabel: preset.label,
            goal,
            minutes: preset.minutes,
            xp: preset.xp,
            completedAt: new Date().toISOString(),
          },
          ...prev.history,
        ].slice(0, 12),
        totalMinutes: prev.totalMinutes + preset.minutes,
        totalXp: prev.totalXp + preset.xp,
        streakDays: Math.max(1, nextStreak),
        lastCompletedDate: today,
      };
    });
  }, []);

  const handleChangeCanvasTitle = (projectTitle: string) => {
    setCanvasState((prev) => ({
      ...prev,
      projectTitle,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleChangeCanvasBlock = (blockId: CanvasBlockId, value: string) => {
    setCanvasState((prev) => ({
      ...prev,
      values: { ...prev.values, [blockId]: value },
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleApplyTemplate = (template: CanvasTemplate) => {
    setCanvasState({
      projectTitle: template.projectTitle,
      activeTemplateId: template.id,
      values: { ...template.values },
      updatedAt: new Date().toISOString(),
    });
  };

  const handleResetCanvas = () => {
    setCanvasState({
      projectTitle: "",
      activeTemplateId: null,
      values: { ...EMPTY_CANVAS_VALUES },
      updatedAt: null,
    });
  };

  const breadcrumbs = [
    { title: "Liderzy Jutra", href: "/dashboard" },
    { title: "Focus Lab & Kanwa Projektu", href: "/focus-lab" },
  ];

  return (
    <PageWrapper
      breadcrumbs={breadcrumbs}
      wrapperClassName="min-h-full bg-[#FAF6FA]"
      className="mx-auto max-w-7xl space-y-6 pb-12"
    >
      <section
        className="relative overflow-hidden rounded-2xl p-6 text-white shadow-lg md:p-8"
        style={{
          background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#6C5CFF]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-20 h-56 w-56 rounded-full bg-[#FFA6CC]/20 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFA6CC]/45 bg-[#FFA6CC]/15 px-3 py-1 text-xs font-semibold text-[#FFD2E6]">
              <Sparkles className="h-3.5 w-3.5 text-[#FFA6CC]" />
              Focus Lab · Deep Work &amp; Kanwa Projektu
            </span>
            <h1 className="text-2xl font-bold tracking-tight md:text-4xl">
              Skup się głęboko, zaplanuj projekt i używaj AI mądrze
            </h1>
            <p className="text-sm leading-relaxed text-white/85 md:text-base">
              Zbuduj nawyk pracy bez rozpraszaczy, rozpisz swój pomysł na jednej stronie i
              korzystaj z gotowych promptów AI do nauki oraz walidacji hipotez.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-[460px] lg:shrink-0">
            <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#FFA6CC]">
                Sprinty
              </p>
              <p className="mt-1 text-xl font-bold">{sprintsState.history.length}</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#FFA6CC]">
                Focus XP
              </p>
              <p className="mt-1 text-xl font-bold">{sprintsState.totalXp}</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#FFA6CC]">
                Kanwa
              </p>
              <p className="mt-1 text-xl font-bold">{canvasCompletion.percent}%</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#FFA6CC]">
                Prompty
              </p>
              <p className="mt-1 text-xl font-bold">{AI_PROMPTS.length}</p>
            </div>
          </div>
        </div>
      </section>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as FocusLabTab)}
        className="space-y-6"
      >
        <TabsList className="grid h-auto w-full grid-cols-1 gap-1.5 rounded-2xl border border-[#E8DCE8] bg-white p-1.5 shadow-sm sm:grid-cols-3">
          <TabsTrigger
            value="timer"
            className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#4A374C] data-[state=active]:bg-[#6C5CFF] data-[state=active]:text-white data-[state=active]:shadow-sm"
          >
            <Timer className="h-4 w-4" />
            Deep Focus Sprint
          </TabsTrigger>
          <TabsTrigger
            value="canvas"
            className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#4A374C] data-[state=active]:bg-[#6C5CFF] data-[state=active]:text-white data-[state=active]:shadow-sm"
          >
            <Layers className="h-4 w-4" />
            Kanwa Projektu
          </TabsTrigger>
          <TabsTrigger
            value="prompts"
            className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#4A374C] data-[state=active]:bg-[#6C5CFF] data-[state=active]:text-white data-[state=active]:shadow-sm"
          >
            <Sparkles className="h-4 w-4" />
            AI Prompt Kit
          </TabsTrigger>
        </TabsList>

        <TabsContent value="timer" className="mt-0">
          <PomodoroSprintTimer
            sprintsState={sprintsState}
            onCompleteSprint={handleCompleteSprint}
          />
        </TabsContent>

        <TabsContent value="canvas" className="mt-0">
          <ProjectCanvasBuilder
            canvas={canvasState}
            onChangeTitle={handleChangeCanvasTitle}
            onChangeBlock={handleChangeCanvasBlock}
            onApplyTemplate={handleApplyTemplate}
            onResetCanvas={handleResetCanvas}
          />
        </TabsContent>

        <TabsContent value="prompts" className="mt-0">
          <AiPromptStarterKit />
        </TabsContent>
      </Tabs>

      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8DCE8] bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-[#2E1C2E]">
            Połącz Focus Lab z resztą ścieżki Lidera Jutra
          </h2>
          <p className="mt-0.5 text-sm text-[#5E4A5E]">
            Skonsultuj swoją kanwę z mentorem, rozwiń kompetencje albo zobacz swój Paszport Lidera.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            asChild
            size="sm"
            variant="secondary"
            className="border-[#DFD1E4] text-[#2E1C2E] normal-case tracking-normal"
          >
            <Link to="/future-skills">
              <Compass className="mr-1.5 h-4 w-4 text-[#6C5CFF]" />
              Kompetencje &amp; TeenBond
            </Link>
          </Button>
          <Button
            asChild
            size="sm"
            variant="secondary"
            className="border-[#DFD1E4] text-[#2E1C2E] normal-case tracking-normal"
          >
            <Link to="/mentoring">
              <Users className="mr-1.5 h-4 w-4 text-[#6C5CFF]" />
              Mentoring
            </Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="bg-[#2E1C2E] text-white normal-case tracking-normal hover:bg-[#3A2046]"
          >
            <Link to="/portfolio">
              Paszport Lidera
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </PageWrapper>
  );
}
