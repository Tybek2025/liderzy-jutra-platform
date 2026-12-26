import { Link } from "@remix-run/react";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  MessageSquare,
  Search,
  Send,
  Sparkles,
  Star,
  Target,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { PageWrapper } from "~/components/PageWrapper";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Textarea } from "~/components/ui/textarea";
import { cn } from "~/lib/utils";
import { setPageTitle } from "~/utils/setPageTitle";

import { MentoringGoalsWorkspace } from "./components/MentoringGoalsWorkspace";
import { MentorMatcherModal } from "./components/MentorMatcherModal";
import {
  ALL_COMPETENCY_TAGS,
  AVAILABILITY_META,
  DEFAULT_WORKSPACE_STATE,
  loadMentoringWorkspace,
  MENTOR_PROFILES,
  MENTORING_PROGRAMS,
  saveMentoringWorkspace,
  type CompetencyTag,
  type MatcherResult,
  type MentoringProgram,
  type MentoringWorkspaceState,
  type MentorProfile,
} from "./mentoring.data";

import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.mentoring");

type ActiveTab = "programs" | "mentors" | "workspace";

export default function MentoringPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("programs");
  const [workspace, setWorkspace] = useState<MentoringWorkspaceState>(DEFAULT_WORKSPACE_STATE);
  const [hydrated, setHydrated] = useState(false);

  // Filters
  const [programTagFilter, setProgramTagFilter] = useState<CompetencyTag | "all">("all");
  const [mentorTagFilter, setMentorTagFilter] = useState<CompetencyTag | "all">("all");
  const [mentorSearch, setMentorSearch] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  // Modals
  const [matcherOpen, setMatcherOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<MentoringProgram | null>(null);
  const [applyingProgram, setApplyingProgram] = useState<MentoringProgram | null>(null);
  const [selectedMentor, setSelectedMentor] = useState<MentorProfile | null>(null);
  const [requestingMentor, setRequestingMentor] = useState<MentorProfile | null>(null);

  // Application form state
  const [appCohort, setAppCohort] = useState("Najbliższa runda");
  const [appWeeklyHours, setAppWeeklyHours] = useState("2–3 godziny / tydzień");
  const [appMotivation, setAppMotivation] = useState("");

  // Session request form state
  const [reqTopic, setReqTopic] = useState("");
  const [reqSlot, setReqSlot] = useState("Wtorek lub czwartek, 17:00–19:00");

  // Lightweight inline notification banner
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setWorkspace(loadMentoringWorkspace());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveMentoringWorkspace(workspace);
  }, [workspace, hydrated]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const showNotice = (message: string) => setNotice(message);

  const updateWorkspace = (
    updater: (prev: MentoringWorkspaceState) => MentoringWorkspaceState,
  ) => {
    setWorkspace((prev) => updater(prev));
  };

  const breadcrumbs = [
    { title: "Liderzy Jutra", href: "/dashboard" },
    { title: "Programy mentoringowe", href: "/mentoring" },
  ];

  const programTags = useMemo(() => {
    const used = new Set<CompetencyTag>();
    for (const p of MENTORING_PROGRAMS) {
      used.add(p.primaryTag);
      for (const tag of p.tags) used.add(tag);
    }
    return ALL_COMPETENCY_TAGS.filter((t) => used.has(t));
  }, []);

  const filteredPrograms = useMemo(() => {
    if (programTagFilter === "all") return MENTORING_PROGRAMS;
    return MENTORING_PROGRAMS.filter(
      (p) => p.primaryTag === programTagFilter || p.tags.includes(programTagFilter),
    );
  }, [programTagFilter]);

  const filteredMentors = useMemo(() => {
    const query = mentorSearch.trim().toLowerCase();
    return MENTOR_PROFILES.filter((mentor) => {
      if (onlyAvailable && mentor.availability === "waitlist") return false;
      if (
        mentorTagFilter !== "all" &&
        mentor.primaryCompetency !== mentorTagFilter &&
        !mentor.competencies.includes(mentorTagFilter)
      ) {
        return false;
      }
      if (!query) return true;
      const haystack = [
        mentor.name,
        mentor.role,
        mentor.organization,
        mentor.city,
        mentor.primaryCompetency,
        ...mentor.competencies,
        ...mentor.specialties,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [mentorTagFilter, mentorSearch, onlyAvailable]);

  const completedGoalsCount = workspace.goals.filter((g) => g.completed).length;
  const availableMentorsCount = MENTOR_PROFILES.filter((m) => m.availability !== "waitlist").length;

  const handleSaveMatcherResult = (result: MatcherResult) => {
    updateWorkspace((prev) => {
      const nextPrograms = prev.enrolledProgramIds.includes(result.program.id)
        ? prev.enrolledProgramIds
        : [result.program.id, ...prev.enrolledProgramIds];

      const nextMentors = Array.from(
        new Set([...result.mentors.map((m) => m.id), ...prev.bookmarkedMentorIds]),
      );

      return {
        ...prev,
        enrolledProgramIds: nextPrograms,
        bookmarkedMentorIds: nextMentors,
        lastMatcherResult: {
          programId: result.program.id,
          mentorIds: result.mentors.map((m) => m.id),
          matchPercentage: result.matchPercentage,
          savedAt: new Date().toLocaleDateString("pl-PL"),
        },
      };
    });
    showNotice(`Zapisano rekomendację: „${result.program.title}” oraz 2 mentorów w Twoim planie!`);
  };

  const handleToggleProgramEnroll = (program: MentoringProgram) => {
    const isEnrolled = workspace.enrolledProgramIds.includes(program.id);
    if (isEnrolled) {
      updateWorkspace((prev) => ({
        ...prev,
        enrolledProgramIds: prev.enrolledProgramIds.filter((id) => id !== program.id),
      }));
      showNotice(`Usunięto „${program.title}” z Twojego planu.`);
      return;
    }
    setApplyingProgram(program);
    setAppCohort(program.cohortStart);
    setAppMotivation("");
  };

  const handleSubmitApplication = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!applyingProgram) return;

    updateWorkspace((prev) => ({
      ...prev,
      enrolledProgramIds: prev.enrolledProgramIds.includes(applyingProgram.id)
        ? prev.enrolledProgramIds
        : [applyingProgram.id, ...prev.enrolledProgramIds],
      applications: [
        {
          programId: applyingProgram.id,
          submittedAt: new Date().toLocaleDateString("pl-PL"),
          cohort: appCohort,
          weeklyHours: appWeeklyHours,
          motivation:
            appMotivation.trim() || "Chcę rozwijać swoje kompetencje liderskie w praktyce.",
        },
        ...prev.applications.filter((a) => a.programId !== applyingProgram.id),
      ],
    }));

    const title = applyingProgram.title;
    setApplyingProgram(null);
    showNotice(`Zgłoszenie do „${title}” zostało zapisane w Twoim planie mentoringowym!`);
  };

  const handleToggleBookmarkMentor = (mentor: MentorProfile) => {
    const exists = workspace.bookmarkedMentorIds.includes(mentor.id);
    updateWorkspace((prev) => ({
      ...prev,
      bookmarkedMentorIds: exists
        ? prev.bookmarkedMentorIds.filter((id) => id !== mentor.id)
        : [mentor.id, ...prev.bookmarkedMentorIds],
    }));
    showNotice(
      exists
        ? `Usunięto ${mentor.name} z zapisanych mentorów.`
        : `Dodano ${mentor.name} do Twojego planu mentoringowego.`,
    );
  };

  const handleSubmitSessionRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!requestingMentor || !reqTopic.trim()) return;

    updateWorkspace((prev) => ({
      ...prev,
      bookmarkedMentorIds: prev.bookmarkedMentorIds.includes(requestingMentor.id)
        ? prev.bookmarkedMentorIds
        : [requestingMentor.id, ...prev.bookmarkedMentorIds],
      sessionRequests: [
        {
          id: `req-${Date.now()}`,
          mentorId: requestingMentor.id,
          mentorName: requestingMentor.name,
          topic: reqTopic.trim(),
          preferredSlot: reqSlot,
          createdAt: new Date().toLocaleDateString("pl-PL"),
        },
        ...prev.sessionRequests,
      ],
    }));

    const name = requestingMentor.name;
    setRequestingMentor(null);
    setReqTopic("");
    showNotice(`Zapisano prośbę o sesję z ${name} oraz dodano mentora do zakładek.`);
  };

  const matchedProgramName = workspace.lastMatcherResult
    ? MENTORING_PROGRAMS.find((p) => p.id === workspace.lastMatcherResult?.programId)?.title
    : null;

  return (
    <PageWrapper
      breadcrumbs={breadcrumbs}
      className="min-h-screen bg-[#FAF6FA]"
      wrapperClassName="bg-[#FAF6FA]"
    >
      <div className="mx-auto max-w-7xl space-y-6 pb-10">
        {/* Toast-like inline feedback banner */}
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-3 rounded-xl border border-[#6C5CFF]/30 bg-[#2E1C2E] px-4 py-3 text-sm text-white shadow-md"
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

        {/* Hero banner in Gradient nocny */}
        <section
          className="relative overflow-hidden rounded-2xl p-6 text-white shadow-lg sm:p-8 lg:p-10"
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
                Hub Mentoringowy • Liderzy Jutra (16–22 lata)
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
                Programy Mentoringowe{" "}
                <span className="text-[#FFA6CC]">Liderów Jutra</span>
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                Ucz się od praktyków, którzy przeszli tę drogę przed Tobą. Wybierz ścieżkę od 4 do
                8 tygodni, dopasuj mentora w 60 sekund i prowadź swój dziennik celów SMART w jednym
                miejscu.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Button
                  type="button"
                  size="lg"
                  onClick={() => setMatcherOpen(true)}
                  className="gap-2 bg-[#6C5CFF] normal-case tracking-normal text-white shadow-md hover:bg-[#5A49F5]"
                >
                  <Sparkles className="size-4" />
                  Dobierz program i mentora (60 s)
                </Button>
                <Button
                  type="button"
                  size="lg"
                  variant="outline-inverse"
                  onClick={() => setActiveTab("workspace")}
                  className="gap-2 border-white/40 bg-white/10 normal-case tracking-normal text-white hover:bg-white/20"
                >
                  <Target className="size-4" />
                  Mój plan mentoringowy
                </Button>
              </div>

              {matchedProgramName && (
                <p className="text-xs text-[#FFA6CC]">
                  Ostatnie dopasowanie: <strong>{matchedProgramName}</strong> (
                  {workspace.lastMatcherResult?.matchPercentage}% zgodności)
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 lg:col-span-4">
              <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-xs font-medium text-white/75">Aktywne programy</p>
                <p className="mt-1 text-2xl font-bold text-white">{MENTORING_PROGRAMS.length}</p>
                <p className="mt-0.5 text-[11px] text-[#FFA6CC]">4–8 tygodni</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-xs font-medium text-white/75">Dostępni mentorzy</p>
                <p className="mt-1 text-2xl font-bold text-white">{availableMentorsCount}</p>
                <p className="mt-0.5 text-[11px] text-[#FFA6CC]">z {MENTOR_PROFILES.length} profili</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-xs font-medium text-white/75">Zapisane ścieżki</p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {workspace.enrolledProgramIds.length}
                </p>
                <p className="mt-0.5 text-[11px] text-white/70">w Twoim planie</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-xs font-medium text-white/75">Ukończone cele</p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {completedGoalsCount}/{workspace.goals.length}
                </p>
                <p className="mt-0.5 text-[11px] text-white/70">dziennik SMART</p>
              </div>
            </div>
          </div>
        </section>

        {/* Main tabbed workspace */}
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as ActiveTab)}
          className="space-y-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl border border-[#E9DDF0] bg-white p-1.5 sm:w-auto">
              <TabsTrigger
                value="programs"
                className="gap-2 rounded-lg px-4 py-2 text-sm text-[#5D4A62] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
              >
                <Compass className="size-4" />
                Programy mentoringowe
              </TabsTrigger>
              <TabsTrigger
                value="mentors"
                className="gap-2 rounded-lg px-4 py-2 text-sm text-[#5D4A62] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
              >
                <Users className="size-4" />
                Katalog mentorów
              </TabsTrigger>
              <TabsTrigger
                value="workspace"
                className="gap-2 rounded-lg px-4 py-2 text-sm text-[#5D4A62] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
              >
                <Target className="size-4" />
                Mój plan mentoringowy
                {workspace.enrolledProgramIds.length > 0 && (
                  <span className="ml-0.5 rounded-full bg-[#FFA6CC] px-1.5 py-0.5 text-[11px] font-bold text-[#2E1C2E]">
                    {workspace.enrolledProgramIds.length}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
          </div>

          {/* TAB 1: Programy mentoringowe */}
          <TabsContent value="programs" className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setProgramTagFilter("all")}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  programTagFilter === "all"
                    ? "border-[#2E1C2E] bg-[#2E1C2E] text-white"
                    : "border-[#E9DDF0] bg-white text-[#5D4A62] hover:border-[#6C5CFF]",
                )}
              >
                Wszystkie ({MENTORING_PROGRAMS.length})
              </button>
              {programTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setProgramTagFilter(tag)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    programTagFilter === tag
                      ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                      : "border-[#E9DDF0] bg-white text-[#5D4A62] hover:border-[#6C5CFF]",
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              {filteredPrograms.map((program) => {
                const isEnrolled = workspace.enrolledProgramIds.includes(program.id);
                const programMentors = MENTOR_PROFILES.filter((m) =>
                  program.mentorIds.includes(m.id),
                );
                const application = workspace.applications.find((a) => a.programId === program.id);

                return (
                  <Card
                    key={program.id}
                    className="flex flex-col overflow-hidden border-[#E9DDF0] bg-white transition-shadow hover:shadow-md"
                  >
                    <div
                      className="h-1.5 w-full"
                      style={{ backgroundColor: program.accentColor }}
                    />
                    <CardHeader className="pb-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {program.tags.map((tag) => (
                            <Badge
                              key={tag}
                              className="border-0 bg-[#6C5CFF]/10 text-xs font-semibold text-[#3C22A9]"
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        {isEnrolled ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="size-3.5" />
                            {application ? "Zgłoszono" : "W Twoim planie"}
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-[#7A6480]">
                            Zostało {program.spotsLeft} miejsc
                          </span>
                        )}
                      </div>

                      <CardTitle className="mt-2 text-xl font-bold text-[#2E1C2E]">
                        {program.title}
                      </CardTitle>
                      <CardDescription className="text-sm text-[#5D4A62]">
                        {program.shortTagline}
                      </CardDescription>

                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-2 text-xs text-[#5D4A62]">
                        <span className="inline-flex items-center gap-1 font-medium text-[#2E1C2E]">
                          <Clock className="size-3.5 text-[#6C5CFF]" />
                          {program.durationLabel}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="size-3.5 text-[#6C5CFF]" />
                          {program.cadence}
                        </span>
                      </div>
                    </CardHeader>

                    <CardContent className="flex-1 space-y-4">
                      {/* Compact milestones timeline */}
                      <div className="rounded-xl bg-[#FAF6FA] p-3.5">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#5D4A62]">
                          Kamienie milowe programu
                        </p>
                        <ul className="space-y-1.5">
                          {program.milestones.map((milestone) => (
                            <li
                              key={milestone.week}
                              className="flex items-start gap-2 text-xs text-[#2E1C2E]"
                            >
                              <span className="mt-0.5 shrink-0 rounded bg-[#6C5CFF]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#3C22A9]">
                                {milestone.week}
                              </span>
                              <span>
                                <strong>{milestone.title}</strong> —{" "}
                                <span className="text-[#5D4A62]">{milestone.outcome}</span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Linked courses */}
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-[#5D4A62]">
                          Powiązane kursy na platformie:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {program.linkedCourses.map((course) => (
                            <Link
                              key={course.title}
                              to={course.href}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9DDF0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2E1C2E] transition-colors hover:border-[#6C5CFF] hover:text-[#6C5CFF]"
                            >
                              <BookOpen className="size-3.5 text-[#6C5CFF]" />
                              {course.title}
                            </Link>
                          ))}
                        </div>
                      </div>

                      {/* Assigned mentors preview */}
                      <div className="flex items-center gap-2.5 pt-1">
                        <div className="flex -space-x-2">
                          {programMentors.map((mentor) => (
                            <div
                              key={mentor.id}
                              aria-label={mentor.name}
                              className="flex size-8 items-center justify-center rounded-full border-2 border-white text-[11px] font-bold text-white"
                              style={{ background: mentor.avatarGradient }}
                            >
                              {mentor.initials}
                            </div>
                          ))}
                        </div>
                        <span className="text-xs text-[#5D4A62]">
                          Mentorzy:{" "}
                          <strong className="text-[#2E1C2E]">
                            {programMentors.map((m) => m.name).join(", ")}
                          </strong>
                        </span>
                      </div>
                    </CardContent>

                    <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0E7F4] pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedProgram(program)}
                        className="border-[#D8C7E2] normal-case tracking-normal text-[#2E1C2E]"
                      >
                        Zobacz sylabus
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleToggleProgramEnroll(program)}
                        className={cn(
                          "gap-1.5 normal-case tracking-normal text-white",
                          isEnrolled
                            ? "bg-emerald-600 hover:bg-emerald-700"
                            : "bg-[#6C5CFF] hover:bg-[#5A49F5]",
                        )}
                      >
                        {isEnrolled ? (
                          <>
                            <CheckCircle2 className="size-4" />
                            W Twoim planie
                          </>
                        ) : (
                          <>
                            Dołącz / Zgłoś się
                            <ArrowRight className="size-4" />
                          </>
                        )}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* TAB 2: Katalog mentorów */}
          <TabsContent value="mentors" className="space-y-5">
            <Card className="border-[#E9DDF0] bg-white">
              <CardContent className="space-y-4 p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7A6480]" />
                    <Input
                      fieldSize="sm"
                      value={mentorSearch}
                      onChange={(e) => setMentorSearch(e.target.value)}
                      placeholder="Szukaj po nazwisku, specjalizacji, mieście lub organizacji..."
                      className="bg-[#FAF6FA] pl-9"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setOnlyAvailable((prev) => !prev)}
                    className={cn(
                      "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border px-3.5 text-xs font-semibold transition-colors",
                      onlyAvailable
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : "border-[#E9DDF0] bg-white text-[#5D4A62] hover:border-[#6C5CFF]",
                    )}
                  >
                    <span
                      className={cn(
                        "size-2 rounded-full",
                        onlyAvailable ? "bg-emerald-500" : "bg-[#CBBCD2]",
                      )}
                    />
                    Tylko dostępni
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setMentorTagFilter("all")}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                      mentorTagFilter === "all"
                        ? "border-[#2E1C2E] bg-[#2E1C2E] text-white"
                        : "border-[#E9DDF0] bg-white text-[#5D4A62] hover:border-[#6C5CFF]",
                    )}
                  >
                    Wszystkie obszary
                  </button>
                  {ALL_COMPETENCY_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setMentorTagFilter(tag)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                        mentorTagFilter === tag
                          ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                          : "border-[#E9DDF0] bg-white text-[#5D4A62] hover:border-[#6C5CFF]",
                      )}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {filteredMentors.length === 0 ? (
              <Card className="border-[#E9DDF0] bg-white">
                <CardContent className="p-8 text-center">
                  <p className="text-sm font-medium text-[#2E1C2E]">
                    Nie znaleźliśmy mentorów spełniających te kryteria.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setMentorSearch("");
                      setMentorTagFilter("all");
                      setOnlyAvailable(false);
                    }}
                    className="mt-3 normal-case tracking-normal"
                  >
                    Wyczyść filtry
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filteredMentors.map((mentor) => {
                  const availability = AVAILABILITY_META[mentor.availability];
                  const isSaved = workspace.bookmarkedMentorIds.includes(mentor.id);
                  const hasRequest = workspace.sessionRequests.some(
                    (req) => req.mentorId === mentor.id,
                  );

                  return (
                    <Card
                      key={mentor.id}
                      className="flex flex-col border-[#E9DDF0] bg-white transition-shadow hover:shadow-md"
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div
                              className="flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-sm"
                              style={{ background: mentor.avatarGradient }}
                            >
                              {mentor.initials}
                            </div>
                            <div className="min-w-0">
                              <CardTitle className="truncate text-base font-bold text-[#2E1C2E]">
                                {mentor.name}
                              </CardTitle>
                              <p className="truncate text-xs text-[#5D4A62]">{mentor.role}</p>
                              <p className="truncate text-xs font-medium text-[#6C5CFF]">
                                {mentor.organization}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            aria-label={
                              isSaved
                                ? `Usuń ${mentor.name} z zapisanych`
                                : `Zapisz ${mentor.name} w planie`
                            }
                            onClick={() => handleToggleBookmarkMentor(mentor)}
                            className={cn(
                              "rounded-lg p-1.5 transition-colors",
                              isSaved
                                ? "bg-[#6C5CFF]/10 text-[#6C5CFF]"
                                : "text-[#9B88A3] hover:bg-[#FAF6FA] hover:text-[#2E1C2E]",
                            )}
                          >
                            {isSaved ? (
                              <BookmarkCheck className="size-4" />
                            ) : (
                              <Bookmark className="size-4" />
                            )}
                          </button>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium",
                              availability.badgeClass,
                            )}
                          >
                            <span
                              className={cn("size-1.5 rounded-full", availability.dotClass)}
                            />
                            {availability.label}
                          </span>
                          <span className="inline-flex items-center gap-1 font-medium text-[#2E1C2E]">
                            <Star className="size-3.5 fill-amber-400 text-amber-400" />
                            {mentor.rating.toFixed(1)} ({mentor.completedSessions} sesji)
                          </span>
                        </div>
                      </CardHeader>

                      <CardContent className="flex-1 space-y-3">
                        <p className="line-clamp-3 text-sm leading-relaxed text-[#4F3D55]">
                          {mentor.bio}
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                          {mentor.specialties.slice(0, 3).map((spec) => (
                            <span
                              key={spec}
                              className="rounded-md bg-[#FAF6FA] px-2 py-1 text-[11px] font-medium text-[#2E1C2E]"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5D4A62]">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3.5 text-[#6C5CFF]" />
                            {mentor.city}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MessageSquare className="size-3.5 text-[#6C5CFF]" />
                            {mentor.sessionFormat}
                          </span>
                        </div>
                      </CardContent>

                      <CardFooter className="flex items-center justify-between gap-2 border-t border-[#F0E7F4] pt-4">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedMentor(mentor)}
                          className="border-[#D8C7E2] normal-case tracking-normal text-[#2E1C2E]"
                        >
                          Profil
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => setRequestingMentor(mentor)}
                          className={cn(
                            "gap-1.5 normal-case tracking-normal text-white",
                            hasRequest
                              ? "bg-emerald-600 hover:bg-emerald-700"
                              : "bg-[#6C5CFF] hover:bg-[#5A49F5]",
                          )}
                        >
                          {hasRequest ? (
                            <>
                              <CheckCircle2 className="size-3.5" />
                              Wysłano prośbę
                            </>
                          ) : (
                            <>
                              <Send className="size-3.5" />
                              Poproś o sesję
                            </>
                          )}
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* TAB 3: Mój plan mentoringowy */}
          <TabsContent value="workspace">
            <MentoringGoalsWorkspace
              workspace={workspace}
              programs={MENTORING_PROGRAMS}
              mentors={MENTOR_PROFILES}
              onUpdateWorkspace={updateWorkspace}
              onBrowsePrograms={() => setActiveTab("programs")}
              onBrowseMentors={() => setActiveTab("mentors")}
              onOpenMatcher={() => setMatcherOpen(true)}
              onNotify={showNotice}
            />
          </TabsContent>
        </Tabs>

        {/* Mentor Matcher Modal */}
        <MentorMatcherModal
          open={matcherOpen}
          onOpenChange={setMatcherOpen}
          onSaveRecommendation={handleSaveMatcherResult}
        />

        {/* Program syllabus details modal */}
        <Dialog
          open={Boolean(selectedProgram)}
          onOpenChange={(open) => {
            if (!open) setSelectedProgram(null);
          }}
        >
          <DialogContent className="max-h-[88vh] overflow-y-auto border-[#E9DDF0] bg-white sm:max-w-xl">
            {selectedProgram && (
              <>
                <DialogHeader>
                  <div className="mb-1 flex flex-wrap gap-1.5">
                    {selectedProgram.tags.map((tag) => (
                      <Badge
                        key={tag}
                        className="border-0 bg-[#6C5CFF]/10 text-xs font-semibold text-[#3C22A9]"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <DialogTitle className="text-xl font-bold text-[#2E1C2E]">
                    {selectedProgram.title}
                  </DialogTitle>
                  <DialogDescription className="text-sm text-[#5D4A62]">
                    {selectedProgram.durationLabel} • {selectedProgram.cadence} •{" "}
                    {selectedProgram.ageRange}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-[#3E3044]">
                    {selectedProgram.description}
                  </p>

                  <div>
                    <h4 className="mb-2 text-sm font-semibold text-[#2E1C2E]">Dla kogo?</h4>
                    <ul className="space-y-1.5">
                      {selectedProgram.idealFor.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-[#5D4A62]">
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#6C5CFF]" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-[#FAF6FA] p-4">
                    <h4 className="mb-2.5 text-sm font-semibold text-[#2E1C2E]">
                      Szczegółowy sylabus
                    </h4>
                    <div className="space-y-3">
                      {selectedProgram.milestones.map((m) => (
                        <div key={m.week} className="border-l-2 border-[#6C5CFF] pl-3">
                          <p className="text-xs font-bold text-[#6C5CFF]">{m.week}</p>
                          <p className="text-sm font-semibold text-[#2E1C2E]">{m.title}</p>
                          <p className="text-xs text-[#5D4A62]">Rezultat: {m.outcome}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSelectedProgram(null)}
                      className="normal-case tracking-normal"
                    >
                      Zamknij
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        const target = selectedProgram;
                        setSelectedProgram(null);
                        handleToggleProgramEnroll(target);
                      }}
                      className="bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
                    >
                      {workspace.enrolledProgramIds.includes(selectedProgram.id)
                        ? "Wypisz z planu"
                        : "Dołącz / Zgłoś się"}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Program application modal */}
        <Dialog
          open={Boolean(applyingProgram)}
          onOpenChange={(open) => {
            if (!open) setApplyingProgram(null);
          }}
        >
          <DialogContent className="border-[#E9DDF0] bg-white sm:max-w-lg">
            {applyingProgram && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold text-[#2E1C2E]">
                    Zgłoś się do programu
                  </DialogTitle>
                  <DialogDescription className="text-sm text-[#5D4A62]">
                    {applyingProgram.title} • {applyingProgram.durationLabel}
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmitApplication} className="space-y-4">
                  <div>
                    <Label htmlFor="app-cohort" className="text-xs font-semibold text-[#2E1C2E]">
                      Preferowany termin startu
                    </Label>
                    <Input
                      id="app-cohort"
                      fieldSize="sm"
                      value={appCohort}
                      onChange={(e) => setAppCohort(e.target.value)}
                      className="mt-1 bg-[#FAF6FA]"
                    />
                  </div>
                  <div>
                    <Label htmlFor="app-hours" className="text-xs font-semibold text-[#2E1C2E]">
                      Ile czasu tygodniowo chcesz poświęcić?
                    </Label>
                    <select
                      id="app-hours"
                      value={appWeeklyHours}
                      onChange={(e) => setAppWeeklyHours(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-mds-border-strong bg-[#FAF6FA] px-3 text-sm text-[#2E1C2E] focus:border-[#6C5CFF] focus:outline-none focus:ring-1 focus:ring-[#6C5CFF]"
                    >
                      <option>1–2 godziny / tydzień</option>
                      <option>2–3 godziny / tydzień</option>
                      <option>4+ godziny / tydzień (tryb intensywny)</option>
                    </select>
                  </div>
                  <div>
                    <Label
                      htmlFor="app-motivation"
                      className="text-xs font-semibold text-[#2E1C2E]"
                    >
                      Z jakim celem lub projektem wchodzisz do programu?
                    </Label>
                    <Textarea
                      id="app-motivation"
                      value={appMotivation}
                      onChange={(e) => setAppMotivation(e.target.value)}
                      placeholder="Opisz krótko, nad czym pracujesz i jakiego wsparcia szukasz..."
                      className="mt-1 bg-[#FAF6FA] text-sm"
                    />
                  </div>
                  <p className="rounded-lg bg-[#FFA6CC]/15 px-3 py-2 text-xs text-[#2E1C2E]">
                    Zgłoszenie zapisze się natychmiast w Twoim planie mentoringowym (wersja beta —
                    przechowywane lokalnie w przeglądarce).
                  </p>
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setApplyingProgram(null)}
                      className="normal-case tracking-normal"
                    >
                      Anuluj
                    </Button>
                    <Button
                      type="submit"
                      className="gap-1.5 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
                    >
                      <CheckCircle2 className="size-4" />
                      Potwierdź zgłoszenie
                    </Button>
                  </div>
                </form>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Mentor profile detail modal */}
        <Dialog
          open={Boolean(selectedMentor)}
          onOpenChange={(open) => {
            if (!open) setSelectedMentor(null);
          }}
        >
          <DialogContent className="max-h-[88vh] overflow-y-auto border-[#E9DDF0] bg-white sm:max-w-xl">
            {selectedMentor && (
              <>
                <DialogHeader>
                  <div className="flex items-center gap-4">
                    <div
                      className="flex size-14 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white shadow"
                      style={{ background: selectedMentor.avatarGradient }}
                    >
                      {selectedMentor.initials}
                    </div>
                    <div className="text-left">
                      <DialogTitle className="text-xl font-bold text-[#2E1C2E]">
                        {selectedMentor.name}
                      </DialogTitle>
                      <DialogDescription className="text-sm text-[#5D4A62]">
                        {selectedMentor.role} • {selectedMentor.organization}
                      </DialogDescription>
                    </div>
                  </div>
                </DialogHeader>

                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-medium",
                        AVAILABILITY_META[selectedMentor.availability].badgeClass,
                      )}
                    >
                      {selectedMentor.availabilityNote}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF6FA] px-2.5 py-1 font-medium text-[#2E1C2E]">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      {selectedMentor.rating.toFixed(1)} • {selectedMentor.completedSessions} sesji
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#3E3044]">{selectedMentor.bio}</p>

                  <div className="rounded-xl border border-[#FFA6CC]/50 bg-[#FFA6CC]/10 p-3.5 text-sm text-[#2E1C2E]">
                    <strong>Wyróżnik:</strong> {selectedMentor.experienceHighlight}
                  </div>

                  <div>
                    <h4 className="mb-2 text-sm font-semibold text-[#2E1C2E]">
                      Pytania, które warto przemyśleć przed pierwszą rozmową
                    </h4>
                    <ul className="space-y-1.5">
                      {selectedMentor.starterQuestions.map((q) => (
                        <li key={q} className="flex items-start gap-2 text-sm text-[#5D4A62]">
                          <Sparkles className="mt-0.5 size-4 shrink-0 text-[#6C5CFF]" />
                          {q}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="mb-1.5 text-sm font-semibold text-[#2E1C2E]">
                      Polecane kursy na platformie
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedMentor.recommendedCourses.map((course) => (
                        <Badge
                          key={course}
                          className="border border-[#E9DDF0] bg-[#FAF6FA] text-xs text-[#2E1C2E]"
                        >
                          {course}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleToggleBookmarkMentor(selectedMentor)}
                      className="gap-1.5 normal-case tracking-normal"
                    >
                      <Bookmark className="size-4" />
                      {workspace.bookmarkedMentorIds.includes(selectedMentor.id)
                        ? "Usuń z zakładek"
                        : "Zapisz w planie"}
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        const target = selectedMentor;
                        setSelectedMentor(null);
                        setRequestingMentor(target);
                      }}
                      className="gap-1.5 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
                    >
                      <Send className="size-4" />
                      Poproś o sesję
                    </Button>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Session request brief modal */}
        <Dialog
          open={Boolean(requestingMentor)}
          onOpenChange={(open) => {
            if (!open) setRequestingMentor(null);
          }}
        >
          <DialogContent className="border-[#E9DDF0] bg-white sm:max-w-lg">
            {requestingMentor && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold text-[#2E1C2E]">
                    Poproś o sesję: {requestingMentor.name}
                  </DialogTitle>
                  <DialogDescription className="text-sm text-[#5D4A62]">
                    {requestingMentor.sessionFormat} • {requestingMentor.sessionLength} •{" "}
                    {requestingMentor.availabilityNote}
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmitSessionRequest} className="space-y-4">
                  <div>
                    <Label htmlFor="req-topic" className="text-xs font-semibold text-[#2E1C2E]">
                      O czym chcesz porozmawiać?
                    </Label>
                    <Textarea
                      id="req-topic"
                      value={reqTopic}
                      onChange={(e) => setReqTopic(e.target.value)}
                      placeholder="np. Chciałbym/chciałabym skonsultować nasz plan MVP i zdobywanie pierwszych testerów..."
                      className="mt-1 bg-[#FAF6FA] text-sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="req-slot" className="text-xs font-semibold text-[#2E1C2E]">
                      Preferowany termin
                    </Label>
                    <Input
                      id="req-slot"
                      fieldSize="sm"
                      value={reqSlot}
                      onChange={(e) => setReqSlot(e.target.value)}
                      className="mt-1 bg-[#FAF6FA]"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setRequestingMentor(null)}
                      className="normal-case tracking-normal"
                    >
                      Anuluj
                    </Button>
                    <Button
                      type="submit"
                      disabled={!reqTopic.trim()}
                      className="gap-1.5 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
                    >
                      <Send className="size-4" />
                      Zapisz prośbę o sesję
                    </Button>
                  </div>
                </form>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </PageWrapper>
  );
}

export { MentoringPage };
