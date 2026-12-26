import { Link } from "@remix-run/react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  Download,
  FileText,
  Flame,
  Import,
  Layers,
  Plus,
  Printer,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

import { PageWrapper } from "~/components/PageWrapper";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Progress } from "~/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Textarea } from "~/components/ui/textarea";
import { cn } from "~/lib/utils";
import { setPageTitle } from "~/utils/setPageTitle";

import { ContributionHeatmap } from "./components/ContributionHeatmap";
import { SquadRolesPanel } from "./components/SquadRolesPanel";
import {
  applyStarterMission,
  computeCheckInStats,
  createDefaultStudioState,
  exportCaseStudyToMarkdown,
  getMilestoneProgress,
  hasSavedFocusLabCanvas,
  importFromFocusLab,
  MILESTONES,
  readProjectStudioState,
  SQUAD_ROLES,
  STARTER_MISSIONS,
  writeProjectStudioState,
} from "./projectStudio.data";

import type { MetaFunction } from "@remix-run/react";
import type { FormEvent } from "react";
import type {
  CheckInEntry,
  MilestoneId,
  ProjectStudioState,
  SquadRoleId,
  StarterMission,
} from "./projectStudio.data";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.projects");

type StudioTab = "plan" | "heatmap" | "squad";

export default function ProjectStudioPage() {
  const [activeTab, setActiveTab] = useState<StudioTab>("plan");
  const [state, setState] = useState<ProjectStudioState>(() => createDefaultStudioState());
  const [hydrated, setHydrated] = useState(false);
  const [hasFocusCanvas, setHasFocusCanvas] = useState(false);

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskMilestone, setNewTaskMilestone] = useState<MilestoneId>("start");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setState(readProjectStudioState());
    setHasFocusCanvas(hasSavedFocusLabCanvas());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeProjectStudioState(state);
  }, [state, hydrated]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const progress = getMilestoneProgress(state);
  const checkInStats = computeCheckInStats(state.checkIns);

  const breadcrumbs = [
    { title: "Liderzy Jutra", href: "/dashboard" },
    { title: "Studio Projektów 30 Dni", href: "/projects" },
  ];

  const handleImportFocusLab = () => {
    const { nextState, importedFields } = importFromFocusLab(state);
    if (importedFields === 0) {
      setNotice("Kanwa w Focus Lab jest pusta — uzupełnij ją najpierw w /focus-lab!");
      return;
    }
    setState(nextState);
    setNotice(`Zaimportowano ${importedFields} pól z Twojej kanwy w Focus Lab!`);
  };

  const handleApplyMission = (mission: StarterMission) => {
    setState((prev) => applyStarterMission(prev, mission));
    setNotice(`Załadowano szablon misji: „${mission.name}”.`);
  };

  const handleToggleTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  };

  const handleAddTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;

    setState((prev) => ({
      ...prev,
      tasks: [
        ...prev.tasks,
        {
          id: `task-custom-${Date.now()}`,
          milestoneId: newTaskMilestone,
          title: trimmed,
          done: false,
        },
      ],
    }));
    setNewTaskTitle("");
    setNotice("Dodano zadanie do planu 30 dni.");
  };

  const handleAddCheckIn = (entry: CheckInEntry) => {
    setState((prev) => ({
      ...prev,
      checkIns: [entry, ...prev.checkIns],
    }));
    setNotice("Zapisano dzienny check-in — heatmapa zaktualizowana!");
  };

  const handleDeleteCheckIn = (entryId: string) => {
    setState((prev) => ({
      ...prev,
      checkIns: prev.checkIns.filter((c) => c.id !== entryId),
    }));
  };

  const handleUpdateRole = (
    roleId: SquadRoleId,
    patch: { memberAlias?: string; focusNote?: string },
  ) => {
    setState((prev) => ({
      ...prev,
      squad: {
        ...prev.squad,
        [roleId]: {
          ...prev.squad[roleId],
          ...patch,
        },
      },
    }));
  };

  const handleCopyText = async (text: string, successMessage: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(successMessage);
    } catch {
      setNotice("Nie udało się skopiować automatycznie — użyj eksportu Markdown (.md).");
    }
  };

  const handleExportCaseStudy = () => {
    const markdown = exportCaseStudyToMarkdown(state);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `case-study-projektu-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Pobrano Case Study (.md) — gotowe do stypendium, Zwolnionych z Teorii i CV!");
  };

  const handlePrintCaseStudy = () => {
    setActiveTab("squad");
    window.setTimeout(() => {
      window.print();
    }, 80);
  };

  return (
    <PageWrapper
      breadcrumbs={breadcrumbs}
      className="min-h-screen bg-[#FAF6FA] print:bg-white print:p-0"
      wrapperClassName="bg-[#FAF6FA] print:bg-white"
    >
      <div className="mx-auto max-w-7xl space-y-6 pb-12 print:max-w-none print:space-y-4 print:pb-0">
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-3 rounded-xl border border-[#6C5CFF]/30 bg-[#2E1C2E] px-4 py-3 text-sm text-white shadow-md print:hidden"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4 shrink-0 text-[#FFA6CC]" />
              {notice}
            </span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs font-semibold text-[#FFA6CC] hover:underline"
            >
              Zamknij
            </button>
          </div>
        )}

        {/* Hero banner */}
        <section
          className="relative overflow-hidden rounded-2xl p-6 text-white shadow-lg sm:p-8 print:hidden"
          style={{
            background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-[#FFA6CC]/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-1/3 size-72 rounded-full bg-[#6C5CFF]/25 blur-3xl"
          />

          <div className="relative z-10 grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FFA6CC]/40 bg-[#FFA6CC]/15 px-3.5 py-1 text-xs font-semibold text-[#FFA6CC]">
                <Sparkles className="size-3.5" />
                Wyzwanie 30 Dni • Od pomysłu do Case Study
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
                Studio Projektów <span className="text-[#FFA6CC]">30 Dni</span>
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                Przekuj kanwę z Focus Lab w 4 konkretne etapy realizacji, rób 2-minutowy dzienny
                check-in i wygeneruj gotowe Case Study do Zwolnionych z Teorii, stypendium lub
                Paszportu Lidera.
              </p>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleImportFocusLab}
                  className="gap-1.5 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
                >
                  <Import className="size-4" />
                  {hasFocusCanvas ? "Zaimportuj z Focus Lab" : "Połącz z Focus Lab"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline-inverse"
                  onClick={handleExportCaseStudy}
                  className="gap-1.5 border-white/40 bg-white/10 normal-case tracking-normal text-white hover:bg-white/20"
                >
                  <Download className="size-4" />
                  Eksportuj Case Study (.md)
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline-inverse"
                  onClick={handlePrintCaseStudy}
                  className="gap-1.5 border-white/40 bg-white/10 normal-case tracking-normal text-white hover:bg-white/20"
                >
                  <Printer className="size-4" />
                  Drukuj / Zapisz PDF
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:col-span-4">
              <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-xs font-medium text-white/75">Postęp 30 dni</p>
                <p className="mt-1 text-2xl font-bold text-white">{progress.overallPercent}%</p>
                <p className="mt-0.5 text-[11px] text-[#FFA6CC]">4 etapy realizacji</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-xs font-medium text-white/75">Zadania gotowe</p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {progress.completedTasks}/{progress.totalTasks}
                </p>
                <p className="mt-0.5 text-[11px] text-white/70">checklista projektu</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-xs font-medium text-white/75">Dni z check-inem</p>
                <p className="mt-1 text-2xl font-bold text-white">{checkInStats.activeDays}/30</p>
                <p className="mt-0.5 text-[11px] text-white/70">{checkInStats.totalMinutes} min</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-xs font-medium text-white/75">Aktualny streak</p>
                <p className="mt-1 flex items-center gap-1 text-2xl font-bold text-white">
                  <Flame className="size-5 text-[#FFA6CC]" />
                  {checkInStats.currentStreak}
                </p>
                <p className="mt-0.5 text-[11px] text-white/70">dni z rzędu</p>
              </div>
            </div>
          </div>
        </section>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as StudioTab)}
          className="space-y-5"
        >
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl border border-[#E9DDF0] bg-white p-1.5 sm:w-auto print:hidden">
            <TabsTrigger
              value="plan"
              className="gap-2 rounded-lg px-4 py-2 text-sm text-[#5D4A62] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
            >
              <Layers className="size-4" />
              Plan 30 Dni
            </TabsTrigger>
            <TabsTrigger
              value="heatmap"
              className="gap-2 rounded-lg px-4 py-2 text-sm text-[#5D4A62] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
            >
              <CalendarDays className="size-4" />
              Check-in &amp; Heatmapa
            </TabsTrigger>
            <TabsTrigger
              value="squad"
              className="gap-2 rounded-lg px-4 py-2 text-sm text-[#5D4A62] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
            >
              <Users className="size-4" />
              Zespół &amp; Case Study
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Plan 30 Dni */}
          <TabsContent value="plan" className="space-y-6">
            {/* Starter mission templates */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#5D4A62]">Szablony startowe:</span>
              {STARTER_MISSIONS.map((mission) => (
                <button
                  key={mission.id}
                  type="button"
                  onClick={() => handleApplyMission(mission)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    state.activeMissionId === mission.id
                      ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                      : "border-[#E9DDF0] bg-white text-[#2E1C2E] hover:border-[#6C5CFF]",
                  )}
                >
                  {mission.name}
                </button>
              ))}
            </div>

            {/* Project overview editor */}
            <Card className="border-[#E9DDF0] bg-white">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-base font-bold text-[#2E1C2E]">
                    Karta projektu
                  </CardTitle>
                  {state.importedFromFocusLabAt && (
                    <Badge className="border-0 bg-[#6C5CFF]/10 text-[11px] font-semibold text-[#3C22A9]">
                      Z Focus Lab: {state.importedFromFocusLabAt}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="ps-title" className="text-xs font-semibold text-[#2E1C2E]">
                    Nazwa projektu
                  </Label>
                  <Input
                    id="ps-title"
                    fieldSize="sm"
                    value={state.projectTitle}
                    onChange={(e) =>
                      setState((prev) => ({ ...prev, projectTitle: e.target.value }))
                    }
                    className="mt-1 bg-[#FAF6FA]"
                  />
                </div>
                <div>
                  <Label htmlFor="ps-metric" className="text-xs font-semibold text-[#2E1C2E]">
                    Miernik sukcesu (liczba / efekt)
                  </Label>
                  <Input
                    id="ps-metric"
                    fieldSize="sm"
                    value={state.impactMetric}
                    onChange={(e) =>
                      setState((prev) => ({ ...prev, impactMetric: e.target.value }))
                    }
                    className="mt-1 bg-[#FAF6FA]"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="ps-summary" className="text-xs font-semibold text-[#2E1C2E]">
                    Krótki opis (do Case Study i prezentacji)
                  </Label>
                  <Textarea
                    id="ps-summary"
                    value={state.summary}
                    onChange={(e) => setState((prev) => ({ ...prev, summary: e.target.value }))}
                    className="mt-1 min-h-[70px] bg-[#FAF6FA] text-sm"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Add custom task */}
            <form
              onSubmit={handleAddTask}
              className="flex flex-col gap-2.5 rounded-xl border border-[#E9DDF0] bg-white p-4 sm:flex-row sm:items-end"
            >
              <div className="flex-1">
                <Label htmlFor="ps-new-task" className="text-xs font-semibold text-[#2E1C2E]">
                  Dodaj własne zadanie do harmonogramu
                </Label>
                <Input
                  id="ps-new-task"
                  fieldSize="sm"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="np. Przygotować 10-slajdową prezentację dla szkoły"
                  className="mt-1 bg-[#FAF6FA]"
                />
              </div>
              <div className="sm:w-48">
                <Label htmlFor="ps-milestone-select" className="text-xs font-semibold text-[#2E1C2E]">
                  Etap
                </Label>
                <select
                  id="ps-milestone-select"
                  value={newTaskMilestone}
                  onChange={(e) => setNewTaskMilestone(e.target.value as MilestoneId)}
                  className="mt-1 h-10 w-full rounded-lg border border-mds-border-strong bg-[#FAF6FA] px-3 text-sm text-[#2E1C2E] focus:border-[#6C5CFF] focus:outline-none focus:ring-1 focus:ring-[#6C5CFF]"
                >
                  {MILESTONES.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.order}. {m.title} ({m.dayRange})
                    </option>
                  ))}
                </select>
              </div>
              <Button
                type="submit"
                disabled={!newTaskTitle.trim()}
                className="gap-1.5 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
              >
                <Plus className="size-4" />
                Dodaj
              </Button>
            </form>

            {/* 4 Milestone cards */}
            <div className="grid gap-5 lg:grid-cols-2">
              {MILESTONES.map((milestone) => {
                const mTasks = state.tasks.filter((t) => t.milestoneId === milestone.id);
                const mProgress = progress.byMilestone[milestone.id];

                return (
                  <Card
                    key={milestone.id}
                    className="overflow-hidden border-[#E9DDF0] bg-white"
                  >
                    <div
                      className="h-1.5 w-full"
                      style={{ backgroundColor: milestone.accentColor }}
                    />
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-[#FAF6FA] px-2.5 py-0.5 text-xs font-bold text-[#3C22A9]">
                          {milestone.dayRange}
                        </span>
                        <span className="text-xs font-semibold text-[#5D4A62]">
                          {mProgress.done}/{mProgress.total} ({mProgress.percent}%)
                        </span>
                      </div>
                      <CardTitle className="mt-1 text-lg font-bold text-[#2E1C2E]">
                        {milestone.order}. {milestone.title}
                      </CardTitle>
                      <CardDescription className="text-xs text-[#5D4A62]">
                        {milestone.subtitle}
                      </CardDescription>
                      <Progress
                        value={mProgress.percent}
                        className="mt-2 h-2 bg-[#EFE7F3]"
                        indicatorClassName="bg-[#6C5CFF]"
                      />
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {mTasks.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-[#D8C7E2] p-3 text-center text-xs text-[#5D4A62]">
                          Brak zadań w tym etapie. Dodaj własne powyżej!
                        </p>
                      ) : (
                        mTasks.map((task) => (
                          <div
                            key={task.id}
                            className={cn(
                              "flex items-start justify-between gap-2 rounded-lg border px-3 py-2.5 transition-colors",
                              task.done
                                ? "border-emerald-200 bg-emerald-50/50"
                                : "border-[#E9DDF0] bg-[#FAF6FA]",
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => handleToggleTask(task.id)}
                              className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                            >
                              {task.done ? (
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                              ) : (
                                <Circle className="mt-0.5 size-4 shrink-0 text-[#B8A6C2]" />
                              )}
                              <span
                                className={cn(
                                  "text-sm leading-snug",
                                  task.done
                                    ? "text-[#4D6B59] line-through"
                                    : "text-[#2E1C2E]",
                                )}
                              >
                                {task.title}
                              </span>
                            </button>
                            <button
                              type="button"
                              aria-label={`Usuń zadanie ${task.title}`}
                              onClick={() => handleDeleteTask(task.id)}
                              className="shrink-0 p-1 text-[#9B88A3] hover:text-rose-600"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* TAB 2: Heatmap */}
          <TabsContent value="heatmap" className="print:hidden">
            <ContributionHeatmap
              checkIns={state.checkIns}
              onAddCheckIn={handleAddCheckIn}
              onDeleteCheckIn={handleDeleteCheckIn}
            />
          </TabsContent>

          {/* TAB 3: Squad & Printable Case Study */}
          <TabsContent value="squad" className="space-y-6">
            <div className="print:hidden">
              <SquadRolesPanel
                state={state}
                onUpdateRole={handleUpdateRole}
                onCopyText={handleCopyText}
              />
            </div>

            {/* Printable Case Study Preview */}
            <Card className="border-[#E9DDF0] bg-white print:border-[#2E1C2E] print:shadow-none">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg font-bold text-[#2E1C2E]">
                      <FileText className="size-5 text-[#6C5CFF] print:hidden" />
                      Podgląd Case Study (do druku / PDF)
                    </CardTitle>
                    <CardDescription className="text-xs text-[#5D4A62]">
                      Gotowy dokument pod stypendium, Zwolnieni z Teorii lub załącznik do Paszportu
                      Lidera.
                    </CardDescription>
                  </div>
                  <div className="flex gap-2 print:hidden">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleExportCaseStudy}
                      className="gap-1.5 border-[#D8C7E2] normal-case tracking-normal"
                    >
                      <Download className="size-4 text-[#6C5CFF]" />
                      Pobierz .md
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => window.print()}
                      className="gap-1.5 bg-[#2E1C2E] normal-case tracking-normal text-white"
                    >
                      <Printer className="size-4" />
                      Drukuj PDF
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl bg-[#FAF6FA] p-4">
                  <h3 className="text-xl font-bold text-[#2E1C2E]">{state.projectTitle}</h3>
                  <p className="mt-1 text-sm text-[#4F3D55]">{state.summary}</p>
                </div>

                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <div className="rounded-lg border border-[#E9DDF0] p-3">
                    <p className="text-xs font-bold uppercase text-[#6C5CFF]">Problem</p>
                    <p className="mt-1 text-[#2E1C2E]">{state.problem}</p>
                  </div>
                  <div className="rounded-lg border border-[#E9DDF0] p-3">
                    <p className="text-xs font-bold uppercase text-[#6C5CFF]">Grupa docelowa</p>
                    <p className="mt-1 text-[#2E1C2E]">{state.targetAudience}</p>
                  </div>
                  <div className="rounded-lg border border-[#E9DDF0] p-3">
                    <p className="text-xs font-bold uppercase text-[#6C5CFF]">Rozwiązanie / MVP</p>
                    <p className="mt-1 text-[#2E1C2E]">{state.mvpSummary}</p>
                  </div>
                  <div className="rounded-lg border border-[#E9DDF0] p-3">
                    <p className="text-xs font-bold uppercase text-[#6C5CFF]">Miernik sukcesu</p>
                    <p className="mt-1 text-[#2E1C2E]">{state.impactMetric}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {SQUAD_ROLES.map((role) => (
                    <div key={role.id} className="rounded-lg bg-[#FAF6FA] p-3 text-xs">
                      <p className="font-bold text-[#2E1C2E]">{role.shortLabel}</p>
                      <p className="mt-0.5 text-[#5D4A62]">
                        {state.squad[role.id].memberAlias.trim() || "Do przydzielenia"}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Cross-module footer */}
        <div className="grid gap-3 sm:grid-cols-3 print:hidden">
          {[
            { label: "Focus Lab & Kanwa", href: "/focus-lab", desc: "Zbuduj 1-stronicową kanwę i pitch" },
            { label: "Mentoring 1:1", href: "/mentoring", desc: "Skonsultuj projekt z mentorem" },
            { label: "Paszport Lidera", href: "/portfolio", desc: "Pokaż efekty w certyfikacie PDF" },
          ].map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="group flex items-center justify-between rounded-xl border border-[#E9DDF0] bg-white p-4 transition-all hover:border-[#6C5CFF] hover:shadow-sm"
            >
              <div>
                <p className="text-sm font-bold text-[#2E1C2E] group-hover:text-[#6C5CFF]">
                  {item.label}
                </p>
                <p className="text-xs text-[#5D4A62]">{item.desc}</p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-[#6C5CFF] transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}

export { ProjectStudioPage };
