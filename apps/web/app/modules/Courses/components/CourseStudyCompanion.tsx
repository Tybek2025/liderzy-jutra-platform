import { Link } from "@remix-run/react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  NotebookPen,
  Send,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ApiClient } from "~/api/api-client";
import { Button } from "~/components/ui/button";
import { useToast } from "~/components/ui/use-toast";
import { cn } from "~/lib/utils";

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

type CompanionTab = "notes" | "questions";
type NotesScope = "lesson" | "all";
type SaveStatus = "idle" | "saving" | "saved" | "local";

type CourseStudyCompanionProps = {
  courseId: string;
  courseTitle: string;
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
  if (Number.isNaN(date.getTime())) return "—";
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

export function CourseStudyCompanion({
  courseId,
  courseTitle,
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

  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [activeTab, setActiveTab] = useState<CompanionTab>("notes");
  const [notesScope, setNotesScope] = useState<NotesScope>(lessonId ? "lesson" : "all");

  const [notesByKey, setNotesByKey] = useState<Record<string, CompanionNote>>({});
  const [draftContent, setDraftContent] = useState("");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [copied, setCopied] = useState(false);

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

  // Load notes from localStorage immediately and sync from API when authenticated
  useEffect(() => {
    const localNotes = readLocalNotes(courseId);
    setNotesByKey(localNotes);
    notesByKeyRef.current = localNotes;
    setDraftContent(localNotes[activeLessonKeyRef.current]?.content ?? "");

    if (!isAuthenticated) return;

    let cancelled = false;
    void ApiClient.instance
      .get<{ data?: { notes?: CompanionNote[] } }>(`/api/course-companion/${courseId}/notes`)
      .then((res) => {
        if (cancelled) return;
        const remoteNotes = res.data?.data?.notes ?? [];
        if (remoteNotes.length === 0) return;

        setNotesByKey((prev) => {
          const merged = { ...prev };
          for (const note of remoteNotes) {
            const existing = merged[note.lessonKey];
            if (!existing || new Date(note.updatedAt).getTime() >= new Date(existing.updatedAt).getTime()) {
              merged[note.lessonKey] = note;
            }
          }
          writeLocalNotes(courseId, merged);
          notesByKeyRef.current = merged;
          setDraftContent(merged[activeLessonKeyRef.current]?.content ?? "");
          return merged;
        });
      })
      .catch(() => {
        // Silently fall back to local notes when offline or endpoint unavailable
      });

    return () => {
      cancelled = true;
    };
  }, [courseId, isAuthenticated]);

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
        void persistNote(key, nextValue);
      }, SAVE_DEBOUNCE_MS);
    },
    [activeLessonKey, persistNote],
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
    const header = `Notatki z kursu: ${courseTitle}\nWygenerowano: ${new Date().toLocaleDateString("pl-PL")}\n${"=".repeat(48)}\n`;
    if (notesScope === "lesson" && lessonId) {
      return `${header}\n## ${resolveNoteLabel(activeLessonKey)}\n\n${draftContent.trim()}\n`;
    }

    if (nonEmptyNotes.length === 0) return "";
    const body = nonEmptyNotes
      .map((note) => `## ${resolveNoteLabel(note.lessonKey)}\n\n${note.content.trim()}`)
      .join("\n\n---\n\n");
    return `${header}\n${body}\n`;
  }, [activeLessonKey, courseTitle, draftContent, lessonId, nonEmptyNotes, notesScope, resolveNoteLabel]);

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
    link.download = `notatki-${sanitizeFilename(courseTitle)}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [buildNotesExportText, courseTitle]);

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

  const openToTab = useCallback((tab: CompanionTab) => {
    setIsOpen((prevOpen) => {
      if (prevOpen && activeTab === tab) return false;
      return true;
    });
    setActiveTab(tab);
  }, [activeTab]);

  const hasExportableText =
    notesScope === "lesson" ? draftContent.trim().length > 0 : nonEmptyNotes.length > 0;
  const companionAriaLabel = "Notatnik i pytania do kursu";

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
            {variant === "course" ? "Moje notatki i pytania do kursu" : "Notatnik"}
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
            onClick={() => openToTab("questions")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition",
              isOpen && activeTab === "questions"
                ? "border-[#3C22A9] bg-[#3C22A9] text-white shadow-sm"
                : "border-[#DDD3F0] bg-white text-[#2E1C2E] hover:border-[#6C5CFF] hover:text-[#3C22A9]",
            )}
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Pytanie do twórcy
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

      {isOpen && (
        <div className="border-t border-[#EEE6FA] p-4 sm:p-5">
          {activeTab === "notes" ? (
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
          ) : (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#E4DDF5] bg-[#F7F4FF] p-4 text-sm leading-relaxed text-[#2E1C2E]">
                <p>
                  Masz pytanie do tej lekcji albo chcesz coś pogłębić? Zapisz je tutaj — zbieramy
                  pytania od uczniów i przekazujemy twórcom kursów oraz omawiamy na cotygodniowych
                  spotkaniach z mentorem na Discordzie!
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
          )}
        </div>
      )}
    </section>
  );
}
