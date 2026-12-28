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
  MessageCircle,
  MousePointer2,
  NotebookPen,
  Pencil,
  Play,
  Plus,
  RotateCw,
  Save,
  Search,
  Sparkles,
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
  compact?: boolean;
};

function HowToMakeFlashcardsGuide({
  flipCardAriaLabel,
  compact = false,
}: HowToMakeFlashcardsGuideProps) {
  const [miniFlipped, setMiniFlipped] = useState(false);

  return (
    <div
      className={cn(
        "rounded-3xl border border-[#E6DDF5] bg-gradient-to-br from-[#FAF7FC] via-[#F7F3FF] to-[#FFF7FA] shadow-sm",
        compact ? "p-5 sm:p-6" : "p-5 text-left sm:p-6",
      )}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#6C5CFF]/15 text-[#3C22A9]">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-extrabold text-[#2E1C2E] sm:text-base">
              Jak tworzyć fiszki i notatki z lekcji?
            </h3>
            <p className="text-xs text-[#6B5A73]">
              3 proste kroki podczas czytania dowolnego kursu
            </p>
          </div>
        </div>
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#3C22A9] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#311b8d]"
        >
          Otwórz dowolny kurs i zaznacz pierwszy fragment
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {/* Krok 1 */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E6DDF5] bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#3C22A9] text-xs font-extrabold text-white">
              1
            </span>
            <p className="text-xs font-bold text-[#2E1C2E] sm:text-sm">Zaznacz tekst w kursie</p>
          </div>
          <div className="relative rounded-xl border border-[#EFE8F8] bg-[#FCFBFE] p-3 text-xs leading-relaxed text-[#5C4A66]">
            <span className="relative inline rounded bg-[#6C5CFF]/25 px-1 font-semibold text-[#2E1C2E] ring-1 ring-[#6C5CFF]/40">
              Zasada MVP
              <MousePointer2
                className="pointer-events-none absolute -bottom-2.5 -right-2.5 size-4 fill-[#2E1C2E] text-white drop-shadow"
                aria-hidden="true"
              />
            </span>{" "}
            pomaga szybko przetestować Twój pierwszy pomysł.
          </div>
        </div>

        {/* Krok 2 */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E6DDF5] bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#6C5CFF] text-xs font-extrabold text-white">
              2
            </span>
            <p className="text-xs font-bold text-[#2E1C2E] sm:text-sm">Wybierz akcję w dymku</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#2E1C2E] p-1.5 text-white shadow-md">
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#6C5CFF] px-2.5 py-1 text-[11px] font-semibold">
              <Sparkles className="size-3" aria-hidden="true" />
              Zapisz jako fiszkę
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/95">
              <NotebookPen className="size-3" aria-hidden="true" />
              Dodaj do notatek
            </span>
          </div>
        </div>

        {/* Krok 3 */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E6DDF5] bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#D9468F] text-xs font-extrabold text-white">
              3
            </span>
            <p className="text-xs font-bold text-[#2E1C2E] sm:text-sm">Obracaj i ćwicz w 3D</p>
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
                className="relative h-[74px] w-full rounded-xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transformStyle: "preserve-3d",
                  transform: miniFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
              >
                <div
                  aria-hidden={miniFlipped}
                  className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-xl border border-[#DFD5F2] bg-white px-3 py-2 shadow-sm"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(0deg)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#3C22A9]/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#3C22A9]">
                      PRZÓD
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#6C5CFF]">
                      <RotateCw
                        className="size-3 transition-transform duration-300 group-hover:rotate-45"
                        aria-hidden="true"
                      />
                      Kliknij mnie!
                    </span>
                  </div>
                  <p className="truncate text-xs font-extrabold text-[#2E1C2E]">Co to jest MVP?</p>
                </div>

                <div
                  aria-hidden={!miniFlipped}
                  className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-xl border border-[#3C22A9]/30 px-3 py-2 text-white shadow-md"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                    background: "linear-gradient(135deg, #2E1C2E 0%, #3A2046 52%, #3C22A9 100%)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#FFA6CC]">
                      TYŁ
                    </span>
                    <RotateCw className="size-3 text-white/75" aria-hidden="true" />
                  </div>
                  <p className="line-clamp-2 text-[11px] font-semibold leading-snug text-white">
                    Twoja własna definicja zapisana na /notatki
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

      if (!parseTabParam(window.location.search ? new URLSearchParams(window.location.search).get("tab") : null)) {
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

  const coursesWithNotesCount = useMemo(() => {
    const unique = new Set<string>();
    for (const note of notes) {
      if (note.content.trim().length > 0) {
        unique.add(note.courseId);
      }
    }
    return unique.size;
  }, [notes]);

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
        return !card.courseId && `custom:${(card.courseTitle ?? "").toLowerCase()}` === selectedCourseKey;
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
      className="rounded-3xl border border-[#DDD3F0] bg-white p-5 shadow-md sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-[#2E1C2E]">
            {editingCardId ? "Edytuj fiszkę" : "Dodaj własną fiszkę"}
          </h3>
          <p className="text-xs text-[#6B5A73]">
            Wpisz krótkie hasło na przód i własne wyjaśnienie na tył karty.
          </p>
        </div>
        <button
          type="button"
          onClick={resetForm}
          aria-label={t("notesHub.closeFormAriaLabel")}
          className="rounded-lg p-1.5 text-[#6B5A73] transition hover:bg-[#FAF6FA] hover:text-[#2E1C2E]"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="flashcard-term" className="text-xs font-bold text-[#2E1C2E]">
            Pojęcie / Pytanie (przód) *
          </label>
          <input
            id="flashcard-term"
            type="text"
            value={formTerm}
            onChange={(event) => setFormTerm(event.target.value)}
            placeholder="np. Co to jest MVP?"
            maxLength={240}
            className="w-full rounded-xl border border-[#DDD3F0] bg-[#FCFBFE] px-3.5 py-2.5 text-sm text-[#2E1C2E] placeholder:text-[#8E7D96] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="flashcard-course" className="text-xs font-bold text-[#2E1C2E]">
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
            className="w-full rounded-xl border border-[#DDD3F0] bg-[#FCFBFE] px-3.5 py-2.5 text-sm text-[#2E1C2E] placeholder:text-[#8E7D96] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20 disabled:opacity-60"
          />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label htmlFor="flashcard-definition" className="text-xs font-bold text-[#2E1C2E]">
            Twoja definicja / Odpowiedź (tył) *
          </label>
          <textarea
            id="flashcard-definition"
            rows={3}
            value={formDefinition}
            onChange={(event) => setFormDefinition(event.target.value)}
            placeholder="Wytłumacz to pojęcie swoimi słowami - tak najlepiej zapada w pamięć!"
            className="w-full resize-y rounded-xl border border-[#DDD3F0] bg-[#FCFBFE] px-3.5 py-2.5 text-sm leading-relaxed text-[#2E1C2E] placeholder:text-[#8E7D96] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
          />
        </div>

        {!editingCardId && (
          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor="flashcard-quote" className="text-xs font-bold text-[#2E1C2E]">
              Cytat z lekcji (opcjonalnie)
            </label>
            <input
              id="flashcard-quote"
              type="text"
              value={formQuote}
              onChange={(event) => setFormQuote(event.target.value)}
              placeholder="Możesz wkleić ciekawy fragment, który zapamiętałeś(-aś) z kursu"
              className="w-full rounded-xl border border-[#DDD3F0] bg-[#FCFBFE] px-3.5 py-2.5 text-sm text-[#2E1C2E] placeholder:text-[#8E7D96] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
            />
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={resetForm} className="rounded-xl">
          Anuluj
        </Button>
        <Button
          type="submit"
          disabled={isSavingCard}
          className="gap-2 rounded-xl bg-[#3C22A9] text-white hover:bg-[#311b8d]"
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
            <div className="rounded-3xl border border-dashed border-[#D6CBEB] bg-white p-10 text-center shadow-sm">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#F7F4FF] text-[#3C22A9]">
                <Layers className="size-7" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-[#2E1C2E]">
                {flashcards.length === 0
                  ? "Twoja talia fiszek czeka na pierwsze pojęcia"
                  : "Brak fiszek pasujących do filtrów"}
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#6B5A73]">
                Zaznacz dowolny fragment tekstu w lekcji kursu, aby zapisać go jako fiszkę, albo
                dodaj pierwszą własną fiszkę powyżej!
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button
                  type="button"
                  onClick={openCreateForm}
                  className="gap-2 rounded-xl bg-[#3C22A9] text-white hover:bg-[#311b8d]"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Dodaj pierwszą fiszkę
                </Button>
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#DDD3F0] bg-white px-4 py-2 text-sm font-semibold text-[#2E1C2E] transition hover:bg-[#FAF6FA]"
                >
                  Przejdź do kursów
                  <ExternalLink className="size-4" aria-hidden="true" />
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
                    className="relative min-h-[228px] w-full rounded-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                    }}
                  >
                    {/* FRONT */}
                    <div
                      aria-hidden={isFlipped}
                      className={cn(
                        "group relative flex min-h-[228px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#E6DDF5] bg-white text-[#2E1C2E] shadow-sm transition-shadow hover:border-[#6C5CFF]/50 hover:shadow-md",
                        isFlipped && "pointer-events-none",
                      )}
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(0deg)",
                      }}
                    >
                      <div
                        aria-hidden="true"
                        className="h-1 w-full shrink-0 bg-gradient-to-r from-[#3C22A9] via-[#6C5CFF] to-[#FFA6CC]"
                      />
                      <div className="flex flex-1 flex-col p-5 pb-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={cn(
                              "rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                              masteryMeta.pillClass,
                            )}
                          >
                            {masteryMeta.label}
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              tabIndex={isFlipped ? -1 : 0}
                              onClick={() => openEditForm(card)}
                              aria-label={t("notesHub.editFlashcardAriaLabel")}
                              className="rounded-lg p-1.5 text-[#6B5A73] transition hover:bg-[#FAF6FA] hover:text-[#3C22A9]"
                            >
                              <Pencil className="size-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              tabIndex={isFlipped ? -1 : 0}
                              disabled={deletingCardId === card.id}
                              onClick={() => void handleDeleteCard(card.id)}
                              aria-label={t("notesHub.deleteFlashcardAriaLabel")}
                              className="rounded-lg p-1.5 text-[#6B5A73] transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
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
                          className="mt-3 flex flex-1 flex-col items-start justify-center rounded-xl py-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6C5CFF]"
                        >
                          <span className="mb-1.5 rounded-full bg-[#3C22A9]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#3C22A9]">
                            PRZÓD - POJĘCIE
                          </span>
                          <p className="text-base font-extrabold leading-snug text-[#2E1C2E]">
                            {card.term}
                          </p>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0E9FA] bg-[#FCFBFE] px-5 py-3 text-xs">
                        {card.courseId ? (
                          <Link
                            to={`/course/${card.courseId}`}
                            tabIndex={isFlipped ? -1 : 0}
                            className="inline-flex max-w-[180px] items-center gap-1 truncate font-semibold text-[#3C22A9] hover:underline"
                          >
                            <span className="truncate">{card.courseTitle || "Otwórz kurs"}</span>
                            <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                          </Link>
                        ) : (
                          <span className="truncate font-medium text-[#6B5A73]">
                            {card.courseTitle || "Własna fiszka"}
                          </span>
                        )}

                        <button
                          type="button"
                          tabIndex={isFlipped ? -1 : 0}
                          onClick={() => toggleGridCardFlip(card.id)}
                          className="inline-flex items-center gap-1 font-semibold text-[#6C5CFF] hover:text-[#3C22A9]"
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
                        "group absolute inset-0 flex min-h-[228px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#3C22A9]/40 text-white shadow-xl",
                        !isFlipped && "pointer-events-none",
                      )}
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                        background:
                          "linear-gradient(135deg, #2E1C2E 0%, #3A2046 52%, #3C22A9 100%)",
                      }}
                    >
                      <div
                        aria-hidden="true"
                        className="h-1 w-full shrink-0 bg-gradient-to-r from-[#FFA6CC] via-[#6C5CFF] to-[#3C22A9]"
                      />
                      <div className="flex flex-1 flex-col overflow-hidden p-5 pb-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FFA6CC]">
                            TYŁ - DEFINICJA
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              tabIndex={isFlipped ? 0 : -1}
                              onClick={() => openEditForm(card)}
                              aria-label={t("notesHub.editFlashcardAriaLabel")}
                              className="rounded-lg p-1.5 text-white/75 transition hover:bg-white/10 hover:text-white"
                            >
                              <Pencil className="size-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              tabIndex={isFlipped ? 0 : -1}
                              disabled={deletingCardId === card.id}
                              onClick={() => void handleDeleteCard(card.id)}
                              aria-label={t("notesHub.deleteFlashcardAriaLabel")}
                              className="rounded-lg p-1.5 text-white/75 transition hover:bg-rose-500/20 hover:text-rose-200 disabled:opacity-50"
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
                          className="mt-2.5 flex min-h-0 flex-1 flex-col items-start overflow-y-auto rounded-xl py-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFA6CC]"
                        >
                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/95">
                            {card.definition}
                          </p>
                          {card.sourceQuote && (
                            <p className="mt-2 border-l-2 border-[#FFA6CC] pl-2.5 text-xs italic text-white/75">
                              „{card.sourceQuote}”
                            </p>
                          )}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 bg-black/15 px-5 py-3 text-xs">
                        {card.courseId ? (
                          <Link
                            to={`/course/${card.courseId}`}
                            tabIndex={isFlipped ? 0 : -1}
                            className="inline-flex max-w-[180px] items-center gap-1 truncate font-semibold text-[#FFA6CC] hover:underline"
                          >
                            <span className="truncate">{card.courseTitle || "Otwórz kurs"}</span>
                            <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                          </Link>
                        ) : (
                          <span className="truncate font-medium text-white/70">
                            {card.courseTitle || "Własna fiszka"}
                          </span>
                        )}

                        <button
                          type="button"
                          tabIndex={isFlipped ? 0 : -1}
                          onClick={() => toggleGridCardFlip(card.id)}
                          className="inline-flex items-center gap-1 font-semibold text-white/85 hover:text-white"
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#2E1C2E]">Twoje notatki z kursów</h2>
          <p className="text-xs text-[#6B5A73]">
            Wszystkie zapiski pogrupowane kursami - edytuj je tutaj lub wyeksportuj do jednego pliku.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={groupedNotes.length === 0}
          onClick={handleDownloadAllNotes}
          className="gap-2 rounded-xl border-[#DDD3F0] bg-white text-xs font-bold text-[#3C22A9] hover:bg-[#F7F4FF]"
        >
          <Download className="size-4" aria-hidden="true" />
          Pobierz wszystkie notatki (.txt)
        </Button>
      </div>

      {groupedNotes.length === 0 ? (
        <div className="space-y-5">
          <div className="rounded-3xl border border-dashed border-[#D6CBEB] bg-white p-10 text-center shadow-sm">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#F7F4FF] text-[#3C22A9]">
              <NotebookPen className="size-7" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-[#2E1C2E]">
              {notes.length === 0
                ? "Nie masz jeszcze zapisanych notatek z kursów"
                : "Brak notatek pasujących do filtrów"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#6B5A73]">
              Otwórz dowolną lekcję w kursie i skorzystaj z panelu „Notatnik” pod materiałem - Twoje
              notatki pojawią się tutaj automatycznie!
            </p>
            <Link
              to="/courses"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#3C22A9] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#311b8d]"
            >
              Przejdź do kursów
              <ExternalLink className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {notes.length === 0 && (
            <HowToMakeFlashcardsGuide flipCardAriaLabel={t("notesHub.flipCardAriaLabel")} />
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {groupedNotes.map((group) => (
            <section
              key={group.courseId}
              className="overflow-hidden rounded-3xl border border-[#E6DDF5] bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8FA] bg-[#FAF7FC] px-5 py-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#3C22A9]/10 text-[#3C22A9]">
                    <BookOpen className="size-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#2E1C2E]">{group.courseTitle}</h3>
                    <p className="text-xs text-[#6B5A73]">
                      {formatNotesCountLabel(group.items.length)}
                    </p>
                  </div>
                </div>

                <Link
                  to={`/course/${group.courseId}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD3F0] bg-white px-3.5 py-2 text-xs font-bold text-[#3C22A9] transition hover:border-[#6C5CFF] hover:bg-[#F7F4FF]"
                >
                  Wróć do kursu
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="divide-y divide-[#F0E9FA]">
                {group.items.map((note) => {
                  const compositeKey = getCompositeNoteKey(note);
                  const isEditing = editingNoteKey === compositeKey;
                  const isSaving = savingNoteKey === compositeKey;
                  const isCopied = copiedNoteKey === compositeKey;

                  return (
                    <article key={compositeKey} className="space-y-3 p-5 sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-[#F4EFFB] px-2.5 py-1 text-xs font-bold text-[#3C22A9]">
                            {getLessonLabel(note.lessonKey)}
                          </span>
                          <span className="text-xs text-[#7D6C85]">
                            Zaktualizowano: {formatPolishDate(note.updatedAt)}
                          </span>
                        </div>

                        {!isEditing && (
                          <div className="flex items-center gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => void handleCopyNote(note)}
                              className="h-8 gap-1.5 rounded-lg text-xs"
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
                              className="h-8 gap-1.5 rounded-lg text-xs"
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
                            className="w-full resize-y rounded-xl border border-[#DDD3F0] bg-[#FCFBFE] p-3.5 text-sm leading-relaxed text-[#2E1C2E] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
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
                              className="rounded-lg"
                            >
                              Anuluj
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              disabled={isSaving}
                              onClick={() => void handleSaveNote(note)}
                              className="gap-1.5 rounded-lg bg-[#3C22A9] text-white hover:bg-[#311b8d]"
                            >
                              <Save className="size-3.5" aria-hidden="true" />
                              {isSaving ? "Zapisywanie..." : "Zapisz"}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#2E1C2E]">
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
    <div className="space-y-6">
      {/* Discord Mentor CTA Card */}
      <div
        className="flex flex-col justify-between gap-4 rounded-3xl p-6 text-white shadow-lg sm:flex-row sm:items-center sm:p-7"
        style={{
          background: "linear-gradient(135deg, #2E1C2E 0%, #3A2046 50%, #5865F2 100%)",
        }}
      >
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-[#FFA6CC]">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Live co tydzień · 1h Q&amp;A
          </span>
          <h3 className="text-lg font-extrabold sm:text-xl">
            Masz pilne pytanie? Wpadnij na cotygodniowe 1h spotkanie z mentorem na Discordzie!
          </h3>
          <p className="max-w-2xl text-xs leading-relaxed text-white/80 sm:text-sm">
            Bez zapisów - wchodzisz na kanał głosowy i pytasz praktyka o swój projekt, naukę albo
            materiał z kursu.
          </p>
        </div>
        <Link
          to="/discord"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#2E1C2E] shadow transition hover:-translate-y-0.5 hover:bg-[#FAF6FA]"
        >
          Zobacz Discorda
          <ExternalLink className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {filteredQuestions.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D6CBEB] bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#F7F4FF] text-[#3C22A9]">
            <MessageCircle className="size-7" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-xl font-extrabold text-[#2E1C2E]">
            {questions.length === 0
              ? "Nie wysłałeś(-aś) jeszcze pytań do twórców"
              : "Brak pytań pasujących do filtrów"}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6B5A73]">
            W każdej lekcji kursu możesz otworzyć zakładkę „Pytanie do twórcy”, aby zadać pytanie
            naszemu zespołowi i mentorom.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredQuestions.map((item) => {
            const statusMeta = getQuestionStatusMeta(item.status);
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#E6DDF5] bg-white p-5 shadow-sm transition hover:border-[#6C5CFF]/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Link
                      to={`/course/${item.courseId}`}
                      className="inline-flex items-center gap-1 font-bold text-[#3C22A9] hover:underline"
                    >
                      {item.courseTitle || "Kurs"}
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </Link>
                    {item.lessonTitle && (
                      <span className="rounded-lg bg-[#FAF6FA] px-2 py-0.5 font-medium text-[#6B5A73]">
                        {item.lessonTitle}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                        statusMeta.pillClass,
                      )}
                    >
                      {statusMeta.label}
                    </span>
                    <span className="text-xs text-[#7D6C85]">
                      {formatPolishDate(item.createdAt)}
                    </span>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#2E1C2E]">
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
              className="h-44 animate-pulse rounded-2xl border border-[#ECE5F8] bg-white p-5"
            />
          ))}
        </div>
      );
    }

    if (hasError) {
      return (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center">
          <p className="text-base font-bold text-rose-800">
            Nie udało się wczytać Twoich notatek i fiszek.
          </p>
          <Button
            type="button"
            onClick={() => void loadHubData()}
            className="mt-4 rounded-xl bg-[#3C22A9] text-white hover:bg-[#311b8d]"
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
      wrapperClassName="min-h-full bg-[#FAF6FA]"
      className="mx-auto max-w-7xl space-y-6 pb-16"
    >
      {/* Hero Header */}
      <section
        className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl sm:p-8 lg:p-10"
        style={{
          background: "linear-gradient(135deg, #2E1C2E 0%, #3A2046 52%, #3C22A9 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full blur-3xl"
          style={{ backgroundColor: "rgba(108, 92, 255, 0.35)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 size-72 rounded-full blur-3xl"
          style={{ backgroundColor: "rgba(255, 166, 204, 0.2)" }}
        />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FFA6CC]/50 px-3.5 py-1 text-xs font-semibold text-[#FFA6CC]"
              style={{ backgroundColor: "rgba(255, 166, 204, 0.14)" }}
            >
              <Sparkles className="size-3.5" aria-hidden="true" />
              Twoje centrum nauki
            </span>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              Twoje notatki i fiszki
            </h1>

            <p className="text-sm leading-relaxed text-white/80 sm:text-base">
              Zaznacz dowolny fragment tekstu w lekcji kursu, żeby zamienić go w fiszkę albo
              cytat w notatkach - lub dodaj własne fiszki poniżej i powtarzaj je w trybie kart.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-sm">
                <p className="text-lg font-extrabold leading-tight">{flashcards.length}</p>
                <p className="text-[11px] font-medium text-white/75">Fiszek razem</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-sm">
                <p className="text-lg font-extrabold leading-tight text-[#A7F3D0]">
                  {masteredCount}
                </p>
                <p className="text-[11px] font-medium text-white/75">Opanowanych</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-sm">
                <p className="text-lg font-extrabold leading-tight text-[#FFA6CC]">
                  {coursesWithNotesCount}
                </p>
                <p className="text-[11px] font-medium text-white/75">Kursów z notatkami</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={openCreateForm}
              className="gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#2E1C2E] shadow-lg hover:bg-[#FAF6FA]"
            >
              <Plus className="size-4" aria-hidden="true" />
              Dodaj własną fiszkę
            </Button>

            {flashcards.length > 0 && (
              <Button
                type="button"
                onClick={handleStartStudyMode}
                className="gap-2 rounded-xl border border-white/25 bg-[#6C5CFF] px-5 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#5B4AE6]"
              >
                <Play className="size-4" aria-hidden="true" />
                Uruchom powtórkę fiszek
              </Button>
            )}

            <button
              type="button"
              aria-expanded={isGuideOpen}
              onClick={() => setIsGuideOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <CircleHelp className="size-4 text-[#FFA6CC]" aria-hidden="true" />
              Jak tworzyć fiszki z lekcji?
              {isGuideOpen ? (
                <ChevronUp className="size-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="size-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </section>

      {isGuideOpen && (
        <HowToMakeFlashcardsGuide
          compact
          flipCardAriaLabel={t("notesHub.flipCardAriaLabel")}
        />
      )}

      {/* Tabs + Filter Bar */}
      <section className="space-y-4 rounded-3xl border border-[#E6DDF5] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label={t("notesHub.tabsAriaLabel")}
            className="inline-flex flex-wrap gap-1.5 rounded-2xl bg-[#F4EFFB] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "fiszki"}
              onClick={() => handleSelectTab("fiszki")}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition",
                activeTab === "fiszki"
                  ? "bg-[#3C22A9] text-white shadow-sm"
                  : "text-[#6B5A73] hover:text-[#2E1C2E]",
              )}
            >
              <Layers className="size-4" aria-hidden="true" />
              Fiszki
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none",
                  activeTab === "fiszki" ? "bg-white/20 text-white" : "bg-white text-[#3C22A9]",
                )}
              >
                {flashcards.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "notatki"}
              onClick={() => handleSelectTab("notatki")}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition",
                activeTab === "notatki"
                  ? "bg-[#3C22A9] text-white shadow-sm"
                  : "text-[#6B5A73] hover:text-[#2E1C2E]",
              )}
            >
              <NotebookPen className="size-4" aria-hidden="true" />
              Notatki z kursów
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none",
                  activeTab === "notatki" ? "bg-white/20 text-white" : "bg-white text-[#3C22A9]",
                )}
              >
                {notes.filter((note) => note.content.trim().length > 0).length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "pytania"}
              onClick={() => handleSelectTab("pytania")}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition",
                activeTab === "pytania"
                  ? "bg-[#3C22A9] text-white shadow-sm"
                  : "text-[#6B5A73] hover:text-[#2E1C2E]",
              )}
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              Pytania do twórców
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none",
                  activeTab === "pytania" ? "bg-white/20 text-white" : "bg-white text-[#3C22A9]",
                )}
              >
                {questions.length}
              </span>
            </button>
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#8E7D96]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label={t("notesHub.searchAriaLabel")}
              placeholder="Szukaj w fiszkach i notatkach..."
              className="w-full rounded-xl border border-[#DDD3F0] bg-[#FCFBFE] py-2 pl-9 pr-9 text-sm text-[#2E1C2E] placeholder:text-[#8E7D96] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={t("notesHub.clearSearchAriaLabel")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#8E7D96] hover:text-[#2E1C2E]"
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
            className="flex flex-wrap items-center gap-2 pt-1"
          >
            <button
              type="button"
              onClick={() => setSelectedCourseKey("all")}
              className={cn(
                "rounded-full border px-3.5 py-1 text-xs font-semibold transition",
                selectedCourseKey === "all"
                  ? "border-[#3C22A9] bg-[#3C22A9] text-white"
                  : "border-[#E4DDF5] bg-[#FAF7FC] text-[#6B5A73] hover:border-[#6C5CFF] hover:text-[#2E1C2E]",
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
                  "rounded-full border px-3.5 py-1 text-xs font-semibold transition",
                  selectedCourseKey === option.key
                    ? "border-[#3C22A9] bg-[#3C22A9] text-white"
                    : "border-[#E4DDF5] bg-[#FAF7FC] text-[#6B5A73] hover:border-[#6C5CFF] hover:text-[#2E1C2E]",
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
