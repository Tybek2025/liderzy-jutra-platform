import {
  Bookmark,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Download,
  FileText,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  Users,
} from "lucide-react";
import { useState, type FormEvent } from "react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Checkbox } from "~/components/ui/checkbox";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Progress } from "~/components/ui/progress";
import { Textarea } from "~/components/ui/textarea";
import { cn } from "~/lib/utils";

import {
  DEFAULT_PREP_CHECKLIST,
  exportWorkspaceToMarkdown,
  type GoalCategory,
  type MentoringProgram,
  type MentoringWorkspaceState,
  type MentorProfile,
  type SessionNote,
  type SmartGoal,
} from "../mentoring.data";

interface MentoringGoalsWorkspaceProps {
  workspace: MentoringWorkspaceState;
  programs: MentoringProgram[];
  mentors: MentorProfile[];
  onUpdateWorkspace: (updater: (prev: MentoringWorkspaceState) => MentoringWorkspaceState) => void;
  onBrowsePrograms: () => void;
  onBrowseMentors: () => void;
  onOpenMatcher: () => void;
  onNotify: (message: string) => void;
}

const GOAL_CATEGORIES: GoalCategory[] = [
  "Liderstwo",
  "Projekt / Startup",
  "Komunikacja",
  "Nawyki",
];

export function MentoringGoalsWorkspace({
  workspace,
  programs,
  mentors,
  onUpdateWorkspace,
  onBrowsePrograms,
  onBrowseMentors,
  onOpenMatcher,
  onNotify,
}: MentoringGoalsWorkspaceProps) {
  const [goalTitle, setGoalTitle] = useState("");
  const [goalMetric, setGoalMetric] = useState("");
  const [goalDueDate, setGoalDueDate] = useState("Za 14 dni");
  const [goalCategory, setGoalCategory] = useState<GoalCategory>("Liderstwo");

  const [newChecklistItem, setNewChecklistItem] = useState("");

  const [noteTopic, setNoteTopic] = useState("");
  const [noteMentorName, setNoteMentorName] = useState(
    mentors[0]?.name ?? "Katarzyna Nowak",
  );
  const [noteSummary, setNoteSummary] = useState("");
  const [noteNextSteps, setNoteNextSteps] = useState("");

  const enrolledPrograms = programs.filter((p) => workspace.enrolledProgramIds.includes(p.id));
  const savedMentors = mentors.filter((m) => workspace.bookmarkedMentorIds.includes(m.id));

  const completedGoalsCount = workspace.goals.filter((g) => g.completed).length;
  const goalsProgress =
    workspace.goals.length > 0
      ? Math.round((completedGoalsCount / workspace.goals.length) * 100)
      : 0;

  const checkedPrepCount = workspace.prepChecklist.filter((item) => item.checked).length;

  const handleAddGoal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = goalTitle.trim();
    if (!trimmed) return;

    const newGoal: SmartGoal = {
      id: `goal-${Date.now()}`,
      title: trimmed,
      metric: goalMetric.trim() || "Mierzalny efekt potwierdzony podczas sesji",
      dueDate: goalDueDate.trim() || "Do następnej sesji",
      category: goalCategory,
      completed: false,
    };

    onUpdateWorkspace((prev) => ({
      ...prev,
      goals: [newGoal, ...prev.goals],
    }));

    setGoalTitle("");
    setGoalMetric("");
    onNotify("Dodano nowy cel SMART do Twojego planu.");
  };

  const handleToggleGoal = (goalId: string) => {
    onUpdateWorkspace((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === goalId ? { ...g, completed: !g.completed } : g)),
    }));
  };

  const handleDeleteGoal = (goalId: string) => {
    onUpdateWorkspace((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== goalId),
    }));
  };

  const handleToggleChecklist = (itemId: string) => {
    onUpdateWorkspace((prev) => ({
      ...prev,
      prepChecklist: prev.prepChecklist.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item,
      ),
    }));
  };

  const handleAddChecklistItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newChecklistItem.trim();
    if (!trimmed) return;

    onUpdateWorkspace((prev) => ({
      ...prev,
      prepChecklist: [
        ...prev.prepChecklist,
        { id: `prep-${Date.now()}`, label: trimmed, checked: false },
      ],
    }));
    setNewChecklistItem("");
  };

  const handleDeleteChecklistItem = (itemId: string) => {
    onUpdateWorkspace((prev) => ({
      ...prev,
      prepChecklist: prev.prepChecklist.filter((item) => item.id !== itemId),
    }));
  };

  const handleResetChecklist = () => {
    onUpdateWorkspace((prev) => ({
      ...prev,
      prepChecklist: DEFAULT_PREP_CHECKLIST.map((item) => ({ ...item })),
    }));
    onNotify("Przywrócono domyślną checklistę przed sesją.");
  };

  const handleAddNote = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTopic = noteTopic.trim();
    const trimmedSummary = noteSummary.trim();
    if (!trimmedTopic || !trimmedSummary) return;

    const newNote: SessionNote = {
      id: `note-${Date.now()}`,
      date: new Date().toLocaleDateString("pl-PL"),
      mentorName: noteMentorName,
      topic: trimmedTopic,
      summary: trimmedSummary,
      nextSteps: noteNextSteps.trim() || "Ustalić kolejny termin rozmowy i podsumować progres.",
    };

    onUpdateWorkspace((prev) => ({
      ...prev,
      sessionNotes: [newNote, ...prev.sessionNotes],
    }));

    setNoteTopic("");
    setNoteSummary("");
    setNoteNextSteps("");
    onNotify("Zapisano notatkę z sesji mentoringowej.");
  };

  const handleDeleteNote = (noteId: string) => {
    onUpdateWorkspace((prev) => ({
      ...prev,
      sessionNotes: prev.sessionNotes.filter((n) => n.id !== noteId),
    }));
  };

  const handleRemoveProgram = (programId: string) => {
    onUpdateWorkspace((prev) => ({
      ...prev,
      enrolledProgramIds: prev.enrolledProgramIds.filter((id) => id !== programId),
    }));
  };

  const handleRemoveMentor = (mentorId: string) => {
    onUpdateWorkspace((prev) => ({
      ...prev,
      bookmarkedMentorIds: prev.bookmarkedMentorIds.filter((id) => id !== mentorId),
    }));
  };

  const handleExportMarkdown = () => {
    const markdown = exportWorkspaceToMarkdown(workspace, programs, mentors);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `plan-mentoringowy-liderzy-jutra-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify("Pobrano plan mentoringowy (.md) — możesz wysłać go swojemu mentorowi!");
  };

  return (
    <div className="space-y-6">
      {/* Top export & summary bar */}
      <Card className="border-[#E9DDF0] bg-white">
        <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-[#2E1C2E]">
                Dziennik Celów i Sesji Mentoringowych
              </h2>
              <Badge className="border-0 bg-[#6C5CFF]/10 text-[#3C22A9]">
                Zapis lokalny w przeglądarce
              </Badge>
            </div>
            <p className="text-sm text-[#5D4A62]">
              Zbieraj cele SMART, przygotowuj pytania przed spotkaniem i wyeksportuj gotowy brief
              dla mentora jednym kliknięciem.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onOpenMatcher}
              className="gap-1.5 border-[#D8C7E2] normal-case tracking-normal text-[#2E1C2E]"
            >
              <Sparkles className="size-4 text-[#6C5CFF]" />
              Dobierz mentora
            </Button>
            <Button
              type="button"
              onClick={handleExportMarkdown}
              className="gap-1.5 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
            >
              <Download className="size-4" />
              Eksportuj plan mentoringowy (.md)
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Enrolled programs & bookmarked mentors */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-[#E9DDF0] bg-white">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base text-[#2E1C2E]">
                <Bookmark className="size-4 text-[#6C5CFF]" />
                Zapisane programy ({enrolledPrograms.length})
              </CardTitle>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onBrowsePrograms}
                className="normal-case tracking-normal text-[#6C5CFF]"
              >
                Przeglądaj
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {enrolledPrograms.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#D8C7E2] bg-[#FAF6FA] p-4 text-center text-sm text-[#5D4A62]">
                Nie masz jeszcze zapisanego programu. Wybierz ścieżkę w zakładce{" "}
                <button
                  type="button"
                  onClick={onBrowsePrograms}
                  className="font-semibold text-[#6C5CFF] underline underline-offset-2"
                >
                  Programy mentoringowe
                </button>{" "}
                lub uruchom matcher 60s.
              </div>
            ) : (
              enrolledPrograms.map((program) => (
                <div
                  key={program.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#E9DDF0] bg-[#FAF6FA] px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#2E1C2E]">{program.title}</p>
                    <p className="truncate text-xs text-[#5D4A62]">
                      {program.durationLabel} • {program.primaryTag}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Usuń program ${program.title}`}
                    onClick={() => handleRemoveProgram(program.id)}
                    className="size-8 shrink-0 text-[#7A6480] hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-[#E9DDF0] bg-white">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base text-[#2E1C2E]">
                <Users className="size-4 text-[#6C5CFF]" />
                Wybrani mentorzy ({savedMentors.length})
              </CardTitle>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onBrowseMentors}
                className="normal-case tracking-normal text-[#6C5CFF]"
              >
                Katalog
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {savedMentors.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#D8C7E2] bg-[#FAF6FA] p-4 text-center text-sm text-[#5D4A62]">
                Dodaj mentora do zakładek, aby szybko wracać do jego profilu i pytań startowych.
              </div>
            ) : (
              savedMentors.map((mentor) => (
                <div
                  key={mentor.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#E9DDF0] bg-[#FAF6FA] px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ background: mentor.avatarGradient }}
                    >
                      {mentor.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#2E1C2E]">{mentor.name}</p>
                      <p className="truncate text-xs text-[#5D4A62]">
                        {mentor.primaryCompetency} • {mentor.sessionFormat}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Usuń mentora ${mentor.name}`}
                    onClick={() => handleRemoveMentor(mentor.id)}
                    className="size-8 shrink-0 text-[#7A6480] hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* SMART goals + Pre-session checklist */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="border-[#E9DDF0] bg-white lg:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg text-[#2E1C2E]">
                  <Target className="size-5 text-[#6C5CFF]" />
                  Moje cele SMART
                </CardTitle>
                <CardDescription className="text-[#5D4A62]">
                  Konkretne, mierzalne kroki, które omawiasz na kolejnych sesjach.
                </CardDescription>
              </div>
              <span className="rounded-full bg-[#FFA6CC]/25 px-3 py-1 text-xs font-bold text-[#2E1C2E]">
                {completedGoalsCount}/{workspace.goals.length} ({goalsProgress}%)
              </span>
            </div>
            <Progress
              value={goalsProgress}
              className="mt-3 h-2.5 bg-[#F2EAF5]"
              indicatorClassName="bg-[#6C5CFF]"
            />
          </CardHeader>

          <CardContent className="space-y-4">
            <form
              onSubmit={handleAddGoal}
              className="space-y-3 rounded-xl border border-[#E9DDF0] bg-[#FAF6FA] p-4"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="smart-goal-title" className="text-xs font-semibold text-[#2E1C2E]">
                    Nowy cel SMART
                  </Label>
                  <Input
                    id="smart-goal-title"
                    fieldSize="sm"
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    placeholder="np. Przygotować prototyp strony projektu w Figma"
                    className="mt-1 bg-white"
                  />
                </div>
                <div>
                  <Label htmlFor="smart-goal-metric" className="text-xs font-semibold text-[#2E1C2E]">
                    Po czym poznam sukces?
                  </Label>
                  <Input
                    id="smart-goal-metric"
                    fieldSize="sm"
                    value={goalMetric}
                    onChange={(e) => setGoalMetric(e.target.value)}
                    placeholder="np. 5 osób przetestuje makietę"
                    className="mt-1 bg-white"
                  />
                </div>
                <div>
                  <Label htmlFor="smart-goal-due" className="text-xs font-semibold text-[#2E1C2E]">
                    Termin
                  </Label>
                  <Input
                    id="smart-goal-due"
                    fieldSize="sm"
                    value={goalDueDate}
                    onChange={(e) => setGoalDueDate(e.target.value)}
                    placeholder="np. Za 14 dni"
                    className="mt-1 bg-white"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {GOAL_CATEGORIES.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setGoalCategory(category)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                        goalCategory === category
                          ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                          : "border-[#D8C7E2] bg-white text-[#5D4A62] hover:border-[#6C5CFF]",
                      )}
                    >
                      {category}
                    </button>
                  ))}
                </div>
                <Button
                  type="submit"
                  size="sm"
                  disabled={!goalTitle.trim()}
                  className="gap-1.5 bg-[#2E1C2E] normal-case tracking-normal text-white hover:bg-[#3A2046]"
                >
                  <Plus className="size-3.5" />
                  Dodaj cel
                </Button>
              </div>
            </form>

            <div className="space-y-2.5">
              {workspace.goals.map((goal) => (
                <div
                  key={goal.id}
                  className={cn(
                    "flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors",
                    goal.completed
                      ? "border-emerald-200 bg-emerald-50/50"
                      : "border-[#E9DDF0] bg-white",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => handleToggleGoal(goal.id)}
                    className="flex min-w-0 flex-1 items-start gap-3 text-left"
                  >
                    {goal.completed ? (
                      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                    ) : (
                      <Circle className="mt-0.5 size-5 shrink-0 text-[#B8A6C2]" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "text-sm font-semibold",
                          goal.completed ? "text-[#4D6B59] line-through" : "text-[#2E1C2E]",
                        )}
                      >
                        {goal.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#5D4A62]">Miara: {goal.metric}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <span className="rounded bg-[#FAF6FA] px-2 py-0.5 text-[11px] font-medium text-[#3C22A9]">
                          {goal.category}
                        </span>
                        <span className="rounded bg-[#FAF6FA] px-2 py-0.5 text-[11px] text-[#5D4A62]">
                          {goal.dueDate}
                        </span>
                      </div>
                    </div>
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Usuń cel ${goal.title}`}
                    onClick={() => handleDeleteGoal(goal.id)}
                    className="size-8 shrink-0 text-[#7A6480] hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#E9DDF0] bg-white lg:col-span-5">
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg text-[#2E1C2E]">
                  <ClipboardCheck className="size-5 text-[#6C5CFF]" />
                  Przed sesją z mentorem
                </CardTitle>
                <CardDescription className="text-[#5D4A62]">
                  Checklista, dzięki której wyciągniesz 2× więcej z 45 minut rozmowy.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Przywróć domyślną checklistę"
                onClick={handleResetChecklist}
                className="size-8 text-[#5D4A62]"
              >
                <RotateCcw className="size-4" />
              </Button>
            </div>
            <p className="mt-2 text-xs font-medium text-[#3C22A9]">
              Gotowe: {checkedPrepCount} z {workspace.prepChecklist.length} punktów
            </p>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="space-y-2.5">
              {workspace.prepChecklist.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-2.5 rounded-lg border border-[#E9DDF0] bg-[#FAF6FA] px-3 py-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <Checkbox
                      id={item.id}
                      checked={item.checked}
                      onCheckedChange={() => handleToggleChecklist(item.id)}
                      className="mt-0.5 data-[state=checked]:border-[#6C5CFF] data-[state=checked]:bg-[#6C5CFF] data-[state=checked]:text-white"
                    />
                    <label
                      htmlFor={item.id}
                      className={cn(
                        "cursor-pointer text-sm leading-snug",
                        item.checked ? "text-[#7A6480] line-through" : "text-[#2E1C2E]",
                      )}
                    >
                      {item.label}
                    </label>
                  </div>
                  <button
                    type="button"
                    aria-label={`Usuń punkt ${item.label}`}
                    onClick={() => handleDeleteChecklistItem(item.id)}
                    className="shrink-0 p-1 text-[#9B88A3] transition-colors hover:text-rose-600"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddChecklistItem} className="flex gap-2">
              <Input
                fieldSize="sm"
                value={newChecklistItem}
                onChange={(e) => setNewChecklistItem(e.target.value)}
                placeholder="Dodaj własne pytanie lub zadanie..."
                className="bg-white"
              />
              <Button
                type="submit"
                size="sm"
                disabled={!newChecklistItem.trim()}
                className="shrink-0 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
              >
                Dodaj
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Session notes log */}
      <Card className="border-[#E9DDF0] bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-[#2E1C2E]">
            <FileText className="size-5 text-[#6C5CFF]" />
            Notatki z sesji i kolejne kroki
          </CardTitle>
          <CardDescription className="text-[#5D4A62]">
            Zapisuj najważniejsze wnioski zaraz po spotkaniu — trafią też do eksportowanego pliku
            Markdown.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddNote}
            className="space-y-3 rounded-xl border border-[#E9DDF0] bg-[#FAF6FA] p-4 lg:col-span-5"
          >
            <div>
              <Label htmlFor="note-topic" className="text-xs font-semibold text-[#2E1C2E]">
                Temat spotkania
              </Label>
              <Input
                id="note-topic"
                fieldSize="sm"
                value={noteTopic}
                onChange={(e) => setNoteTopic(e.target.value)}
                placeholder="np. Feedback do pitch decku v1"
                className="mt-1 bg-white"
              />
            </div>
            <div>
              <Label htmlFor="note-mentor" className="text-xs font-semibold text-[#2E1C2E]">
                Mentor / mentorka
              </Label>
              <select
                id="note-mentor"
                value={noteMentorName}
                onChange={(e) => setNoteMentorName(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-mds-border-strong bg-white px-3 text-sm text-[#2E1C2E] focus:border-[#6C5CFF] focus:outline-none focus:ring-1 focus:ring-[#6C5CFF]"
              >
                {mentors.map((mentor) => (
                  <option key={mentor.id} value={mentor.name}>
                    {mentor.name} ({mentor.primaryCompetency})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="note-summary" className="text-xs font-semibold text-[#2E1C2E]">
                Najważniejsze wnioski
              </Label>
              <Textarea
                id="note-summary"
                value={noteSummary}
                onChange={(e) => setNoteSummary(e.target.value)}
                placeholder="Co okazało się największym odkryciem? Jaką decyzję podjąłeś/aś?"
                className="mt-1 min-h-[84px] bg-white text-sm"
              />
            </div>
            <div>
              <Label htmlFor="note-next" className="text-xs font-semibold text-[#2E1C2E]">
                Kolejne kroki
              </Label>
              <Input
                id="note-next"
                fieldSize="sm"
                value={noteNextSteps}
                onChange={(e) => setNoteNextSteps(e.target.value)}
                placeholder="np. Poprawić slajd z problemem i wysłać do piątku"
                className="mt-1 bg-white"
              />
            </div>
            <Button
              type="submit"
              disabled={!noteTopic.trim() || !noteSummary.trim()}
              className="w-full gap-1.5 bg-[#2E1C2E] normal-case tracking-normal text-white hover:bg-[#3A2046]"
            >
              <Plus className="size-4" />
              Zapisz notatkę z sesji
            </Button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {workspace.sessionNotes.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D8C7E2] bg-[#FAF6FA] p-6 text-center text-sm text-[#5D4A62]">
                Nie masz jeszcze żadnych notatek z sesji. Dodaj pierwszą po lewej stronie!
              </div>
            ) : (
              workspace.sessionNotes.map((note) => (
                <div
                  key={note.id}
                  className="rounded-xl border border-[#E9DDF0] bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-bold text-[#2E1C2E]">{note.topic}</h4>
                        <span className="rounded-full bg-[#FAF6FA] px-2.5 py-0.5 text-[11px] font-medium text-[#5D4A62]">
                          {note.date}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-[#6C5CFF]">{note.mentorName}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Usuń notatkę ${note.topic}`}
                      onClick={() => handleDeleteNote(note.id)}
                      className="size-8 shrink-0 text-[#7A6480] hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#3E3044]">{note.summary}</p>
                  <div className="mt-3 rounded-lg bg-[#FAF6FA] px-3 py-2 text-xs text-[#2E1C2E]">
                    <span className="font-semibold text-[#3C22A9]">Kolejne kroki:</span>{" "}
                    {note.nextSteps}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
