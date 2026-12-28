import { ArrowLeftRight, Layers, MousePointer2, NotebookPen, RotateCw, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";

import { ApiClient } from "~/api/api-client";
import { Button } from "~/components/ui/button";
import { useToast } from "~/components/ui/use-toast";
import { cn } from "~/lib/utils";

import type { ReactNode } from "react";

export type CompanionFlashcard = {
  id: string;
  courseId: string | null;
  courseTitle: string | null;
  lessonId: string | null;
  lessonTitle: string | null;
  term: string;
  definition: string;
  sourceQuote: string | null;
  masteryLevel: number;
  createdAt: string;
  updatedAt: string;
};

type CompanionNoteRecord = {
  lessonKey: string;
  content: string;
  updatedAt: string;
};

type SelectionPopoverState = {
  text: string;
  top: number;
  left: number;
};

type LessonTextHighlighterProps = {
  courseId: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  isAuthenticated: boolean;
  children: ReactNode;
};

export const FLASHCARDS_STORAGE_KEY = "lj_course_flashcards_v1";
export const COMPANION_UPDATED_EVENT = "lj:companion-updated";

const HINT_DISMISSED_STORAGE_KEY = "lj:lesson-highlight-hint-dismissed:v1";
const MIN_SELECTION_LENGTH = 3;
const MAX_SELECTION_LENGTH = 500;
const SHORT_SELECTION_THRESHOLD = 85;
const TOOLBAR_HALF_WIDTH = 176;
const TOOLBAR_HEIGHT = 48;

const getNotesStorageKey = (courseId: string) => `lj:course-notes:${courseId}`;

const readLocalNotes = (courseId: string): Record<string, CompanionNoteRecord> => {
  try {
    const raw = window.localStorage.getItem(getNotesStorageKey(courseId));
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as Record<string, CompanionNoteRecord>;
  } catch {
    return {};
  }
};

const writeLocalNotes = (courseId: string, notesMap: Record<string, CompanionNoteRecord>) => {
  try {
    window.localStorage.setItem(getNotesStorageKey(courseId), JSON.stringify(notesMap));
  } catch {
    // Ignore storage quota or private mode issues
  }
};

export const readLocalFlashcards = (): CompanionFlashcard[] => {
  try {
    const raw = window.localStorage.getItem(FLASHCARDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as CompanionFlashcard[];
  } catch {
    return [];
  }
};

export const writeLocalFlashcards = (flashcards: CompanionFlashcard[]) => {
  try {
    window.localStorage.setItem(FLASHCARDS_STORAGE_KEY, JSON.stringify(flashcards));
  } catch {
    // Ignore storage quota or private mode issues
  }
};

const isIgnoredNode = (node: Node | null): boolean => {
  if (!node) return true;
  const element = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
  if (!element) return true;
  return Boolean(
    element.closest("input, textarea, [contenteditable], button, iframe, [data-highlight-ignore]"),
  );
};

const computeToolbarPosition = (rect: DOMRect): { top: number; left: number } => {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const preferredTop = rect.top - TOOLBAR_HEIGHT - 8;
  const fallbackTop = rect.bottom + 10;
  const rawTop = preferredTop >= 12 ? preferredTop : fallbackTop;
  const top = Math.min(Math.max(rawTop, 12), Math.max(12, viewportHeight - TOOLBAR_HEIGHT - 12));

  const minLeft = Math.min(TOOLBAR_HALF_WIDTH, viewportWidth / 2);
  const maxLeft = Math.max(viewportWidth - TOOLBAR_HALF_WIDTH, viewportWidth / 2);
  const centerX = rect.left + rect.width / 2;
  const left = Math.min(Math.max(centerX, minLeft), maxLeft);

  return { top, left };
};

export function LessonTextHighlighter({
  courseId,
  courseTitle,
  lessonId,
  lessonTitle,
  isAuthenticated,
  children,
}: LessonTextHighlighterProps) {
  const { toast } = useToast();
  const containerRef = useRef<HTMLDivElement>(null);
  const termInputRef = useRef<HTMLInputElement>(null);
  const definitionInputRef = useRef<HTMLTextAreaElement>(null);
  const touchTimerRef = useRef<number | null>(null);
  const modalTitleId = useId();

  const [showHint, setShowHint] = useState(false);
  const [miniCardFlipped, setMiniCardFlipped] = useState(false);
  const [popover, setPopover] = useState<SelectionPopoverState | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [focusTarget, setFocusTarget] = useState<"term" | "definition">("definition");
  const [sourceQuote, setSourceQuote] = useState("");
  const [term, setTerm] = useState("");
  const [definition, setDefinition] = useState("");
  const [savingFlashcard, setSavingFlashcard] = useState(false);
  const [savingNote, setSavingNote] = useState(false);

  const toolbarLabel = "Akcje dla zaznaczonego tekstu";
  const dismissHintLabel = "Ukryj podpowiedź";
  const closeModalLabel = "Zamknij okno tworzenia fiszki";
  const miniCardAriaLabel = "Obróć przykładową fiszkę 3D";

  useEffect(() => {
    if (!isAuthenticated) return;
    try {
      const dismissed = window.sessionStorage.getItem(HINT_DISMISSED_STORAGE_KEY) === "1";
      setShowHint(!dismissed);
    } catch {
      setShowHint(true);
    }
  }, [isAuthenticated]);

  const handleDismissHint = useCallback(() => {
    setShowHint(false);
    try {
      window.sessionStorage.setItem(HINT_DISMISSED_STORAGE_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const handleReopenHint = useCallback(() => {
    setShowHint(true);
    try {
      window.sessionStorage.removeItem(HINT_DISMISSED_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const clearPopover = useCallback(() => {
    setPopover(null);
  }, []);

  const clearWindowSelection = useCallback(() => {
    try {
      window.getSelection()?.removeAllRanges();
    } catch {
      // Ignore selection errors
    }
  }, []);

  const evaluateSelection = useCallback(() => {
    if (!isAuthenticated || composerOpen) return;
    const container = containerRef.current;
    if (!container) return;

    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
      clearPopover();
      return;
    }

    const { anchorNode, focusNode } = selection;
    if (!anchorNode || !focusNode) {
      clearPopover();
      return;
    }

    if (!container.contains(anchorNode) || !container.contains(focusNode)) {
      clearPopover();
      return;
    }

    if (isIgnoredNode(anchorNode) || isIgnoredNode(focusNode)) {
      clearPopover();
      return;
    }

    const text = selection.toString().trim();
    if (text.length < MIN_SELECTION_LENGTH || text.length > MAX_SELECTION_LENGTH) {
      clearPopover();
      return;
    }

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      clearPopover();
      return;
    }

    const { top, left } = computeToolbarPosition(rect);
    setPopover({ text, top, left });
  }, [clearPopover, composerOpen, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const container = containerRef.current;
    if (!container) return;

    const handleMouseUp = () => {
      evaluateSelection();
    };

    const handleKeyUp = () => {
      evaluateSelection();
    };

    const handleTouchEnd = () => {
      if (touchTimerRef.current !== null) {
        window.clearTimeout(touchTimerRef.current);
      }
      touchTimerRef.current = window.setTimeout(() => {
        evaluateSelection();
      }, 180);
    };

    container.addEventListener("mouseup", handleMouseUp);
    container.addEventListener("keyup", handleKeyUp);
    container.addEventListener("touchend", handleTouchEnd);

    return () => {
      container.removeEventListener("mouseup", handleMouseUp);
      container.removeEventListener("keyup", handleKeyUp);
      container.removeEventListener("touchend", handleTouchEnd);
      if (touchTimerRef.current !== null) {
        window.clearTimeout(touchTimerRef.current);
      }
    };
  }, [evaluateSelection, isAuthenticated]);

  useEffect(() => {
    if (!popover && !composerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (composerOpen) {
          setComposerOpen(false);
        } else {
          clearPopover();
        }
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (composerOpen) return;
      const target = event.target as Element | null;
      if (target?.closest("[data-highlight-toolbar]")) return;
      if (containerRef.current?.contains(target)) return;
      clearPopover();
    };

    const handleScroll = () => {
      if (!composerOpen && popover) {
        clearPopover();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [clearPopover, composerOpen, popover]);

  useEffect(() => {
    if (!composerOpen) return;
    const timer = window.setTimeout(() => {
      if (focusTarget === "term") {
        termInputRef.current?.focus();
      } else {
        definitionInputRef.current?.focus();
      }
    }, 30);
    return () => {
      window.clearTimeout(timer);
    };
  }, [composerOpen, focusTarget]);

  const handleOpenFlashcardComposer = useCallback(() => {
    if (!popover) return;
    const selectedText = popover.text;
    const isShort = selectedText.length <= SHORT_SELECTION_THRESHOLD;

    setSourceQuote(selectedText);
    if (isShort) {
      setTerm(selectedText);
      setDefinition("");
      setFocusTarget("definition");
    } else {
      setTerm("");
      setDefinition(selectedText);
      setFocusTarget("term");
    }

    setPopover(null);
    setComposerOpen(true);
    clearWindowSelection();
  }, [clearWindowSelection, popover]);

  const handleSwapSides = useCallback(() => {
    setTerm(definition);
    setDefinition(term);
  }, [definition, term]);

  const handleCloseComposer = useCallback(() => {
    if (savingFlashcard) return;
    setComposerOpen(false);
  }, [savingFlashcard]);

  const handleSaveFlashcard = useCallback(async () => {
    const trimmedTerm = term.trim();
    const trimmedDefinition = definition.trim();
    if (!trimmedTerm || !trimmedDefinition) return;

    setSavingFlashcard(true);
    const nowIso = new Date().toISOString();
    const payload = {
      courseId,
      courseTitle,
      lessonId,
      lessonTitle,
      term: trimmedTerm,
      definition: trimmedDefinition,
      sourceQuote: sourceQuote.trim() || null,
    };

    let savedCard: CompanionFlashcard = {
      id: `local-${Date.now()}`,
      courseId,
      courseTitle,
      lessonId,
      lessonTitle,
      term: trimmedTerm,
      definition: trimmedDefinition,
      sourceQuote: sourceQuote.trim() || null,
      masteryLevel: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      const res = await ApiClient.instance.post<{ data?: { flashcard?: CompanionFlashcard } }>(
        "/api/course-companion/my/flashcards",
        payload,
      );
      const remoteCard = res.data?.data?.flashcard;
      if (remoteCard) {
        savedCard = remoteCard;
      }
    } catch {
      // Keep local fallback card so student does not lose their flashcard offline
    } finally {
      const existing = readLocalFlashcards();
      writeLocalFlashcards([savedCard, ...existing.filter((item) => item.id !== savedCard.id)]);
      window.dispatchEvent(
        new CustomEvent(COMPANION_UPDATED_EVENT, {
          detail: { courseId, type: "flashcard" },
        }),
      );
      setSavingFlashcard(false);
      setComposerOpen(false);
      setTerm("");
      setDefinition("");
      setSourceQuote("");
      toast({ description: "Zapisano fiszkę! Znajdziesz ją też w zakładce Notatki." });
    }
  }, [courseId, courseTitle, definition, lessonId, lessonTitle, sourceQuote, term, toast]);

  const handleAppendToNotes = useCallback(async () => {
    if (!popover || savingNote) return;
    const selectedText = popover.text;
    setSavingNote(true);

    try {
      const localNotes = readLocalNotes(courseId);
      let currentContent = localNotes[lessonId]?.content ?? "";
      let currentUpdatedAt = localNotes[lessonId]?.updatedAt ?? "";

      try {
        const res = await ApiClient.instance.get<{ data?: { notes?: CompanionNoteRecord[] } }>(
          `/api/course-companion/${courseId}/notes`,
        );
        const remoteNote = (res.data?.data?.notes ?? []).find((note) => note.lessonKey === lessonId);
        if (remoteNote) {
          const remoteTime = new Date(remoteNote.updatedAt).getTime();
          const localTime = currentUpdatedAt ? new Date(currentUpdatedAt).getTime() : 0;
          if (!currentContent || remoteTime >= localTime) {
            currentContent = remoteNote.content;
            currentUpdatedAt = remoteNote.updatedAt;
          }
        }
      } catch {
        // Fall back to local note content
      }

      const formattedQuote = `> "${selectedText}"`;
      const trimmedCurrent = currentContent.trimEnd();
      const nextContent = trimmedCurrent ? `${trimmedCurrent}\n\n${formattedQuote}` : formattedQuote;

      const nowIso = new Date().toISOString();
      let savedNote: CompanionNoteRecord = {
        lessonKey: lessonId,
        content: nextContent,
        updatedAt: nowIso,
      };

      try {
        const putRes = await ApiClient.instance.put<{ data?: { note?: CompanionNoteRecord } }>(
          `/api/course-companion/${courseId}/notes`,
          { lessonKey: lessonId, content: nextContent },
        );
        if (putRes.data?.data?.note) {
          savedNote = putRes.data.data.note;
        }
      } catch {
        // Still save locally below
      }

      const updatedMap = { ...localNotes, [lessonId]: savedNote };
      writeLocalNotes(courseId, updatedMap);
      window.dispatchEvent(
        new CustomEvent(COMPANION_UPDATED_EVENT, {
          detail: { courseId, type: "note", lessonKey: lessonId },
        }),
      );
      setPopover(null);
      clearWindowSelection();
      toast({ description: "Dodano zaznaczony fragment do notatek!" });
    } finally {
      setSavingNote(false);
    }
  }, [clearWindowSelection, courseId, lessonId, popover, savingNote, toast]);

  if (!isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div ref={containerRef} className="relative w-full min-w-0">
      {showHint ? (
        <div
          data-highlight-ignore="true"
          className="border-b border-[#E5E7EB] bg-white px-5 py-4 dark:border-[#2A2A38] dark:bg-[#16161D] sm:px-10 3xl:px-8"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex size-6 items-center justify-center rounded-md bg-[#F7F8FA] text-[#111827] ring-1 ring-[#E5E7EB] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:ring-[#2A2A38]">
                <Layers className="size-3.5" aria-hidden="true" />
              </span>
              <p className="text-xs font-semibold text-[#111827] dark:text-[#F5F5F8] sm:text-sm">
                Jak tworzyć fiszki i notatki z lekcji?
              </p>
              <span className="rounded-md bg-[#F3F4F6] px-2 py-0.5 text-[10px] font-medium text-[#6B7280] dark:bg-[#1E1E28] dark:text-[#9595A8]">
                3 kroki
              </span>
            </div>
            <button
              type="button"
              onClick={handleDismissHint}
              aria-label={dismissHintLabel}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-medium text-[#6B7280] transition hover:text-[#111827] dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#9595A8] dark:hover:text-[#F5F5F8]"
            >
              <X className="size-3" aria-hidden="true" />
              Ukryj
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {/* Step 1: Highlight text mockup */}
            <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-3.5 dark:border-[#2A2A38] dark:bg-[#1E1E28]">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#111827] text-[10px] font-semibold text-white dark:bg-[#F5F5F8] dark:text-[#0E0E12]">
                  1
                </span>
                <p className="text-xs font-semibold text-[#111827] dark:text-[#F5F5F8]">
                  Zaznacz tekst w lekcji
                </p>
              </div>
              <div className="relative rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 text-[11px] leading-relaxed text-[#6B7280] dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#9595A8]">
                <span className="relative inline rounded bg-[#6C5CFF]/15 px-1 font-medium text-[#111827] ring-1 ring-[#6C5CFF]/30 dark:bg-[#6C5CFF]/25 dark:text-[#F5F5F8]">
                  Zasada MVP
                  <MousePointer2
                    className="pointer-events-none absolute -bottom-2.5 -right-2.5 size-4 fill-[#111827] text-white drop-shadow"
                    aria-hidden="true"
                  />
                </span>{" "}
                pomaga szybko sprawdzić pomysł.
              </div>
            </div>

            {/* Step 2: Floating toolbar mockup */}
            <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-3.5 dark:border-[#2A2A38] dark:bg-[#1E1E28]">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#6C5CFF] text-[10px] font-semibold text-white">
                  2
                </span>
                <p className="text-xs font-semibold text-[#111827] dark:text-[#F5F5F8]">
                  Kliknij akcję w dymku
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1 rounded-full bg-[#111827] p-1.5 text-white shadow-sm dark:bg-[#0E0E12] dark:ring-1 dark:ring-[#2A2A38]">
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#6C5CFF] px-2.5 py-1 text-[10px] font-medium">
                  <Layers className="size-3" aria-hidden="true" />
                  Zapisz jako fiszkę
                </span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-medium text-white/90">
                  <NotebookPen className="size-3" aria-hidden="true" />
                  Dodaj do notatek
                </span>
              </div>
            </div>

            {/* Step 3: Real mini clickable 3D flashcard */}
            <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-3.5 dark:border-[#2A2A38] dark:bg-[#1E1E28]">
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
                  onClick={() => setMiniCardFlipped((prev) => !prev)}
                  aria-label={miniCardAriaLabel}
                  aria-pressed={miniCardFlipped}
                  className="group block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6C5CFF]"
                >
                  <div
                    className="relative h-[68px] w-full rounded-lg transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: miniCardFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                    }}
                  >
                    {/* Mini Front */}
                    <div
                      aria-hidden={miniCardFlipped}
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

                    {/* Mini Back */}
                    <div
                      aria-hidden={!miniCardFlipped}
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
                      <p className="line-clamp-2 text-[10px] font-medium leading-snug text-white/95">
                        Twoja własna definicja zapisana w notatkach
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          data-highlight-ignore="true"
          className="flex justify-end border-b border-[#E5E7EB] bg-[#F7F8FA] px-5 py-1.5 dark:border-[#2A2A38] dark:bg-[#0E0E12] sm:px-10 3xl:px-8"
        >
          <button
            type="button"
            onClick={handleReopenHint}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-[11px] font-medium text-[#111827] transition hover:border-[#6C5CFF]/50 dark:border-[#2A2A38] dark:bg-[#16161D] dark:text-[#F5F5F8] dark:hover:border-[#6C5CFF]/50"
          >
            <Layers className="size-3 text-[#6C5CFF]" aria-hidden="true" />
            Jak robić fiszki?
          </button>
        </div>
      )}

      {children}

      {popover && (
        <div
          data-highlight-toolbar="true"
          data-highlight-ignore="true"
          role="toolbar"
          aria-label={toolbarLabel}
          style={{ top: `${popover.top}px`, left: `${popover.left}px` }}
          className="fixed z-[60] flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-[#111827] p-1.5 text-white shadow-xl dark:border-[#2A2A38] dark:bg-[#1E1E28]"
        >
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleOpenFlashcardComposer}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#6C5CFF] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#5A49F5]"
          >
            <Layers className="size-3.5" aria-hidden="true" />
            Zapisz jako fiszkę
          </button>

          <button
            type="button"
            disabled={savingNote}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => void handleAppendToNotes()}
            className={cn(
              "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium text-white/90 transition hover:bg-white/10",
              savingNote && "cursor-wait opacity-70",
            )}
          >
            <NotebookPen className="size-3.5" aria-hidden="true" />
            {savingNote ? "Zapisywanie..." : "Dodaj do notatek"}
          </button>
        </div>
      )}

      {composerOpen && (
        <div
          data-highlight-ignore="true"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseComposer();
            }
          }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={modalTitleId}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl dark:border-[#2A2A38] dark:bg-[#16161D]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#F7F8FA] px-5 py-4 dark:border-[#2A2A38] dark:bg-[#1E1E28]">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#6C5CFF]/10 text-[#6C5CFF] dark:bg-[#6C5CFF]/15">
                  <Layers className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 id={modalTitleId} className="text-sm font-semibold text-[#111827] dark:text-[#F5F5F8]">
                    Nowa fiszka z lekcji
                  </h2>
                  <p className="text-xs text-[#6B7280] dark:text-[#9595A8]">{lessonTitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseComposer}
                aria-label={closeModalLabel}
                className="inline-flex size-8 items-center justify-center rounded-lg text-[#6B7280] transition hover:bg-white hover:text-[#111827] dark:text-[#9595A8] dark:hover:bg-[#16161D] dark:hover:text-[#F5F5F8]"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              {sourceQuote && (
                <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-xs text-[#6B7280] dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#9595A8]">
                  <span className="font-medium text-[#111827] dark:text-[#F5F5F8]">
                    Zaznaczony fragment:
                  </span>{" "}
                  <span className="line-clamp-3 italic">„{sourceQuote}”</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor={`${modalTitleId}-term`}
                  className="block text-xs font-medium text-[#111827] dark:text-[#F5F5F8]"
                >
                  Pojęcie (przód fiszki)
                </label>
                <input
                  id={`${modalTitleId}-term`}
                  ref={termInputRef}
                  type="text"
                  maxLength={240}
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                  placeholder="Np. Growth Mindset, zasada 2 minut..."
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/15 dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:placeholder:text-[#6B7280] dark:focus:bg-[#16161D]"
                />
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleSwapSides}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-1 text-xs font-medium text-[#111827] transition hover:border-[#6C5CFF]/50 dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#F5F5F8]"
                >
                  <ArrowLeftRight className="size-3.5" aria-hidden="true" />
                  Zamień przód z tyłem
                </button>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor={`${modalTitleId}-definition`}
                  className="block text-xs font-medium text-[#111827] dark:text-[#F5F5F8]"
                >
                  Twoja definicja (tył fiszki)
                </label>
                <textarea
                  id={`${modalTitleId}-definition`}
                  ref={definitionInputRef}
                  rows={4}
                  maxLength={1500}
                  value={definition}
                  onChange={(event) => setDefinition(event.target.value)}
                  placeholder="Zapisz własnymi słowami wyjaśnienie, przykład albo wniosek do zapamiętania..."
                  className="w-full resize-y rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-3.5 text-sm leading-relaxed text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/15 dark:border-[#2A2A38] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:placeholder:text-[#6B7280] dark:focus:bg-[#16161D]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseComposer}
                  disabled={savingFlashcard}
                  className="rounded-xl border-[#E5E7EB] dark:border-[#2A2A38]"
                >
                  Anuluj
                </Button>
                <Button
                  type="button"
                  disabled={savingFlashcard || !term.trim() || !definition.trim()}
                  onClick={() => void handleSaveFlashcard()}
                  className="gap-1.5 rounded-xl bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
                >
                  <Layers className="size-4" aria-hidden="true" />
                  {savingFlashcard ? "Zapisywanie..." : "Zapisz fiszkę"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
