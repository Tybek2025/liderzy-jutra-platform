import { Link, useSearchParams } from "@remix-run/react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  CircleHelp,
  Copy,
  Download,
  ExternalLink,
  Layers,
  MessageSquare,
  MousePointer2,
  NotebookPen,
  Pencil,
  Play,
  Plus,
  RotateCw,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { PageWrapper } from "~/components/PageWrapper";
import { Button } from "~/components/ui/button";
import { useToast } from "~/components/ui/use-toast";
import { cn } from "~/lib/utils";
import { setPageTitle } from "~/utils/setPageTitle";

import { FlashcardTrainer } from "./FlashcardTrainer";
import {
  createFlashcard,
  deleteFlashcard,
  fetchMyFlashcards,
  fetchMyNotes,
  fetchMyQuestions,
  formatPolishDate,
  getLessonLabel,
  getMasteryMeta,
  getQuestionStatusMeta,
  saveCourseNote,
  updateFlashcard,
} from "./notesHub.api";

import type { HubFlashcard, HubNote, HubQuestion } from "./notesHub.api";
import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.notesHub");

type HubTab = "fiszki" | "notatki" | "pytania";

type CourseOption = {
  key: string;
  label: string;
  courseId: string | null;
};

const VALID_TABS: readonly HubTab[] = ["fiszki", "notatki", "pytania"];

function parseTabParam(raw: string | null): HubTab | null {
  if (raw === "fiszki" || raw === "notatki" || raw === "pytania") {
    return raw;
  }
  return null;
}

function formatNotesCountLabel(count: number): string {
  if (count === 1) return "1 notatka";
  const lastTwo = count % 100;
  const lastOne = count % 10;
  if (lastTwo >= 12 && lastTwo <= 14) return `${count} notatek`;
  if (lastOne >= 2 && lastOne <= 4) return `${count} notatki`;
  return `${count} notatek`;
}

type HowToMakeFlashcardsGuideProps = {
  flipCardAriaLabel: string;
};

function HowToMakeFlashcardsGuide({ flipCardAriaLabel }: HowToMakeFlashcardsGuideProps) {
  const [miniFlipped, setMiniFlipped] = useState(false);

  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 dark:border-[#2A2A38] dark:bg-[#16161D] sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#F7F8FA] text-[#111827] ring-1 ring-[#E5E7EB] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:ring-[#2A2A38]">
            <Layers className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F5F5F8]">
              Jak tworzyć fiszki z lekcji?
            </h3>
            <p className="text-xs text-[#6B7280] dark:text-[#9595A8]">
              3 proste kroki podczas czytania dowolnego kursu
            </p>
          </div>
        </div>
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-medium text-[#111827] transition hover:border-[#6C5CFF]/50 hover:bg-[#F7F8FA] dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:hover:bg-[#232332]"
        >
          Otwórz kurs
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {/* Step 1 */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4 dark:border-[#2A2A38] dark:bg-[#1E1E28]">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#111827] text-[10px] font-semibold text-white dark:bg-[#F5F5F8] dark:text-[#0E0E12]">
              1
            </span>
            <p className="text-xs font-semibold text-[#111827] dark:text-[#F5F5F8]">
              Zaznacz tekst w kursie
            </p>
          </div>
          <div className="relative rounded-lg border border-[#E5E7EB] bg-white p-3 text-xs leading-relaxed text-[#6B7280] dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#9595A8]">
            <span className="relative inline rounded bg-[#6C5CFF]/15 px-1 font-medium text-[#111827] ring-1 ring-[#6C5CFF]/30 dark:bg-[#6C5CFF]/25 dark:text-[#F5F5F8]">
              Zasada MVP
              <MousePointer2
                className="pointer-events-none absolute -bottom-2.5 -right-2.5 size-4 fill-[#111827] text-white drop-shadow"
                aria-hidden="true"
              />
            </span>{" "}
            pomaga szybko przetestować pomysł.
          </div>
        </div>

        {/* Step 2 */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4 dark:border-[#2A2A38] dark:bg-[#1E1E28]">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#6C5CFF] text-[10px] font-semibold text-white">
              2
            </span>
            <p className="text-xs font-semibold text-[#111827] dark:text-[#F5F5F8]">
              Wybierz akcję w dymku
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-[#111827] p-1.5 text-white shadow-sm dark:bg-[#0E0E12] dark:ring-1 dark:ring-[#2A2A38]">
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#6C5CFF] px-2.5 py-1 text-[11px] font-medium">
              <Layers className="size-3" aria-hidden="true" />
              Zapisz jako fiszkę
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/90">
              <NotebookPen className="size-3" aria-hidden="true" />
              Dodaj notatkę
            </span>
          </div>
        </div>

        {/* Step 3 */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4 dark:border-[#2A2A38] dark:bg-[#1E1E28]">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#111827] text-[10px] font-semibold text-white dark:bg-[#F5F5F8] dark:text-[#0E0E12]">
              3
            </span>
            <p className="text-xs font-semibold text-[#111827] dark:text-[#F5F5F8]">
              Obracaj i ćwicz w 3D
            </p>
          </div>
          <div style={{ perspective: "900px" }}>
            <button
              type="button"
              onClick={() => setMiniFlipped((prev) => !prev)}
              aria-label={flipCardAriaLabel}
              aria-pressed={miniFlipped}
              className="group block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6C5CFF]"
            >
              <div
                className="relative h-[74px] w-full rounded-lg transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transformStyle: "preserve-3d",
                  transform: miniFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
              >
                <div
                  aria-hidden={miniFlipped}
                  className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 dark:border-[#3E3E52] dark:bg-[#16161D]"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(0deg)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#F3F4F6] px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-[#6B7280] dark:bg-[#1E1E28] dark:text-[#9595A8]">
                      Przód
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#6C5CFF]">
                      <RotateCw
                        className="size-3 transition-transform duration-300 group-hover:rotate-45"
                        aria-hidden="true"
                      />
                      Obróć
                    </span>
                  </div>
                  <p className="truncate text-xs font-semibold text-[#111827] dark:text-[#F5F5F8]">
                    Co to jest MVP?
                  </p>
                </div>

                <div
                  aria-hidden={!miniFlipped}
                  className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-lg border border-[#2A2A38] bg-[#111827] px-3 py-2 text-white dark:border-[#3E3E52] dark:bg-[#232334]"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-white/80">
                      Tył
                    </span>
                    <RotateCw className="size-3 text-white/70" aria-hidden="true" />
                  </div>
                  <p className="line-clamp-2 text-[11px] font-medium leading-snug text-white/95">
                    Twoja własna definicja zapisana w notatkach
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NotesHubPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [notes, setNotes] = useState<HubNote[]>([]);
  const [flashcards, setFlashcards] = useState<HubFlashcard[]>([]);
  const [questions, setQuestions] = useState<HubQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const [selectedCourseKey, setSelectedCourseKey] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isStudyMode, setIsStudyMode] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // Flashcard create/edit form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [formTerm, setFormTerm] = useState("");
  const [formDefinition, setFormDefinition] = useState("");
  const [formCourseTitle, setFormCourseTitle] = useState("");
  const [formQuote, setFormQuote] = useState("");
  const [isSavingCard, setIsSavingCard] = useState(false);

  // Flashcard grid flip & delete states
  const [flippedCardIds, setFlippedCardIds] = useState<Record<string, boolean>>({});
  const [deletingCardId, setDeletingCardId] = useState<string | null>(null);

  // Note inline editing state
  const [editingNoteKey, setEditingNoteKey] = useState<string | null>(null);
  const [editingNoteDraft, setEditingNoteDraft] = useState("");
  const [savingNoteKey, setSavingNoteKey] = useState<string | null>(null);
  const [copiedNoteKey, setCopiedNoteKey] = useState<string | null>(null);

  const tabFromUrl = parseTabParam(searchParams.get("tab"));
  const [activeTab, setActiveTab] = useState<HubTab>(tabFromUrl ?? "fiszki");

  useEffect(() => {
    if (tabFromUrl && VALID_TABS.includes(tabFromUrl)) {
      setActiveTab(tabFromUrl);
    }
  }, [tabFromUrl]);

  const handleSelectTab = useCallback(
    (tab: HubTab) => {
      setActiveTab(tab);
      if (tab !== "fiszki") {
        setIsStudyMode(false);
      }
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set("tab", tab);
      setSearchParams(nextParams, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const loadHubData = useCallback(async () => {
    setLoading(true);
    setHasError(false);
    try {
      const [notesResult, flashcardsResult, questionsResult] = await Promise.all([
        fetchMyNotes(),
        fetchMyFlashcards(),
        fetchMyQuestions(),
      ]);
      setNotes(notesResult);
      setFlashcards(flashcardsResult);
      setQuestions(questionsResult);

      if (
        !parseTabParam(
          window.location.search ? new URLSearchParams(window.location.search).get("tab") : null,
        )
      ) {
        if (flashcardsResult.length === 0 && notesResult.length > 0) {
          setActiveTab("notatki");
        } else {
          setActiveTab("fiszki");
        }
      }
    } catch {
      setHasError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHubData();
  }, [loadHubData]);

  // Derived KPI metrics
  const masteredCount = useMemo(
    () => flashcards.filter((card) => card.masteryLevel >= 2).length,
    [flashcards],
  );

  const nonEmptyNotesCount = useMemo(
    () => notes.filter((note) => note.content.trim().length > 0).length,
    [notes],
  );

  // Derived course filter pills across notes, flashcards, and questions
  const courseOptions = useMemo<CourseOption[]>(() => {
    const map = new Map<string, CourseOption>();

    for (const note of notes) {
      if (!map.has(note.courseId)) {
        map.set(note.courseId, {
          key: note.courseId,
          label: note.courseTitle || "Kurs",
          courseId: note.courseId,
        });
      }
    }

    for (const card of flashcards) {
      if (card.courseId && !map.has(card.courseId)) {
        map.set(card.courseId, {
          key: card.courseId,
          label: card.courseTitle || "Kurs",
          courseId: card.courseId,
        });
      } else if (!card.courseId && card.courseTitle) {
        const titleKey = `custom:${card.courseTitle.toLowerCase()}`;
        if (!map.has(titleKey)) {
          map.set(titleKey, {
            key: titleKey,
            label: card.courseTitle,
            courseId: null,
          });
        }
      }
    }

    for (const question of questions) {
      if (!map.has(question.courseId)) {
        map.set(question.courseId, {
          key: question.courseId,
          label: question.courseTitle || "Kurs",
          courseId: question.courseId,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label, "pl"));
  }, [flashcards, notes, questions]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesCourseForCard = useCallback(
    (card: HubFlashcard) => {
      if (selectedCourseKey === "all") return true;
      if (selectedCourseKey.startsWith("custom:")) {
        return (
          !card.courseId && `custom:${(card.courseTitle ?? "").toLowerCase()}` === selectedCourseKey
        );
      }
      return card.courseId === selectedCourseKey;
    },
    [selectedCourseKey],
  );

  const filteredFlashcards = useMemo(
    () =>
      flashcards.filter((card) => {
        if (!matchesCourseForCard(card)) return false;
        if (!normalizedQuery) return true;
        const haystack = [
          card.term,
          card.definition,
          card.sourceQuote ?? "",
          card.courseTitle ?? "",
          card.lessonTitle ?? "",
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      }),
    [flashcards, matchesCourseForCard, normalizedQuery],
  );

  const filteredNotes = useMemo(
    () =>
      notes.filter((note) => {
        if (note.content.trim().length === 0) return false;
        if (selectedCourseKey !== "all" && note.courseId !== selectedCourseKey) return false;
        if (!normalizedQuery) return true;
        const haystack = `${note.courseTitle} ${note.lessonKey} ${note.content}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      }),
    [normalizedQuery, notes, selectedCourseKey],
  );

  const groupedNotes = useMemo(() => {
    const groups = new Map<string, { courseId: string; courseTitle: string; items: HubNote[] }>();
    for (const note of filteredNotes) {
      const existing = groups.get(note.courseId);
      if (existing) {
        existing.items.push(note);
      } else {
        groups.set(note.courseId, {
          courseId: note.courseId,
          courseTitle: note.courseTitle || "Kurs",
          items: [note],
        });
      }
    }
    return Array.from(groups.values()).map((group) => ({
      ...group,
      items: group.items.sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
    }));
  }, [filteredNotes]);

  const filteredQuestions = useMemo(
    () =>
      questions.filter((question) => {
        if (selectedCourseKey !== "all" && question.courseId !== selectedCourseKey) return false;
        if (!normalizedQuery) return true;
        const haystack =
          `${question.courseTitle} ${question.lessonTitle ?? ""} ${question.question}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      }),
    [normalizedQuery, questions, selectedCourseKey],
  );

  // Flashcard Form Handlers
  const resetForm = () => {
    setEditingCardId(null);
    setFormTerm("");
    setFormDefinition("");
    setFormCourseTitle("");
    setFormQuote("");
    setIsFormOpen(false);
  };

  const openCreateForm = () => {
    handleSelectTab("fiszki");
    setEditingCardId(null);
    setFormTerm("");
    setFormDefinition("");
    setFormCourseTitle("");
    setFormQuote("");
    setIsStudyMode(false);
    setIsFormOpen(true);
  };

  const openEditForm = (card: HubFlashcard) => {
    setEditingCardId(card.id);
    setFormTerm(card.term);
    setFormDefinition(card.definition);
    setFormCourseTitle(card.courseTitle ?? "");
    setFormQuote(card.sourceQuote ?? "");
    setIsStudyMode(false);
    setIsFormOpen(true);
  };

  const handleSubmitFlashcard = async (event: React.FormEvent) => {
    event.preventDefault();
    const term = formTerm.trim();
    const definition = formDefinition.trim();
    if (!term || !definition) {
      toast({
        description: "Wpisz zarówno pojęcie (przód), jak i definicję (tył).",
        variant: "destructive",
      });
      return;
    }

    setIsSavingCard(true);
    try {
      if (editingCardId) {
        const updated = await updateFlashcard(editingCardId, { term, definition });
        setFlashcards((prev) => prev.map((card) => (card.id === updated.id ? updated : card)));
        toast({ description: "Fiszka została zaktualizowana." });
      } else {
        const created = await createFlashcard({
          term,
          definition,
          courseTitle: formCourseTitle.trim() || null,
          sourceQuote: formQuote.trim() || null,
        });
        setFlashcards((prev) => [created, ...prev]);
        toast({ description: "Nowa fiszka została dodana!" });
      }
      resetForm();
    } catch {
      toast({
        description: "Nie udało się zapisać fiszki. Spróbuj ponownie.",
        variant: "destructive",
      });
    } finally {
      setIsSavingCard(false);
    }
  };

  const handleUpdateMastery = useCallback(
    async (id: string, masteryLevel: number) => {
      try {
        const updated = await updateFlashcard(id, { masteryLevel });
        setFlashcards((prev) => prev.map((card) => (card.id === updated.id ? updated : card)));
      } catch {
        toast({
          description: "Nie udało się zapisać postępu fiszki.",
          variant: "destructive",
        });
        throw new Error("mastery-update-failed");
      }
    },
    [toast],
  );

  const handleDeleteCard = async (id: string) => {
    setDeletingCardId(id);
    try {
      await deleteFlashcard(id);
      setFlashcards((prev) => prev.filter((card) => card.id !== id));
      toast({ description: "Fiszka została usunięta." });
    } catch {
      toast({
        description: "Nie udało się usunąć fiszki.",
        variant: "destructive",
      });
    } finally {
      setDeletingCardId(null);
    }
  };

  const toggleGridCardFlip = (id: string) => {
    setFlippedCardIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Notes Handlers
  const getCompositeNoteKey = (note: HubNote) => `${note.courseId}::${note.lessonKey}`;

  const startEditingNote = (note: HubNote) => {
    setEditingNoteKey(getCompositeNoteKey(note));
    setEditingNoteDraft(note.content);
  };

  const handleSaveNote = async (note: HubNote) => {
    const key = getCompositeNoteKey(note);
    setSavingNoteKey(key);
    try {
      const saved = await saveCourseNote(note.courseId, note.lessonKey, editingNoteDraft);
      setNotes((prev) =>
        prev.map((item) => {
          if (item.courseId === note.courseId && item.lessonKey === note.lessonKey) {
            return { ...item, content: saved.content, updatedAt: saved.updatedAt };
          }
          return item;
        }),
      );
      setEditingNoteKey(null);
      setEditingNoteDraft("");
      toast({ description: "Notatka zapisana!" });
    } catch {
      toast({
        description: "Nie udało się zapisać notatki.",
        variant: "destructive",
      });
    } finally {
      setSavingNoteKey(null);
    }
  };

  const handleCopyNote = async (note: HubNote) => {
    const key = getCompositeNoteKey(note);
    try {
      await navigator.clipboard.writeText(note.content);
      setCopiedNoteKey(key);
      window.setTimeout(() => setCopiedNoteKey(null), 1800);
      toast({ description: "Notatka skopiowana do schowka." });
    } catch {
      toast({
        description: "Nie udało się skopiować notatki.",
        variant: "destructive",
      });
    }
  };

  const handleDownloadAllNotes = () => {
    if (groupedNotes.length === 0) return;

    const header = `Moje notatki z kursów - Liderzy Jutra\nWygenerowano: ${new Date().toLocaleDateString("pl-PL")}\n${"=".repeat(56)}\n`;
    const body = groupedNotes
      .map((group) => {
        const sectionNotes = group.items
          .map((item) => `### ${getLessonLabel(item.lessonKey)}\n${item.content.trim()}`)
          .join("\n\n---\n\n");
        return `## ${group.courseTitle}\n\n${sectionNotes}`;
      })
      .join("\n\n================================================\n\n");

    const blob = new Blob([`${header}\n${body}\n`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "moje-notatki-liderzy-jutra.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleStartStudyMode = () => {
    handleSelectTab("fiszki");
    setIsFormOpen(false);
    setIsStudyMode(true);
  };

  const breadcrumbs = [
    { title: "Liderzy Jutra", href: "/courses" },
    { title: "Notatki i fiszki", href: "/notatki" },
  ];

  const renderFlashcardForm = () => (
    <form
      onSubmit={(event) => void handleSubmitFlashcard(event)}
      className="rounded-2xl border border-[#E5E7EB] bg-white p-5 dark:border-[#2A2A38] dark:bg-[#16161D] sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[#111827] dark:text-[#F5F5F8]">
            {editingCardId ? "Edytuj fiszkę" : "Nowa fiszka"}
          </h3>
          <p className="text-xs text-[#6B7280] dark:text-[#9595A8]">
            Wpisz krótkie hasło na przód i własne wyjaśnienie na tył karty.
          </p>
        </div>
        <button
          type="button"
          onClick={resetForm}
          aria-label={t("notesHub.closeFormAriaLabel")}
          className="rounded-lg p-1.5 text-[#6B7280] transition hover:bg-[#F3F4F6] hover:text-[#111827] dark:text-[#9595A8] dark:hover:bg-[#1E1E28] dark:hover:text-[#F5F5F8]"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="flashcard-term"
            className="text-xs font-medium text-[#111827] dark:text-[#F5F5F8]"
          >
            Pojęcie / Pytanie (przód) *
          </label>
          <input
            id="flashcard-term"
            type="text"
            value={formTerm}
            onChange={(event) => setFormTerm(event.target.value)}
            placeholder="np. Co to jest MVP?"
            maxLength={240}
            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/15 dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:placeholder:text-[#6B7280] dark:focus:bg-[#16161D]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="flashcard-course"
            className="text-xs font-medium text-[#111827] dark:text-[#F5F5F8]"
          >
            Kurs / temat (opcjonalnie)
          </label>
          <input
            id="flashcard-course"
            type="text"
            value={formCourseTitle}
            onChange={(event) => setFormCourseTitle(event.target.value)}
            disabled={Boolean(editingCardId)}
            placeholder="np. Budowanie startupu"
            maxLength={140}
            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/15 disabled:opacity-60 dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:placeholder:text-[#6B7280] dark:focus:bg-[#16161D]"
          />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label
            htmlFor="flashcard-definition"
            className="text-xs font-medium text-[#111827] dark:text-[#F5F5F8]"
          >
            Twoja definicja / Odpowiedź (tył) *
          </label>
          <textarea
            id="flashcard-definition"
            rows={3}
            value={formDefinition}
            onChange={(event) => setFormDefinition(event.target.value)}
            placeholder="Wytłumacz to pojęcie swoimi słowami - tak najlepiej zapada w pamięć."
            className="w-full resize-y rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm leading-relaxed text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/15 dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:placeholder:text-[#6B7280] dark:focus:bg-[#16161D]"
          />
        </div>

        {!editingCardId && (
          <div className="space-y-1.5 md:col-span-2">
            <label
              htmlFor="flashcard-quote"
              className="text-xs font-medium text-[#111827] dark:text-[#F5F5F8]"
            >
              Cytat z lekcji (opcjonalnie)
            </label>
            <input
              id="flashcard-quote"
              type="text"
              value={formQuote}
              onChange={(event) => setFormQuote(event.target.value)}
              placeholder="Możesz wkleić fragment z kursu"
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/15 dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:placeholder:text-[#6B7280] dark:focus:bg-[#16161D]"
            />
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={resetForm}
          className="rounded-xl border-[#E5E7EB] dark:border-[#2A2A38]"
        >
          Anuluj
        </Button>
        <Button
          type="submit"
          disabled={isSavingCard}
          className="gap-2 rounded-xl bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
        >
          <Save className="size-4" aria-hidden="true" />
          {isSavingCard ? "Zapisywanie..." : "Zapisz fiszkę"}
        </Button>
      </div>
    </form>
  );

  const renderFlashcardsTab = () => {
    if (isStudyMode && flashcards.length > 0) {
      const studyDeck = filteredFlashcards.length > 0 ? filteredFlashcards : flashcards;
      return (
        <FlashcardTrainer
          flashcards={studyDeck}
          onUpdateMastery={handleUpdateMastery}
          onExit={() => setIsStudyMode(false)}
        />
      );
    }

    return (
      <div className="space-y-6">
        {isFormOpen && renderFlashcardForm()}

        {filteredFlashcards.length === 0 ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-dashed border-[#D1D5DB] bg-white p-10 text-center dark:border-[#2A2A38] dark:bg-[#16161D]">
              <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#111827] ring-1 ring-[#E5E7EB] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:ring-[#2A2A38]">
                <Layers className="size-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-[#111827] dark:text-[#F5F5F8]">
                {flashcards.length === 0
                  ? "Twoja talia fiszek czeka na pierwsze pojęcia"
                  : "Brak fiszek pasujących do filtrów"}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-[#6B7280] dark:text-[#9595A8]">
                Zaznacz dowolny fragment tekstu w lekcji kursu, aby zapisać go jako fiszkę, albo
                dodaj własną fiszkę ręcznie.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Button
                  type="button"
                  onClick={openCreateForm}
                  className="gap-1.5 rounded-xl bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Nowa fiszka
                </Button>
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#111827] transition hover:bg-[#F7F8FA] dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:hover:bg-[#232332]"
                >
                  Przejdź do kursów
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {flashcards.length === 0 && (
              <HowToMakeFlashcardsGuide flipCardAriaLabel={t("notesHub.flipCardAriaLabel")} />
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredFlashcards.map((card) => {
              const isFlipped = Boolean(flippedCardIds[card.id]);
              const masteryMeta = getMasteryMeta(card.masteryLevel);

              return (
                <article key={card.id} style={{ perspective: "1000px" }}>
                  <div
                    className="relative min-h-[220px] w-full rounded-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                    }}
                  >
                    {/* FRONT */}
                    <div
                      aria-hidden={isFlipped}
                      className={cn(
                        "group relative flex min-h-[220px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white text-[#111827] transition hover:border-[#D1D5DB] dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#F5F5F8] dark:hover:border-[#3E3E52]",
                        isFlipped && "pointer-events-none",
                      )}
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(0deg)",
                      }}
                    >
                      <div className="flex flex-1 flex-col p-5 pb-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={cn(
                              "rounded-md border px-2 py-0.5 text-[11px] font-medium",
                              masteryMeta.pillClass,
                            )}
                          >
                            {masteryMeta.label}
                          </span>

                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              tabIndex={isFlipped ? -1 : 0}
                              onClick={() => openEditForm(card)}
                              aria-label={t("notesHub.editFlashcardAriaLabel")}
                              className="rounded-lg p-1.5 text-[#6B7280] transition hover:bg-[#F3F4F6] hover:text-[#111827] dark:text-[#9595A8] dark:hover:bg-[#1E1E28] dark:hover:text-[#F5F5F8]"
                            >
                              <Pencil className="size-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              tabIndex={isFlipped ? -1 : 0}
                              disabled={deletingCardId === card.id}
                              onClick={() => void handleDeleteCard(card.id)}
                              aria-label={t("notesHub.deleteFlashcardAriaLabel")}
                              className="rounded-lg p-1.5 text-[#6B7280] transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:text-[#9595A8] dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          tabIndex={isFlipped ? -1 : 0}
                          onClick={() => toggleGridCardFlip(card.id)}
                          aria-label={t("notesHub.flipCardAriaLabel")}
                          aria-pressed={isFlipped}
                          className="mt-3 flex flex-1 flex-col items-start justify-center rounded-lg py-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6C5CFF]"
                        >
                          <span className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-[#6B7280] dark:text-[#9595A8]">
                            Pojęcie
                          </span>
                          <p className="text-base font-semibold leading-snug text-[#111827] dark:text-[#F5F5F8]">
                            {card.term}
                          </p>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB]/80 bg-[#F7F8FA] px-5 py-2.5 text-xs dark:border-[#2A2A38] dark:bg-[#1E1E28]">
                        {card.courseId ? (
                          <Link
                            to={`/course/${card.courseId}`}
                            tabIndex={isFlipped ? -1 : 0}
                            className="inline-flex max-w-[180px] items-center gap-1 truncate font-medium text-[#6B7280] hover:text-[#111827] dark:text-[#9595A8] dark:hover:text-[#F5F5F8]"
                          >
                            <span className="truncate">{card.courseTitle || "Otwórz kurs"}</span>
                            <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                          </Link>
                        ) : (
                          <span className="truncate text-[#6B7280] dark:text-[#9595A8]">
                            {card.courseTitle || "Własna fiszka"}
                          </span>
                        )}

                        <button
                          type="button"
                          tabIndex={isFlipped ? -1 : 0}
                          onClick={() => toggleGridCardFlip(card.id)}
                          className="inline-flex items-center gap-1 font-medium text-[#6C5CFF] hover:text-[#5A49F5]"
                        >
                          <RotateCw
                            className="size-3 transition-transform duration-300 group-hover:rotate-45"
                            aria-hidden="true"
                          />
                          Obróć
                        </button>
                      </div>
                    </div>

                    {/* BACK */}
                    <div
                      aria-hidden={!isFlipped}
                      className={cn(
                        "group absolute inset-0 flex min-h-[220px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#2A2A38] bg-[#111827] text-white dark:border-[#3E3E52] dark:bg-[#232334]",
                        !isFlipped && "pointer-events-none",
                      )}
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                      }}
                    >
                      <div className="flex flex-1 flex-col overflow-hidden p-5 pb-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white/80">
                            Definicja
                          </span>

                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              tabIndex={isFlipped ? 0 : -1}
                              onClick={() => openEditForm(card)}
                              aria-label={t("notesHub.editFlashcardAriaLabel")}
                              className="rounded-lg p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
                            >
                              <Pencil className="size-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              tabIndex={isFlipped ? 0 : -1}
                              disabled={deletingCardId === card.id}
                              onClick={() => void handleDeleteCard(card.id)}
                              aria-label={t("notesHub.deleteFlashcardAriaLabel")}
                              className="rounded-lg p-1.5 text-white/70 transition hover:bg-rose-500/20 hover:text-rose-200 disabled:opacity-50"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          tabIndex={isFlipped ? 0 : -1}
                          onClick={() => toggleGridCardFlip(card.id)}
                          aria-label={t("notesHub.flipCardAriaLabel")}
                          aria-pressed={isFlipped}
                          className="mt-2.5 flex min-h-0 flex-1 flex-col items-start overflow-y-auto rounded-lg py-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6C5CFF]"
                        >
                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/95">
                            {card.definition}
                          </p>
                          {card.sourceQuote && (
                            <p className="mt-2 border-l-2 border-[#6C5CFF] pl-2.5 text-xs italic text-white/70">
                              „{card.sourceQuote}”
                            </p>
                          )}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-black/20 px-5 py-2.5 text-xs">
                        {card.courseId ? (
                          <Link
                            to={`/course/${card.courseId}`}
                            tabIndex={isFlipped ? 0 : -1}
                            className="inline-flex max-w-[180px] items-center gap-1 truncate font-medium text-white/75 hover:text-white"
                          >
                            <span className="truncate">{card.courseTitle || "Otwórz kurs"}</span>
                            <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                          </Link>
                        ) : (
                          <span className="truncate text-white/65">
                            {card.courseTitle || "Własna fiszka"}
                          </span>
                        )}

                        <button
                          type="button"
                          tabIndex={isFlipped ? 0 : -1}
                          onClick={() => toggleGridCardFlip(card.id)}
                          className="inline-flex items-center gap-1 font-medium text-[#A99BFF] hover:text-white"
                        >
                          <RotateCw
                            className="size-3 transition-transform duration-300 group-hover:-rotate-45"
                            aria-hidden="true"
                          />
                          Przód
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderNotesTab = () => (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#111827] dark:text-[#F5F5F8]">
            Twoje notatki z kursów
          </h2>
          <p className="text-xs text-[#6B7280] dark:text-[#9595A8]">
            Edytuj zapiski tutaj lub wyeksportuj wszystkie do pliku tekstowego.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={groupedNotes.length === 0}
          onClick={handleDownloadAllNotes}
          className="h-9 gap-1.5 rounded-xl border-[#E5E7EB] bg-white text-xs font-medium normal-case tracking-normal text-[#111827] hover:bg-[#F7F8FA] dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#F5F5F8] dark:hover:bg-[#1E1E28]"
        >
          <Download className="size-3.5" aria-hidden="true" />
          Eksportuj (.txt)
        </Button>
      </div>

      {groupedNotes.length === 0 ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-dashed border-[#D1D5DB] bg-white p-10 text-center dark:border-[#2A2A38] dark:bg-[#16161D]">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#111827] ring-1 ring-[#E5E7EB] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:ring-[#2A2A38]">
              <NotebookPen className="size-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[#111827] dark:text-[#F5F5F8]">
              {notes.length === 0
                ? "Nie masz jeszcze zapisanych notatek"
                : "Brak notatek pasujących do filtrów"}
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#6B7280] dark:text-[#9595A8]">
              Otwórz dowolną lekcję w kursie i zaznacz tekst lub skorzystaj z notatnika pod lekcją.
            </p>
            <Link
              to="/courses"
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#6C5CFF] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#5A49F5]"
            >
              Przejdź do kursów
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {notes.length === 0 && (
            <HowToMakeFlashcardsGuide flipCardAriaLabel={t("notesHub.flipCardAriaLabel")} />
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {groupedNotes.map((group) => (
            <section
              key={group.courseId}
              className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white dark:border-[#2A2A38] dark:bg-[#16161D]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#F7F8FA] px-5 py-3.5 dark:border-[#2A2A38] dark:bg-[#1E1E28]">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#111827] ring-1 ring-[#E5E7EB] dark:bg-[#16161D] dark:text-[#F5F5F8] dark:ring-[#2A2A38]">
                    <BookOpen className="size-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F5F5F8]">
                      {group.courseTitle}
                    </h3>
                    <p className="text-xs text-[#6B7280] dark:text-[#9595A8]">
                      {formatNotesCountLabel(group.items.length)}
                    </p>
                  </div>
                </div>

                <Link
                  to={`/course/${group.courseId}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] transition hover:border-[#6C5CFF]/50 dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#F5F5F8]"
                >
                  Otwórz kurs
                  <ExternalLink className="size-3" aria-hidden="true" />
                </Link>
              </div>

              <div className="divide-y divide-[#E5E7EB]/80 dark:divide-[#2A2A38]">
                {group.items.map((note) => {
                  const compositeKey = getCompositeNoteKey(note);
                  const isEditing = editingNoteKey === compositeKey;
                  const isSaving = savingNoteKey === compositeKey;
                  const isCopied = copiedNoteKey === compositeKey;

                  return (
                    <article key={compositeKey} className="space-y-3 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-[#F3F4F6] px-2 py-0.5 text-xs font-medium text-[#111827] dark:bg-[#1E1E28] dark:text-[#F5F5F8]">
                            {getLessonLabel(note.lessonKey)}
                          </span>
                          <span className="text-xs text-[#6B7280] dark:text-[#9595A8]">
                            {formatPolishDate(note.updatedAt)}
                          </span>
                        </div>

                        {!isEditing && (
                          <div className="flex items-center gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => void handleCopyNote(note)}
                              className="h-8 gap-1.5 rounded-lg border-[#E5E7EB] text-xs font-medium normal-case tracking-normal dark:border-[#2A2A38]"
                            >
                              {isCopied ? (
                                <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
                              ) : (
                                <Copy className="size-3.5" aria-hidden="true" />
                              )}
                              Kopiuj
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => startEditingNote(note)}
                              className="h-8 gap-1.5 rounded-lg border-[#E5E7EB] text-xs font-medium normal-case tracking-normal dark:border-[#2A2A38]"
                            >
                              <Pencil className="size-3.5" aria-hidden="true" />
                              Edytuj
                            </Button>
                          </div>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="space-y-3">
                          <textarea
                            rows={5}
                            value={editingNoteDraft}
                            onChange={(event) => setEditingNoteDraft(event.target.value)}
                            className="w-full resize-y rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-3.5 text-sm leading-relaxed text-[#111827] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/15 dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:focus:bg-[#16161D]"
                          />
                          <div className="flex flex-wrap justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingNoteKey(null);
                                setEditingNoteDraft("");
                              }}
                              className="rounded-lg border-[#E5E7EB] dark:border-[#2A2A38]"
                            >
                              Anuluj
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              disabled={isSaving}
                              onClick={() => void handleSaveNote(note)}
                              className="gap-1.5 rounded-lg bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
                            >
                              <Save className="size-3.5" aria-hidden="true" />
                              {isSaving ? "Zapisywanie..." : "Zapisz"}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#111827] dark:text-[#D0D0DC]">
                          {note.content}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );

  const renderQuestionsTab = () => (
    <div className="space-y-5">
      {/* Clean matte Discord mentor Q&A card */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white px-5 py-4 dark:border-[#2A2A38] dark:bg-[#16161D] sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5 sm:items-center">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#111827] ring-1 ring-[#E5E7EB] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:ring-[#2A2A38]">
            <MessageSquare className="size-4" aria-hidden="true" />
          </span>
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F5F5F8]">
              Cotygodniowe Q&amp;A z mentorem na Discordzie
            </h3>
            <p className="text-xs text-[#6B7280] dark:text-[#9595A8]">
              1 godzina na żywo bez zapisów - zapytaj o kurs lub własny projekt.
            </p>
          </div>
        </div>
        <Link
          to="/discord"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-medium text-[#111827] transition hover:border-[#6C5CFF]/50 hover:bg-[#F7F8FA] dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:hover:bg-[#232332]"
        >
          Zobacz Discorda
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      {filteredQuestions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D1D5DB] bg-white p-10 text-center dark:border-[#2A2A38] dark:bg-[#16161D]">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-[#F7F8FA] text-[#111827] ring-1 ring-[#E5E7EB] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:ring-[#2A2A38]">
            <MessageSquare className="size-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-[#111827] dark:text-[#F5F5F8]">
            {questions.length === 0
              ? "Nie wysłałeś(-aś) jeszcze pytań do twórców"
              : "Brak pytań pasujących do filtrów"}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#6B7280] dark:text-[#9595A8]">
            W każdej lekcji kursu możesz otworzyć zakładkę „Pytanie do twórcy”, aby zadać pytanie
            mentorom.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredQuestions.map((item) => {
            const statusMeta = getQuestionStatusMeta(item.status);
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-5 transition hover:border-[#D1D5DB] dark:border-[#2A2A38] dark:bg-[#16161D] dark:hover:border-[#3E3E52]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Link
                      to={`/course/${item.courseId}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#111827] hover:text-[#6C5CFF] dark:text-[#F5F5F8]"
                    >
                      {item.courseTitle || "Kurs"}
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </Link>
                    {item.lessonTitle && (
                      <span className="rounded-md bg-[#F3F4F6] px-2 py-0.5 font-medium text-[#6B7280] dark:bg-[#1E1E28] dark:text-[#9595A8]">
                        {item.lessonTitle}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-md border px-2 py-0.5 text-[11px] font-medium",
                        statusMeta.pillClass,
                      )}
                    >
                      {statusMeta.label}
                    </span>
                    <span className="text-xs text-[#6B7280] dark:text-[#9595A8]">
                      {formatPolishDate(item.createdAt)}
                    </span>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#111827] dark:text-[#D0D0DC]">
                  {item.question}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderContent = () => {
    if (loading) {
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-44 animate-pulse rounded-2xl border border-[#E5E7EB] bg-white p-5 dark:border-[#2A2A38] dark:bg-[#16161D]"
            />
          ))}
        </div>
      );
    }

    if (hasError) {
      return (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-900/50 dark:bg-rose-950/25">
          <p className="text-sm font-semibold text-rose-800 dark:text-rose-200">
            Nie udało się wczytać Twoich notatek i fiszek.
          </p>
          <Button
            type="button"
            onClick={() => void loadHubData()}
            className="mt-4 rounded-xl bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
          >
            Spróbuj ponownie
          </Button>
        </div>
      );
    }

    if (activeTab === "notatki") {
      return renderNotesTab();
    }
    if (activeTab === "pytania") {
      return renderQuestionsTab();
    }
    return renderFlashcardsTab();
  };

  return (
    <PageWrapper
      breadcrumbs={breadcrumbs}
      wrapperClassName="min-h-full bg-[#F7F8FA] dark:bg-[#0E0E12]"
      className="mx-auto max-w-6xl space-y-6 pb-16"
    >
      {/* Clean Editorial Header */}
      <header className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1.5">
            <h1 className="font-mds-display text-3xl font-semibold tracking-tight text-[#111827] dark:text-[#F5F5F8]">
              Moje notatki i fiszki
            </h1>
            <p className="max-w-xl text-sm text-[#6B7280] dark:text-[#9595A8]">
              Zaznacz fragment w lekcji, aby zapisać go jako fiszkę lub cytat w notatkach.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              onClick={openCreateForm}
              className="h-10 gap-1.5 rounded-xl bg-[#6C5CFF] px-4 text-sm font-medium normal-case tracking-normal text-white hover:bg-[#5A49F5]"
            >
              <Plus className="size-4" aria-hidden="true" />
              Nowa fiszka
            </Button>

            {flashcards.length > 0 && (
              <Button
                type="button"
                variant="outline"
                onClick={handleStartStudyMode}
                className="h-10 gap-1.5 rounded-xl border-[#E5E7EB] bg-white px-4 text-sm font-medium normal-case tracking-normal text-[#111827] hover:bg-[#F7F8FA] dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#F5F5F8] dark:hover:bg-[#1E1E28]"
              >
                <Play className="size-3.5" aria-hidden="true" />
                Tryb powtórek
              </Button>
            )}

            <button
              type="button"
              aria-expanded={isGuideOpen}
              onClick={() => setIsGuideOpen((prev) => !prev)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-xs font-medium text-[#6B7280] transition hover:text-[#111827] dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#9595A8] dark:hover:text-[#F5F5F8]"
            >
              <CircleHelp className="size-3.5" aria-hidden="true" />
              Jak to działa?
              {isGuideOpen ? (
                <ChevronUp className="size-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="size-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Clean tabular KPI pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-baseline gap-2 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 dark:border-[#2A2A38] dark:bg-[#16161D]">
            <span className="text-base font-semibold tabular-nums text-[#111827] dark:text-[#F5F5F8]">
              {flashcards.length}
            </span>
            <span className="text-xs text-[#6B7280] dark:text-[#9595A8]">Fiszki</span>
          </div>
          <div className="inline-flex items-baseline gap-2 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 dark:border-[#2A2A38] dark:bg-[#16161D]">
            <span className="text-base font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {masteredCount}
            </span>
            <span className="text-xs text-[#6B7280] dark:text-[#9595A8]">Opanowane</span>
          </div>
          <div className="inline-flex items-baseline gap-2 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 dark:border-[#2A2A38] dark:bg-[#16161D]">
            <span className="text-base font-semibold tabular-nums text-[#111827] dark:text-[#F5F5F8]">
              {nonEmptyNotesCount}
            </span>
            <span className="text-xs text-[#6B7280] dark:text-[#9595A8]">Notatki</span>
          </div>
        </div>
      </header>

      {isGuideOpen && (
        <HowToMakeFlashcardsGuide flipCardAriaLabel={t("notesHub.flipCardAriaLabel")} />
      )}

      {/* Tabs + Filter Bar */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label={t("notesHub.tabsAriaLabel")}
            className="inline-flex flex-wrap gap-1 rounded-xl border border-[#E5E7EB] bg-white p-1 dark:border-[#2A2A38] dark:bg-[#16161D]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "fiszki"}
              onClick={() => handleSelectTab("fiszki")}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition",
                activeTab === "fiszki"
                  ? "bg-[#111827] text-white dark:bg-[#F5F5F8] dark:text-[#0E0E12]"
                  : "text-[#6B7280] hover:text-[#111827] dark:text-[#9595A8] dark:hover:text-[#F5F5F8]",
              )}
            >
              <Layers className="size-3.5" aria-hidden="true" />
              Fiszki
              <span className="tabular-nums text-xs opacity-70">{flashcards.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "notatki"}
              onClick={() => handleSelectTab("notatki")}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition",
                activeTab === "notatki"
                  ? "bg-[#111827] text-white dark:bg-[#F5F5F8] dark:text-[#0E0E12]"
                  : "text-[#6B7280] hover:text-[#111827] dark:text-[#9595A8] dark:hover:text-[#F5F5F8]",
              )}
            >
              <NotebookPen className="size-3.5" aria-hidden="true" />
              Notatki
              <span className="tabular-nums text-xs opacity-70">{nonEmptyNotesCount}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "pytania"}
              onClick={() => handleSelectTab("pytania")}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition",
                activeTab === "pytania"
                  ? "bg-[#111827] text-white dark:bg-[#F5F5F8] dark:text-[#0E0E12]"
                  : "text-[#6B7280] hover:text-[#111827] dark:text-[#9595A8] dark:hover:text-[#F5F5F8]",
              )}
            >
              <MessageSquare className="size-3.5" aria-hidden="true" />
              Pytania
              <span className="tabular-nums text-xs opacity-70">{questions.length}</span>
            </button>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#9CA3AF] dark:text-[#6B7280]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label={t("notesHub.searchAriaLabel")}
              placeholder="Szukaj w fiszkach i notatkach..."
              className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white pl-9 pr-9 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#6C5CFF] focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/15 dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#F5F5F8] dark:placeholder:text-[#6B7280]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={t("notesHub.clearSearchAriaLabel")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F5F5F8]"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {courseOptions.length > 0 && (
          <div
            role="group"
            aria-label={t("notesHub.courseFiltersAriaLabel")}
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setSelectedCourseKey("all")}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition",
                selectedCourseKey === "all"
                  ? "border-[#111827] bg-[#111827] text-white dark:border-[#F5F5F8] dark:bg-[#F5F5F8] dark:text-[#0E0E12]"
                  : "border-[#E5E7EB] bg-white text-[#6B7280] hover:text-[#111827] dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#9595A8] dark:hover:text-[#F5F5F8]",
              )}
            >
              Wszystkie kursy
            </button>

            {courseOptions.map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => setSelectedCourseKey(option.key)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition",
                  selectedCourseKey === option.key
                    ? "border-[#111827] bg-[#111827] text-white dark:border-[#F5F5F8] dark:bg-[#F5F5F8] dark:text-[#0E0E12]"
                    : "border-[#E5E7EB] bg-white text-[#6B7280] hover:text-[#111827] dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#9595A8] dark:hover:text-[#F5F5F8]",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {renderContent()}
    </PageWrapper>
  );
}
