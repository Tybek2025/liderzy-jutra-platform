import { Link } from "@remix-run/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Layers,
  MessageCircle,
  NotebookPen,
  Pencil,
  Plus,
  RotateCw,
  Send,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ApiClient } from "~/api/api-client";
import { Button } from "~/components/ui/button";
import { useToast } from "~/components/ui/use-toast";
import { cn } from "~/lib/utils";
import {
  COMPANION_UPDATED_EVENT,
  readLocalFlashcards,
  writeLocalFlashcards,
} from "~/modules/Courses/Lesson/components/LessonTextHighlighter";

import type { CompanionFlashcard } from "~/modules/Courses/Lesson/components/LessonTextHighlighter";

type CompanionNote = {
  lessonKey: string;
  content: string;
  updatedAt: string;
};

type CompanionQuestion = {
  id: string;
  courseId: string;
  lessonId: string | null;
  lessonTitle: string | null;
  question: string;
  status: string;
  createdAt: string;
};

type CompanionTab = "notes" | "flashcards" | "questions";
type NotesScope = "lesson" | "all";
type SaveStatus = "idle" | "saving" | "saved" | "local";

type CourseStudyCompanionProps = {
  courseId: string;
  courseTitle?: string;
  lessonId?: string;
  lessonTitle?: string;
  lessonTitleById?: Record<string, string>;
  variant?: "lesson" | "course";
  defaultOpen?: boolean;
  isAuthenticated?: boolean;
  className?: string;
};

const GENERAL_LESSON_KEY = "__course__";
const SAVE_DEBOUNCE_MS = 600;

const getNotesStorageKey = (courseId: string) => `lj:course-notes:${courseId}`;

const readLocalNotes = (courseId: string): Record<string, CompanionNote> => {
  try {
    const raw = window.localStorage.getItem(getNotesStorageKey(courseId));
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as Record<string, CompanionNote>;
  } catch {
    return {};
  }
};

const writeLocalNotes = (courseId: string, notesMap: Record<string, CompanionNote>) => {
  try {
    window.localStorage.setItem(getNotesStorageKey(courseId), JSON.stringify(notesMap));
  } catch {
    // Ignore storage quota or private mode issues
  }
};

const formatPolishDate = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const sanitizeFilename = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9ąćęłńóśźż]+/gi, "-")
    .replace(/^-+|-+$/g, "") || "kurs";

const getMasteryMeta = (level: number) => {
  if (level >= 2) {
    return { label: "Opanowana", className: "bg-emerald-100 text-emerald-800" };
  }
  if (level === 1) {
    return { label: "W trakcie", className: "bg-amber-100 text-amber-800" };
  }
  return { label: "Do nauki", className: "bg-[#EFE8F8] text-[#3C22A9]" };
};

const filterCourseFlashcards = (items: CompanionFlashcard[], courseId: string) =>
  items
    .filter((item) => item.courseId === courseId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

const mergeLocalFlashcardsForCourse = (courseId: string, courseCards: CompanionFlashcard[]) => {
  const allLocal = readLocalFlashcards();
  const otherCourses = allLocal.filter((item) => item.courseId !== courseId);
  writeLocalFlashcards([...courseCards, ...otherCourses]);
};

export function CourseStudyCompanion({
  courseId,
  courseTitle = "",
  lessonId,
  lessonTitle,
  lessonTitleById = {},
  variant = "lesson",
  defaultOpen = false,
  isAuthenticated = true,
  className,
}: CourseStudyCompanionProps) {
  const { toast } = useToast();
  const activeLessonKey = lessonId || GENERAL_LESSON_KEY;
  const resolvedCourseTitle = courseTitle || "Kurs";

  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [activeTab, setActiveTab] = useState<CompanionTab>("notes");
  const [notesScope, setNotesScope] = useState<NotesScope>(lessonId ? "lesson" : "all");

  const [notesByKey, setNotesByKey] = useState<Record<string, CompanionNote>>({});
  const [draftContent, setDraftContent] = useState("");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [copied, setCopied] = useState(false);

  const [flashcards, setFlashcards] = useState<CompanionFlashcard[]>([]);
  const [flashcardsLoading, setFlashcardsLoading] = useState(false);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [showNewFlashcardForm, setShowNewFlashcardForm] = useState(false);
  const [newTerm, setNewTerm] = useState("");
  const [newDefinition, setNewDefinition] = useState("");
  const [creatingFlashcard, setCreatingFlashcard] = useState(false);
  const [editingFlashcardId, setEditingFlashcardId] = useState<string | null>(null);
  const [editTerm, setEditTerm] = useState("");
  const [editDefinition, setEditDefinition] = useState("");
  const [updatingFlashcard, setUpdatingFlashcard] = useState(false);

  const [questions, setQuestions] = useState<CompanionQuestion[]>([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [questionDraft, setQuestionDraft] = useState("");
  const [submittingQuestion, setSubmittingQuestion] = useState(false);

  const saveTimerRef = useRef<number | null>(null);
  const notesByKeyRef = useRef<Record<string, CompanionNote>>({});
  const activeLessonKeyRef = useRef(activeLessonKey);

  useEffect(() => {
    notesByKeyRef.current = notesByKey;
  }, [notesByKey]);

  useEffect(() => {
    activeLessonKeyRef.current = activeLessonKey;
    setDraftContent(notesByKeyRef.current[activeLessonKey]?.content ?? "");
    setSaveStatus("idle");
  }, [activeLessonKey]);

  const syncNotesFromApi = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await ApiClient.instance.get<{ data?: { notes?: CompanionNote[] } }>(
        `/api/course-companion/${courseId}/notes`,
      );
      const remoteNotes = res.data?.data?.notes ?? [];
      if (remoteNotes.length === 0) return;

      setNotesByKey((prev) => {
        const merged = { ...prev };
        for (const note of remoteNotes) {
          const existing = merged[note.lessonKey];
          if (
            !existing ||
            new Date(note.updatedAt).getTime() >= new Date(existing.updatedAt).getTime()
          ) {
            merged[note.lessonKey] = note;
          }
        }
        writeLocalNotes(courseId, merged);
        notesByKeyRef.current = merged;
        if (saveTimerRef.current === null) {
          setDraftContent(merged[activeLessonKeyRef.current]?.content ?? "");
        }
        return merged;
      });
    } catch {
      // Silently fall back to local notes when offline or endpoint unavailable
    }
  }, [courseId, isAuthenticated]);

  const fetchFlashcards = useCallback(async () => {
    const localCourseCards = filterCourseFlashcards(readLocalFlashcards(), courseId);
    setFlashcards(localCourseCards);

    if (!isAuthenticated) return;

    setFlashcardsLoading(true);
    try {
      const res = await ApiClient.instance.get<{ data?: { flashcards?: CompanionFlashcard[] } }>(
        `/api/course-companion/my/flashcards?courseId=${encodeURIComponent(courseId)}`,
      );
      const remoteCards = res.data?.data?.flashcards ?? [];
      const remoteIds = new Set(remoteCards.map((card) => card.id));
      const unsyncedLocals = localCourseCards.filter(
        (card) => card.id.startsWith("local-") && !remoteIds.has(card.id),
      );
      const merged = filterCourseFlashcards([...remoteCards, ...unsyncedLocals], courseId);
      setFlashcards(merged);
      mergeLocalFlashcardsForCourse(courseId, merged);
    } catch {
      // Keep local flashcards when offline
    } finally {
      setFlashcardsLoading(false);
    }
  }, [courseId, isAuthenticated]);

  // Load notes and flashcards immediately from localStorage and sync from API
  useEffect(() => {
    const localNotes = readLocalNotes(courseId);
    setNotesByKey(localNotes);
    notesByKeyRef.current = localNotes;
    setDraftContent(localNotes[activeLessonKeyRef.current]?.content ?? "");

    if (isAuthenticated) {
      void syncNotesFromApi();
    }
    void fetchFlashcards();
  }, [courseId, fetchFlashcards, isAuthenticated, syncNotesFromApi]);

  // Live updates when LessonTextHighlighter saves a flashcard or appends a quote to notes
  useEffect(() => {
    const handleCompanionUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<{
        courseId?: string;
        type?: "flashcard" | "note";
        lessonKey?: string;
      }>;
      const detail = customEvent.detail;
      if (detail?.courseId && detail.courseId !== courseId) return;

      if (detail?.type === "flashcard") {
        void fetchFlashcards();
        return;
      }

      if (detail?.type === "note") {
        const latestLocal = readLocalNotes(courseId);
        setNotesByKey(latestLocal);
        notesByKeyRef.current = latestLocal;
        if (!detail.lessonKey || detail.lessonKey === activeLessonKeyRef.current) {
          setDraftContent(latestLocal[activeLessonKeyRef.current]?.content ?? "");
          setSaveStatus("saved");
        }
        void syncNotesFromApi();
      }
    };

    window.addEventListener(COMPANION_UPDATED_EVENT, handleCompanionUpdated);
    return () => {
      window.removeEventListener(COMPANION_UPDATED_EVENT, handleCompanionUpdated);
    };
  }, [courseId, fetchFlashcards, syncNotesFromApi]);

  const fetchQuestions = useCallback(async () => {
    if (!isAuthenticated) return;
    setQuestionsLoading(true);
    try {
      const res = await ApiClient.instance.get<{ data?: { questions?: CompanionQuestion[] } }>(
        `/api/course-companion/${courseId}/questions`,
      );
      setQuestions(res.data?.data?.questions ?? []);
    } catch {
      // Keep existing list silently
    } finally {
      setQuestionsLoading(false);
    }
  }, [courseId, isAuthenticated]);

  useEffect(() => {
    if (isOpen && activeTab === "questions" && isAuthenticated) {
      void fetchQuestions();
    }
  }, [activeTab, fetchQuestions, isAuthenticated, isOpen]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const persistNote = useCallback(
    async (lessonKey: string, content: string) => {
      const nowIso = new Date().toISOString();
      const optimistic: CompanionNote = { lessonKey, content, updatedAt: nowIso };
      setNotesByKey((prev) => {
        const next = { ...prev, [lessonKey]: optimistic };
        writeLocalNotes(courseId, next);
        return next;
      });

      if (!isAuthenticated) {
        setSaveStatus("local");
        return;
      }

      try {
        const res = await ApiClient.instance.put<{ data?: { note?: CompanionNote } }>(
          `/api/course-companion/${courseId}/notes`,
          { lessonKey, content },
        );
        const savedNote = res.data?.data?.note;
        if (savedNote) {
          setNotesByKey((prev) => {
            const next = { ...prev, [savedNote.lessonKey]: savedNote };
            writeLocalNotes(courseId, next);
            return next;
          });
        }
        setSaveStatus("saved");
      } catch {
        setSaveStatus("local");
      }
    },
    [courseId, isAuthenticated],
  );

  const handleDraftChange = useCallback(
    (nextValue: string) => {
      const key = activeLessonKey;
      setDraftContent(nextValue);
      setSaveStatus("saving");

      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }

      saveTimerRef.current = window.setTimeout(() => {
        saveTimerRef.current = null;
        void persistNote(key, nextValue);
      }, SAVE_DEBOUNCE_MS);
    },
    [activeLessonKey, persistNote],
  );

  const handleCreateFlashcard = useCallback(async () => {
    const trimmedTerm = newTerm.trim();
    const trimmedDefinition = newDefinition.trim();
    if (!trimmedTerm || !trimmedDefinition) return;

    setCreatingFlashcard(true);
    const nowIso = new Date().toISOString();
    let createdCard: CompanionFlashcard = {
      id: `local-${Date.now()}`,
      courseId,
      courseTitle: resolvedCourseTitle,
      lessonId: lessonId ?? null,
      lessonTitle: lessonTitle ?? null,
      term: trimmedTerm,
      definition: trimmedDefinition,
      sourceQuote: null,
      masteryLevel: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (isAuthenticated) {
      try {
        const res = await ApiClient.instance.post<{ data?: { flashcard?: CompanionFlashcard } }>(
          "/api/course-companion/my/flashcards",
          {
            courseId,
            courseTitle: resolvedCourseTitle,
            lessonId: lessonId ?? null,
            lessonTitle: lessonTitle ?? null,
            term: trimmedTerm,
            definition: trimmedDefinition,
            sourceQuote: null,
          },
        );
        if (res.data?.data?.flashcard) {
          createdCard = res.data.data.flashcard;
        }
      } catch {
        // Keep local fallback
      }
    }

    setFlashcards((prev) => {
      const next = filterCourseFlashcards([createdCard, ...prev], courseId);
      mergeLocalFlashcardsForCourse(courseId, next);
      return next;
    });
    setNewTerm("");
    setNewDefinition("");
    setShowNewFlashcardForm(false);
    setCreatingFlashcard(false);
    toast({ description: "Dodano nową fiszkę do tego kursu!" });
  }, [courseId, isAuthenticated, lessonId, lessonTitle, newDefinition, newTerm, resolvedCourseTitle, toast]);

  const handleToggleFlip = useCallback((id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleStartEditFlashcard = useCallback((card: CompanionFlashcard) => {
    setEditingFlashcardId(card.id);
    setEditTerm(card.term);
    setEditDefinition(card.definition);
  }, []);

  const handleCancelEditFlashcard = useCallback(() => {
    setEditingFlashcardId(null);
    setEditTerm("");
    setEditDefinition("");
  }, []);

  const handleSaveEditFlashcard = useCallback(
    async (card: CompanionFlashcard) => {
      const trimmedTerm = editTerm.trim();
      const trimmedDefinition = editDefinition.trim();
      if (!trimmedTerm || !trimmedDefinition) return;

      setUpdatingFlashcard(true);
      let updatedCard: CompanionFlashcard = {
        ...card,
        term: trimmedTerm,
        definition: trimmedDefinition,
        updatedAt: new Date().toISOString(),
      };

      if (isAuthenticated && !card.id.startsWith("local-")) {
        try {
          const res = await ApiClient.instance.patch<{ data?: { flashcard?: CompanionFlashcard } }>(
            `/api/course-companion/my/flashcards/${card.id}`,
            { term: trimmedTerm, definition: trimmedDefinition },
          );
          if (res.data?.data?.flashcard) {
            updatedCard = res.data.data.flashcard;
          }
        } catch {
          // Keep optimistic local update
        }
      }

      setFlashcards((prev) => {
        const next = prev.map((item) => (item.id === card.id ? updatedCard : item));
        mergeLocalFlashcardsForCourse(courseId, next);
        return next;
      });
      setEditingFlashcardId(null);
      setUpdatingFlashcard(false);
      toast({ description: "Zaktualizowano fiszkę." });
    },
    [courseId, editDefinition, editTerm, isAuthenticated, toast],
  );

  const handleCycleMastery = useCallback(
    async (card: CompanionFlashcard) => {
      const nextLevel = (card.masteryLevel + 1) % 3;
      let updatedCard: CompanionFlashcard = {
        ...card,
        masteryLevel: nextLevel,
        updatedAt: new Date().toISOString(),
      };

      setFlashcards((prev) => {
        const next = prev.map((item) => (item.id === card.id ? updatedCard : item));
        mergeLocalFlashcardsForCourse(courseId, next);
        return next;
      });

      if (isAuthenticated && !card.id.startsWith("local-")) {
        try {
          const res = await ApiClient.instance.patch<{ data?: { flashcard?: CompanionFlashcard } }>(
            `/api/course-companion/my/flashcards/${card.id}`,
            { masteryLevel: nextLevel },
          );
          if (res.data?.data?.flashcard) {
            updatedCard = res.data.data.flashcard;
            setFlashcards((prev) => {
              const next = prev.map((item) => (item.id === card.id ? updatedCard : item));
              mergeLocalFlashcardsForCourse(courseId, next);
              return next;
            });
          }
        } catch {
          // Keep optimistic update locally
        }
      }
    },
    [courseId, isAuthenticated],
  );

  const handleDeleteFlashcard = useCallback(
    async (card: CompanionFlashcard) => {
      if (isAuthenticated && !card.id.startsWith("local-")) {
        try {
          await ApiClient.instance.delete(`/api/course-companion/my/flashcards/${card.id}`);
        } catch {
          // Remove locally regardless so UI stays responsive
        }
      }

      setFlashcards((prev) => {
        const next = prev.filter((item) => item.id !== card.id);
        mergeLocalFlashcardsForCourse(courseId, next);
        return next;
      });
      if (editingFlashcardId === card.id) {
        setEditingFlashcardId(null);
      }
      toast({ description: "Usunięto fiszkę." });
    },
    [courseId, editingFlashcardId, isAuthenticated, toast],
  );

  const resolveNoteLabel = useCallback(
    (lessonKey: string) => {
      if (lessonKey === GENERAL_LESSON_KEY) return "Notatki ogólne do kursu";
      if (lessonKey === lessonId && lessonTitle) return lessonTitle;
      return lessonTitleById[lessonKey] || `Lekcja (${lessonKey.slice(0, 6)})`;
    },
    [lessonId, lessonTitle, lessonTitleById],
  );

  const nonEmptyNotes = useMemo(
    () =>
      Object.values(notesByKey)
        .filter((note) => note.content.trim().length > 0)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
    [notesByKey],
  );

  const buildNotesExportText = useCallback(() => {
    const header = `Notatki z kursu: ${resolvedCourseTitle}\nWygenerowano: ${new Date().toLocaleDateString("pl-PL")}\n${"=".repeat(48)}\n`;
    if (notesScope === "lesson" && lessonId) {
      return `${header}\n## ${resolveNoteLabel(activeLessonKey)}\n\n${draftContent.trim()}\n`;
    }

    if (nonEmptyNotes.length === 0) return "";
    const body = nonEmptyNotes
      .map((note) => `## ${resolveNoteLabel(note.lessonKey)}\n\n${note.content.trim()}`)
      .join("\n\n---\n\n");
    return `${header}\n${body}\n`;
  }, [
    activeLessonKey,
    draftContent,
    lessonId,
    nonEmptyNotes,
    notesScope,
    resolveNoteLabel,
    resolvedCourseTitle,
  ]);

  const handleCopyNotes = useCallback(async () => {
    const text = buildNotesExportText();
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
      toast({ description: "Notatki skopiowane do schowka." });
    } catch {
      toast({ description: "Nie udało się skopiować notatek.", variant: "destructive" });
    }
  }, [buildNotesExportText, toast]);

  const handleDownloadNotes = useCallback(() => {
    const text = buildNotesExportText();
    if (!text.trim()) return;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `notatki-${sanitizeFilename(resolvedCourseTitle)}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [buildNotesExportText, resolvedCourseTitle]);

  const handleSubmitQuestion = useCallback(async () => {
    const trimmed = questionDraft.trim();
    if (!trimmed) return;

    if (!isAuthenticated) {
      toast({
        description: "Zaloguj się, aby wysłać pytanie do twórcy kursu.",
        variant: "destructive",
      });
      return;
    }

    setSubmittingQuestion(true);
    try {
      const res = await ApiClient.instance.post<{ data?: { question?: CompanionQuestion } }>(
        `/api/course-companion/${courseId}/questions`,
        {
          lessonId: lessonId ?? null,
          lessonTitle: lessonTitle ?? null,
          question: trimmed,
        },
      );
      const created = res.data?.data?.question;
      if (created) {
        setQuestions((prev) => [created, ...prev]);
      } else {
        void fetchQuestions();
      }
      setQuestionDraft("");
      toast({
        description: "Pytanie wysłane! Przekażemy je twórcy kursu i na spotkania z mentorem.",
      });
    } catch {
      toast({
        description: "Nie udało się wysłać pytania. Spróbuj ponownie za chwilę.",
        variant: "destructive",
      });
    } finally {
      setSubmittingQuestion(false);
    }
  }, [courseId, fetchQuestions, isAuthenticated, lessonId, lessonTitle, questionDraft, toast]);

  const openToTab = useCallback(
    (tab: CompanionTab) => {
      setIsOpen((prevOpen) => {
        if (prevOpen && activeTab === tab) return false;
        return true;
      });
      setActiveTab(tab);
    },
    [activeTab],
  );

  const hasExportableText =
    notesScope === "lesson" ? draftContent.trim().length > 0 : nonEmptyNotes.length > 0;
  const companionAriaLabel = "Notatnik, fiszki i pytania do kursu";
  const editCardLabel = "Edytuj fiszkę";
  const deleteCardLabel = "Usuń fiszkę";
  const cycleMasteryLabel = "Zmień poziom opanowania fiszki";
  const flipCardLabel = "Obróć fiszkę";
  const notesTabLabel = variant === "course" ? "Moje notatki" : "Notatnik";
  const questionsTabLabel =
    variant === "course" ? "Zapytaj twórcę kursu" : "Pytanie do twórcy";

  const getSaveStatusMeta = () => {
    if (saveStatus === "saving") return { label: "Zapisywanie...", className: "text-[#6B5A73]" };
    if (saveStatus === "saved") return { label: "Zapisano ✓", className: "text-emerald-700" };
    return { label: "Zapisano lokalnie", className: "text-amber-700" };
  };

  const getQuestionHelperText = () => {
    if (!isAuthenticated) return "Zaloguj się, aby wysłać pytanie.";
    if (questionDraft.trim().length > 0 && questionDraft.trim().length < 5) {
      return "Wpisz co najmniej 5 znaków.";
    }
    return "Twoje pytania zobaczysz poniżej.";
  };

  const saveStatusMeta = saveStatus !== "idle" ? getSaveStatusMeta() : null;

  const renderQuestionsHistory = () => {
    if (questionsLoading && questions.length === 0) {
      return <p className="text-sm text-[#7D6C85]">Ładowanie pytań...</p>;
    }
    if (questions.length === 0) {
      return (
        <p className="rounded-xl border border-dashed border-[#DDD3F0] bg-[#FAF8FC] p-4 text-center text-sm text-[#6B5A73]">
          Nie wysłałeś(-aś) jeszcze żadnego pytania w tym kursie.
        </p>
      );
    }
    return (
      <ul className="space-y-2">
        {questions.map((item) => (
          <li
            key={item.id}
            className="rounded-xl border border-[#EAE2F5] bg-[#FCFBFE] p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7D6C85]">
              <span className="font-semibold text-[#3C22A9]">
                {item.lessonTitle || "Pytanie ogólne do kursu"}
              </span>
              <span>{formatPolishDate(item.createdAt)}</span>
            </div>
            <p className="mt-1.5 whitespace-pre-wrap text-sm text-[#2E1C2E]">{item.question}</p>
          </li>
        ))}
      </ul>
    );
  };

  const renderFlashcardsList = () => {
    if (flashcardsLoading && flashcards.length === 0) {
      return <p className="text-sm text-[#7D6C85]">Ładowanie fiszek...</p>;
    }

    if (flashcards.length === 0) {
      return (
        <div className="rounded-xl border border-dashed border-[#DDD3F0] bg-[#FAF8FC] p-6 text-center text-sm text-[#6B5A73]">
          <p className="font-semibold text-[#2E1C2E]">Nie masz jeszcze żadnych fiszek w tym kursie.</p>
          <p className="mt-1 text-xs text-[#6B5A73]">
            Zaznacz dowolny fragment tekstu w lekcji, aby utworzyć fiszkę jednym kliknięciem, albo
            użyj przycisku „+ Nowa fiszka” powyżej.
          </p>
        </div>
      );
    }

    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {flashcards.map((card) => {
          const isFlipped = Boolean(flippedIds[card.id]);
          const isEditing = editingFlashcardId === card.id;
          const masteryMeta = getMasteryMeta(card.masteryLevel);

          if (isEditing) {
            return (
              <div
                key={card.id}
                className="space-y-2.5 rounded-xl border border-[#6C5CFF] bg-[#FAF7FF] p-3.5"
              >
                <input
                  type="text"
                  maxLength={240}
                  value={editTerm}
                  onChange={(event) => setEditTerm(event.target.value)}
                  placeholder="Pojęcie (przód)"
                  className="w-full rounded-lg border border-[#DDD3F0] bg-white px-3 py-2 text-sm text-[#2E1C2E] focus:border-[#6C5CFF] focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
                />
                <textarea
                  rows={3}
                  maxLength={1500}
                  value={editDefinition}
                  onChange={(event) => setEditDefinition(event.target.value)}
                  placeholder="Twoja definicja (tył)"
                  className="w-full resize-y rounded-lg border border-[#DDD3F0] bg-white px-3 py-2 text-sm text-[#2E1C2E] focus:border-[#6C5CFF] focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
                />
                <div className="flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCancelEditFlashcard}
                    disabled={updatingFlashcard}
                    className="h-8 rounded-lg text-xs"
                  >
                    Anuluj
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={updatingFlashcard || !editTerm.trim() || !editDefinition.trim()}
                    onClick={() => void handleSaveEditFlashcard(card)}
                    className="h-8 rounded-lg bg-[#3C22A9] text-xs text-white hover:bg-[#311b8d]"
                  >
                    Zapisz
                  </Button>
                </div>
              </div>
            );
          }

          return (
            <div key={card.id} style={{ perspective: "1000px" }}>
              <div
                className="relative min-h-[178px] w-full rounded-xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transformStyle: "preserve-3d",
                  transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
              >
                {/* FRONT */}
                <div
                  aria-hidden={isFlipped}
                  className={cn(
                    "group relative flex min-h-[178px] w-full flex-col justify-between overflow-hidden rounded-xl border border-[#EAE2F5] bg-white shadow-sm transition-shadow hover:border-[#CBB9F2] hover:shadow-md",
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
                  <button
                    type="button"
                    tabIndex={isFlipped ? -1 : 0}
                    onClick={() => handleToggleFlip(card.id)}
                    aria-label={flipCardLabel}
                    aria-pressed={isFlipped}
                    className="flex flex-1 flex-col items-start p-3.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#6C5CFF]"
                  >
                    <div className="flex w-full items-center justify-between gap-2 text-[11px]">
                      <span className="rounded-full bg-[#3C22A9]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#3C22A9]">
                        PRZÓD - POJĘCIE
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#6C5CFF]">
                        <RotateCw
                          className="size-3 transition-transform duration-300 group-hover:rotate-45"
                          aria-hidden="true"
                        />
                        Obróć
                      </span>
                    </div>
                    <p className="mt-2.5 whitespace-pre-wrap text-sm font-bold leading-relaxed text-[#2E1C2E]">
                      {card.term}
                    </p>
                  </button>

                  <div className="flex items-center justify-between gap-2 border-t border-[#EFE8F8] bg-[#FCFBFE] px-3 py-2">
                    <button
                      type="button"
                      tabIndex={isFlipped ? -1 : 0}
                      onClick={() => void handleCycleMastery(card)}
                      aria-label={cycleMasteryLabel}
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-semibold transition hover:opacity-85",
                        masteryMeta.className,
                      )}
                    >
                      {masteryMeta.label}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        tabIndex={isFlipped ? -1 : 0}
                        onClick={() => handleStartEditFlashcard(card)}
                        aria-label={editCardLabel}
                        className="inline-flex size-7 items-center justify-center rounded-lg text-[#6B5A73] transition hover:bg-[#EFE8F8] hover:text-[#2E1C2E]"
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        tabIndex={isFlipped ? -1 : 0}
                        onClick={() => void handleDeleteFlashcard(card)}
                        aria-label={deleteCardLabel}
                        className="inline-flex size-7 items-center justify-center rounded-lg text-[#6B5A73] transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* BACK */}
                <div
                  aria-hidden={!isFlipped}
                  className={cn(
                    "group absolute inset-0 flex min-h-[178px] w-full flex-col justify-between overflow-hidden rounded-xl border border-[#3C22A9]/40 text-white shadow-lg",
                    !isFlipped && "pointer-events-none",
                  )}
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                    background: "linear-gradient(135deg, #2E1C2E 0%, #3A2046 52%, #3C22A9 100%)",
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="h-1 w-full shrink-0 bg-gradient-to-r from-[#FFA6CC] via-[#6C5CFF] to-[#3C22A9]"
                  />
                  <button
                    type="button"
                    tabIndex={isFlipped ? 0 : -1}
                    onClick={() => handleToggleFlip(card.id)}
                    aria-label={flipCardLabel}
                    aria-pressed={isFlipped}
                    className="flex min-h-0 flex-1 flex-col items-start overflow-y-auto p-3.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#FFA6CC]"
                  >
                    <div className="flex w-full items-center justify-between gap-2 text-[11px]">
                      <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#FFA6CC]">
                        TYŁ - DEFINICJA
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-white/80">
                        <RotateCw
                          className="size-3 transition-transform duration-300 group-hover:-rotate-45"
                          aria-hidden="true"
                        />
                        Przód
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm font-medium leading-relaxed text-white/95">
                      {card.definition}
                    </p>
                    {card.sourceQuote && (
                      <p className="mt-2 line-clamp-2 border-l-2 border-[#FFA6CC] pl-2 text-xs italic text-white/75">
                        „{card.sourceQuote}”
                      </p>
                    )}
                  </button>

                  <div className="flex items-center justify-between gap-2 border-t border-white/15 bg-black/15 px-3 py-2">
                    <button
                      type="button"
                      tabIndex={isFlipped ? 0 : -1}
                      onClick={() => void handleCycleMastery(card)}
                      aria-label={cycleMasteryLabel}
                      className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white transition hover:bg-white/20"
                    >
                      {masteryMeta.label}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        tabIndex={isFlipped ? 0 : -1}
                        onClick={() => handleStartEditFlashcard(card)}
                        aria-label={editCardLabel}
                        className="inline-flex size-7 items-center justify-center rounded-lg text-white/75 transition hover:bg-white/10 hover:text-white"
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        tabIndex={isFlipped ? 0 : -1}
                        onClick={() => void handleDeleteFlashcard(card)}
                        aria-label={deleteCardLabel}
                        className="inline-flex size-7 items-center justify-center rounded-lg text-white/75 transition hover:bg-rose-500/20 hover:text-rose-200"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderTabContent = () => {
    if (activeTab === "notes") {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {lessonId ? (
              <div className="inline-flex rounded-xl bg-[#F4EFFB] p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setNotesScope("lesson")}
                  className={cn(
                    "rounded-lg px-3 py-1.5 transition",
                    notesScope === "lesson"
                      ? "bg-white text-[#3C22A9] shadow-sm"
                      : "text-[#6B5A73] hover:text-[#2E1C2E]",
                  )}
                >
                  Ta lekcja
                </button>
                <button
                  type="button"
                  onClick={() => setNotesScope("all")}
                  className={cn(
                    "rounded-lg px-3 py-1.5 transition",
                    notesScope === "all"
                      ? "bg-white text-[#3C22A9] shadow-sm"
                      : "text-[#6B5A73] hover:text-[#2E1C2E]",
                  )}
                >
                  Wszystkie notatki z kursu ({nonEmptyNotes.length})
                </button>
              </div>
            ) : (
              <p className="text-sm font-semibold text-[#2E1C2E]">
                Wszystkie Twoje prywatne notatki z kursu
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {saveStatusMeta && (
                <span className={cn("text-xs font-medium", saveStatusMeta.className)}>
                  {saveStatusMeta.label}
                </span>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!hasExportableText}
                onClick={() => void handleCopyNotes()}
                className="h-8 gap-1.5 rounded-lg text-xs"
              >
                {copied ? (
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
                disabled={!hasExportableText}
                onClick={handleDownloadNotes}
                className="h-8 gap-1.5 rounded-lg text-xs"
              >
                <Download className="size-3.5" aria-hidden="true" />
                Pobierz notatki (.txt)
              </Button>
            </div>
          </div>

          {notesScope === "lesson" && lessonId ? (
            <div className="space-y-1.5">
              <textarea
                value={draftContent}
                onChange={(event) => handleDraftChange(event.target.value)}
                placeholder="Zapisz tu najważniejsze wnioski, pomysły do projektu albo rzeczy do sprawdzenia później..."
                rows={5}
                className="w-full resize-y rounded-xl border border-[#DDD3F0] bg-[#FCFBFE] p-3.5 text-sm leading-relaxed text-[#2E1C2E] placeholder:text-[#8E7D96] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
              />
              <p className="text-xs text-[#7D6C85]">
                Twoje notatki są prywatne i zapisują się automatycznie.
                {!isAuthenticated && " Zaloguj się, aby synchronizować je między urządzeniami."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {nonEmptyNotes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#DDD3F0] bg-[#FAF8FC] p-6 text-center text-sm text-[#6B5A73]">
                  Nie masz jeszcze żadnych notatek w tym kursie. Wejdź do lekcji i zapisz swoje
                  pierwsze wnioski!
                </div>
              ) : (
                nonEmptyNotes.map((note) => (
                  <div
                    key={note.lessonKey}
                    className="rounded-xl border border-[#EAE2F5] bg-[#FCFBFE] p-4"
                  >
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[#3C22A9]">
                        {resolveNoteLabel(note.lessonKey)}
                      </h4>
                      <span className="text-[11px] text-[#7D6C85]">
                        {formatPolishDate(note.updatedAt)}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#2E1C2E]">
                      {note.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      );
    }

    if (activeTab === "flashcards") {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#2E1C2E]">
              Twoje fiszki w tym kursie ({flashcards.length})
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => setShowNewFlashcardForm((prev) => !prev)}
                className="h-8 gap-1.5 rounded-lg bg-[#3C22A9] text-xs text-white hover:bg-[#311b8d]"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                {showNewFlashcardForm ? "Ukryj formularz" : "Nowa fiszka"}
              </Button>
              <Link
                to="/notatki?tab=fiszki"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DDD3F0] bg-[#FAF7FC] px-3 text-xs font-semibold text-[#3C22A9] transition hover:border-[#6C5CFF] hover:bg-white"
              >
                Otwórz wszystkie notatki i tryb powtórek
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {showNewFlashcardForm && (
            <div className="space-y-3 rounded-xl border border-[#DDD3F0] bg-[#FAF7FC] p-4">
              <div className="space-y-1">
                <label
                  htmlFor={`companion-new-term-${courseId}`}
                  className="block text-xs font-bold uppercase tracking-wide text-[#5C4A66]"
                >
                  Pojęcie (przód fiszki)
                </label>
                <input
                  id={`companion-new-term-${courseId}`}
                  type="text"
                  maxLength={240}
                  value={newTerm}
                  onChange={(event) => setNewTerm(event.target.value)}
                  placeholder="Wpisz pojęcie, hasło lub pytanie..."
                  className="w-full rounded-xl border border-[#DDD3F0] bg-white px-3.5 py-2 text-sm text-[#2E1C2E] placeholder:text-[#8E7D96] focus:border-[#6C5CFF] focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor={`companion-new-def-${courseId}`}
                  className="block text-xs font-bold uppercase tracking-wide text-[#5C4A66]"
                >
                  Twoja definicja (tył fiszki)
                </label>
                <textarea
                  id={`companion-new-def-${courseId}`}
                  rows={3}
                  maxLength={1500}
                  value={newDefinition}
                  onChange={(event) => setNewDefinition(event.target.value)}
                  placeholder="Wpisz odpowiedź lub własne wyjaśnienie..."
                  className="w-full resize-y rounded-xl border border-[#DDD3F0] bg-white px-3.5 py-2 text-sm leading-relaxed text-[#2E1C2E] placeholder:text-[#8E7D96] focus:border-[#6C5CFF] focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowNewFlashcardForm(false)}
                  disabled={creatingFlashcard}
                  className="h-8 rounded-lg text-xs"
                >
                  Anuluj
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={creatingFlashcard || !newTerm.trim() || !newDefinition.trim()}
                  onClick={() => void handleCreateFlashcard()}
                  className="h-8 rounded-lg bg-[#3C22A9] text-xs text-white hover:bg-[#311b8d]"
                >
                  {creatingFlashcard ? "Zapisywanie..." : "Zapisz fiszkę"}
                </Button>
              </div>
            </div>
          )}

          {renderFlashcardsList()}
        </div>
      );
    }

    return (
      <div className="space-y-5">
        <div className="rounded-xl border border-[#E4DDF5] bg-[#F7F4FF] p-4 text-sm leading-relaxed text-[#2E1C2E]">
          <p>
            Masz pytanie do tej lekcji albo chcesz coś pogłębić? Zapisz je tutaj - zbieramy pytania
            od uczniów i przekazujemy twórcom kursów oraz omawiamy na cotygodniowych spotkaniach z
            mentorem na Discordzie!
          </p>
          <Link
            to="/discord"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#3C22A9] underline underline-offset-2 hover:text-[#2E1C2E]"
          >
            Zobacz spotkania z mentorem na Discordzie
            <ExternalLink className="size-3" aria-hidden="true" />
          </Link>
        </div>

        <div className="space-y-2.5">
          <textarea
            value={questionDraft}
            onChange={(event) => setQuestionDraft(event.target.value)}
            placeholder={
              lessonTitle
                ? `Twoje pytanie do lekcji „${lessonTitle}”...`
                : "O co chcesz zapytać twórcę tego kursu?"
            }
            rows={3}
            className="w-full resize-y rounded-xl border border-[#DDD3F0] bg-[#FCFBFE] p-3.5 text-sm leading-relaxed text-[#2E1C2E] placeholder:text-[#8E7D96] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[#7D6C85]">{getQuestionHelperText()}</span>
            <Button
              type="button"
              disabled={submittingQuestion || questionDraft.trim().length < 5 || !isAuthenticated}
              onClick={() => void handleSubmitQuestion()}
              className="gap-1.5 rounded-xl bg-[#3C22A9] text-white hover:bg-[#311b8d]"
            >
              <Send className="size-4" aria-hidden="true" />
              {submittingQuestion ? "Wysyłanie..." : "Wyślij pytanie"}
            </Button>
          </div>
        </div>

        {isAuthenticated && (
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B5A73]">
              Twoje wysłane pytania ({questions.length})
            </h4>
            {renderQuestionsHistory()}
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      aria-label={companionAriaLabel}
      className={cn(
        "overflow-hidden rounded-2xl border border-[#E6DDF5] bg-white shadow-sm",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAF7FC] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openToTab("notes")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition",
              isOpen && activeTab === "notes"
                ? "border-[#3C22A9] bg-[#3C22A9] text-white shadow-sm"
                : "border-[#DDD3F0] bg-white text-[#2E1C2E] hover:border-[#6C5CFF] hover:text-[#3C22A9]",
            )}
          >
            <NotebookPen className="size-4" aria-hidden="true" />
            {notesTabLabel}
            {nonEmptyNotes.length > 0 && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none",
                  isOpen && activeTab === "notes"
                    ? "bg-white/20 text-white"
                    : "bg-[#3C22A9]/10 text-[#3C22A9]",
                )}
              >
                {nonEmptyNotes.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => openToTab("flashcards")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition",
              isOpen && activeTab === "flashcards"
                ? "border-[#3C22A9] bg-[#3C22A9] text-white shadow-sm"
                : "border-[#DDD3F0] bg-white text-[#2E1C2E] hover:border-[#6C5CFF] hover:text-[#3C22A9]",
            )}
          >
            <Layers className="size-4" aria-hidden="true" />
            Fiszki
            {flashcards.length > 0 && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none",
                  isOpen && activeTab === "flashcards"
                    ? "bg-white/20 text-white"
                    : "bg-[#3C22A9]/10 text-[#3C22A9]",
                )}
              >
                {flashcards.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => openToTab("questions")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition",
              isOpen && activeTab === "questions"
                ? "border-[#3C22A9] bg-[#3C22A9] text-white shadow-sm"
                : "border-[#DDD3F0] bg-white text-[#2E1C2E] hover:border-[#6C5CFF] hover:text-[#3C22A9]",
            )}
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            {questionsTabLabel}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#6B5A73] transition hover:bg-white hover:text-[#2E1C2E]"
        >
          {isOpen ? (
            <>
              Zwiń
              <ChevronUp className="size-4" aria-hidden="true" />
            </>
          ) : (
            <>
              Rozwiń
              <ChevronDown className="size-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>

      {isOpen && <div className="border-t border-[#EEE6FA] p-4 sm:p-5">{renderTabContent()}</div>}
    </section>
  );
}
