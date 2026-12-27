import { Link } from "@remix-run/react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

import { getMasteryMeta } from "./notesHub.api";

import type { HubFlashcard } from "./notesHub.api";

type StudyFilterMode = "all" | "review";

type FlashcardTrainerProps = {
  flashcards: HubFlashcard[];
  onUpdateMastery: (id: string, masteryLevel: number) => Promise<void>;
  onExit: () => void;
};

type SessionStats = {
  again: number;
  almost: number;
  mastered: number;
};

function shuffleIds(ids: string[]): string[] {
  const next = [...ids];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = next[i];
    next[i] = next[j];
    next[j] = current;
  }
  return next;
}

const INITIAL_STATS: SessionStats = { again: 0, almost: 0, mastered: 0 };

export function FlashcardTrainer({ flashcards, onUpdateMastery, onExit }: FlashcardTrainerProps) {
  const { t } = useTranslation();
  const [filterMode, setFilterMode] = useState<StudyFilterMode>("all");
  const [deckIds, setDeckIds] = useState<string[]>(() => flashcards.map((card) => card.id));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [sessionStats, setSessionStats] = useState<SessionStats>(INITIAL_STATS);

  const cardsById = useMemo(() => {
    const map = new Map<string, HubFlashcard>();
    for (const card of flashcards) {
      map.set(card.id, card);
    }
    return map;
  }, [flashcards]);

  const deckCards = useMemo(
    () =>
      deckIds
        .map((id) => cardsById.get(id))
        .filter((card): card is HubFlashcard => Boolean(card)),
    [cardsById, deckIds],
  );

  const totalToReviewCount = useMemo(
    () => flashcards.filter((card) => card.masteryLevel < 2).length,
    [flashcards],
  );

  const buildDeckForMode = useCallback(
    (mode: StudyFilterMode, shouldShuffle: boolean) => {
      const source =
        mode === "review" ? flashcards.filter((card) => card.masteryLevel < 2) : flashcards;
      const ids = source.map((card) => card.id);
      setDeckIds(shouldShuffle ? shuffleIds(ids) : ids);
      setCurrentIndex(0);
      setIsFlipped(false);
      setIsCompleted(false);
      setSessionStats(INITIAL_STATS);
    },
    [flashcards],
  );

  const handleFilterChange = (nextMode: StudyFilterMode) => {
    setFilterMode(nextMode);
    buildDeckForMode(nextMode, false);
  };

  const handleShuffle = () => {
    const ids = deckCards.map((card) => card.id);
    setDeckIds(shuffleIds(ids));
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsCompleted(false);
    setSessionStats(INITIAL_STATS);
  };

  const activeCard = deckCards[currentIndex];
  const progressPercent =
    deckCards.length > 0 ? Math.round(((currentIndex + 1) / deckCards.length) * 100) : 0;

  const handleRateCard = useCallback(
    async (level: number) => {
      if (!activeCard || isUpdating) return;
      setIsUpdating(true);
      try {
        await onUpdateMastery(activeCard.id, level);
        setSessionStats((prev) => ({
          again: prev.again + (level === 0 ? 1 : 0),
          almost: prev.almost + (level === 1 ? 1 : 0),
          mastered: prev.mastered + (level === 2 ? 1 : 0),
        }));

        if (currentIndex + 1 >= deckCards.length) {
          setIsCompleted(true);
          setIsFlipped(false);
        } else {
          setCurrentIndex((prev) => prev + 1);
          setIsFlipped(false);
        }
      } finally {
        setIsUpdating(false);
      }
    },
    [activeCard, currentIndex, deckCards.length, isUpdating, onUpdateMastery],
  );

  const handlePrev = () => {
    if (currentIndex === 0) return;
    setCurrentIndex((prev) => prev - 1);
    setIsFlipped(false);
  };

  const handleNext = () => {
    if (currentIndex + 1 >= deckCards.length) return;
    setCurrentIndex((prev) => prev + 1);
    setIsFlipped(false);
  };

  useEffect(() => {
    if (isCompleted || !activeCard) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;

      if (event.code === "Space" && target?.tagName?.toLowerCase() !== "button") {
        event.preventDefault();
        setIsFlipped((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeCard, isCompleted]);

  const renderEmptyDeck = () => (
    <div className="rounded-3xl border border-dashed border-[#D6CBEB] bg-white p-10 text-center shadow-sm">
      <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
        <CheckCircle2 className="size-7" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-xl font-extrabold text-[#2E1C2E]">
        Wszystkie fiszki w tym zestawie są już opanowane!
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#6B5A73]">
        Świetna robota! Możesz przełączyć filtr na wszystkie fiszki, żeby zrobić szybką powtórkę.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button
          type="button"
          onClick={() => handleFilterChange("all")}
          className="rounded-xl bg-[#3C22A9] text-white hover:bg-[#311b8d]"
        >
          Pokaż wszystkie fiszki
        </Button>
        <Button type="button" variant="outline" onClick={onExit} className="rounded-xl">
          Wróć do listy
        </Button>
      </div>
    </div>
  );

  const renderCompleted = () => (
    <div className="relative overflow-hidden rounded-3xl border border-[#E4DDF5] bg-white p-8 text-center shadow-lg sm:p-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full blur-3xl"
        style={{ backgroundColor: "rgba(108, 92, 255, 0.16)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-20 size-64 rounded-full blur-3xl"
        style={{ backgroundColor: "rgba(255, 166, 204, 0.2)" }}
      />

      <div className="relative z-10 mx-auto max-w-xl">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3C22A9] to-[#6C5CFF] text-white shadow-lg">
          <Trophy className="size-8" aria-hidden="true" />
        </div>

        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#FFA6CC]/25 px-3 py-1 text-xs font-bold text-[#2E1C2E]">
          <Sparkles className="size-3.5 text-[#D9468F]" aria-hidden="true" />
          Sesja zakończona!
        </span>

        <h3 className="mt-3 text-2xl font-extrabold text-[#2E1C2E] sm:text-3xl">
          Świetna robota! Przerobiłeś(-aś) całą talię
        </h3>
        <p className="mt-2 text-sm text-[#6B5A73]">
          Twoje poziomy opanowania fiszek zostały zapisane. Regularne krótkie powtórki działają
          najlepiej!
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3">
            <p className="text-2xl font-extrabold text-rose-700">{sessionStats.again}</p>
            <p className="text-xs font-semibold text-rose-700/80">Do powtórki</p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3">
            <p className="text-2xl font-extrabold text-amber-800">{sessionStats.almost}</p>
            <p className="text-xs font-semibold text-amber-800/80">Prawie umiem</p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
            <p className="text-2xl font-extrabold text-emerald-700">{sessionStats.mastered}</p>
            <p className="text-xs font-semibold text-emerald-700/80">Umiem!</p>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            onClick={() => buildDeckForMode(filterMode, true)}
            className="gap-2 rounded-xl bg-[#3C22A9] text-white hover:bg-[#311b8d]"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Powtórz jeszcze raz
          </Button>
          {totalToReviewCount > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFilterMode("review");
                buildDeckForMode("review", true);
              }}
              className="gap-2 rounded-xl border-[#DDD3F0] text-[#3C22A9] hover:bg-[#F7F4FF]"
            >
              Ćwicz tylko do powtórki ({totalToReviewCount})
            </Button>
          )}
          <Button type="button" variant="outline" onClick={onExit} className="rounded-xl">
            Wróć do listy fiszek
          </Button>
        </div>
      </div>
    </div>
  );

  const renderCardBody = () => {
    if (!activeCard) return null;
    const masteryMeta = getMasteryMeta(activeCard.masteryLevel);

    return (
      <div className="space-y-5">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6B5A73]">
            <span>
              Karta {currentIndex + 1} / {deckCards.length}
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div
            role="progressbar"
            aria-label={t("notesHub.studyProgressAriaLabel")}
            aria-valuenow={currentIndex + 1}
            aria-valuemin={1}
            aria-valuemax={deckCards.length}
            className="h-2.5 w-full overflow-hidden rounded-full bg-[#ECE5F8]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#3C22A9] via-[#6C5CFF] to-[#FFA6CC] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Big Interactive Flip Card */}
        <div className="mx-auto max-w-3xl" style={{ perspective: "1200px" }}>
          <button
            type="button"
            onClick={() => setIsFlipped((prev) => !prev)}
            aria-label={t("notesHub.flipCardAriaLabel")}
            aria-pressed={isFlipped}
            className="group block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6C5CFF]"
          >
            <div
              className="relative min-h-[300px] w-full rounded-3xl transition-transform duration-500 sm:min-h-[340px]"
              style={{
                transformStyle: "preserve-3d",
                transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
              }}
            >
              {/* FRONT */}
              <div
                aria-hidden={isFlipped}
                className="flex min-h-[300px] w-full flex-col justify-between rounded-3xl border border-[#DFD5F2] bg-white p-7 shadow-lg sm:min-h-[340px] sm:p-10"
                style={{ backfaceVisibility: "hidden" }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#3C22A9]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#3C22A9]">
                      PRZÓD · Pojęcie
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                        masteryMeta.pillClass,
                      )}
                    >
                      {masteryMeta.label}
                    </span>
                  </div>
                  {activeCard.courseTitle && (
                    <span className="max-w-[220px] truncate rounded-full bg-[#FAF6FA] px-3 py-1 text-xs font-medium text-[#6B5A73]">
                      {activeCard.courseTitle}
                    </span>
                  )}
                </div>

                <div className="my-6 text-center">
                  <p className="text-2xl font-extrabold leading-snug text-[#2E1C2E] sm:text-3xl">
                    {activeCard.term}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#6C5CFF]">
                  <RotateCw className="size-4" aria-hidden="true" />
                  Kliknij (lub naciśnij Spację / Enter), aby zobaczyć odpowiedź
                </div>
              </div>

              {/* BACK */}
              <div
                aria-hidden={!isFlipped}
                className="absolute inset-0 flex min-h-[300px] w-full flex-col justify-between overflow-y-auto rounded-3xl border border-[#3C22A9]/30 p-7 text-white shadow-xl sm:min-h-[340px] sm:p-10"
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                  background: "linear-gradient(135deg, #2E1C2E 0%, #3A2046 52%, #3C22A9 100%)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FFA6CC]">
                    TYŁ · Twoja definicja
                  </span>
                  {activeCard.lessonTitle && (
                    <span className="max-w-[240px] truncate text-xs font-medium text-white/75">
                      {activeCard.lessonTitle}
                    </span>
                  )}
                </div>

                <div className="my-5 space-y-4">
                  <p className="whitespace-pre-wrap text-lg font-semibold leading-relaxed text-white sm:text-xl">
                    {activeCard.definition}
                  </p>

                  {activeCard.sourceQuote && (
                    <blockquote className="rounded-2xl border border-white/15 bg-white/10 p-3.5 text-sm italic leading-relaxed text-white/85">
                      „{activeCard.sourceQuote}”
                    </blockquote>
                  )}
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-medium text-white/75">
                  <RotateCw className="size-3.5" aria-hidden="true" />
                  Kliknij, aby wrócić do pojęcia
                </div>
              </div>
            </div>
          </button>

          {activeCard.courseId && isFlipped && (
            <div className="mt-3 flex justify-center">
              <Link
                to={`/course/${activeCard.courseId}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3C22A9] underline underline-offset-2 hover:text-[#2E1C2E]"
              >
                Przejdź do kursu: {activeCard.courseTitle || "Otwórz kurs"}
                <ExternalLink className="size-3" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>

        {/* Mastery Buttons */}
        <div className="mx-auto max-w-3xl space-y-3">
          {isFlipped ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => void handleRateCard(0)}
                className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-center transition hover:border-rose-300 hover:bg-rose-100 disabled:opacity-60"
              >
                <p className="text-sm font-extrabold text-rose-700">Jeszcze powtórzę</p>
                <p className="text-[11px] font-medium text-rose-700/80">Wróci do nauki</p>
              </button>

              <button
                type="button"
                disabled={isUpdating}
                onClick={() => void handleRateCard(1)}
                className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-center transition hover:border-amber-300 hover:bg-amber-100 disabled:opacity-60"
              >
                <p className="text-sm font-extrabold text-amber-800">Prawie umiem</p>
                <p className="text-[11px] font-medium text-amber-800/80">W trakcie utrwalania</p>
              </button>

              <button
                type="button"
                disabled={isUpdating}
                onClick={() => void handleRateCard(2)}
                className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-center transition hover:border-emerald-300 hover:bg-emerald-100 disabled:opacity-60"
              >
                <p className="text-sm font-extrabold text-emerald-700">Umiem!</p>
                <p className="text-[11px] font-medium text-emerald-700/80">Oznacz jako opanowaną</p>
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              <Button
                type="button"
                onClick={() => setIsFlipped(true)}
                className="gap-2 rounded-xl bg-[#3C22A9] px-6 text-white hover:bg-[#311b8d]"
              >
                <RotateCw className="size-4" aria-hidden="true" />
                Pokaż odpowiedź
              </Button>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={currentIndex === 0}
              onClick={handlePrev}
              className="gap-1 text-xs text-[#6B5A73]"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              Poprzednia
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={currentIndex + 1 >= deckCards.length}
              onClick={handleNext}
              className="gap-1 text-xs text-[#6B5A73]"
            >
              Następna
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="space-y-5 rounded-3xl border border-[#E6DDF5] bg-[#FAF7FC] p-5 shadow-sm sm:p-7">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label={t("notesHub.studyFilterAriaLabel")}
          className="inline-flex rounded-xl bg-white p-1 shadow-sm ring-1 ring-[#E6DDF5]"
        >
          <button
            type="button"
            onClick={() => handleFilterChange("all")}
            className={cn(
              "rounded-lg px-3.5 py-1.5 text-xs font-bold transition",
              filterMode === "all"
                ? "bg-[#3C22A9] text-white"
                : "text-[#6B5A73] hover:text-[#2E1C2E]",
            )}
          >
            Wszystkie ({flashcards.length})
          </button>
          <button
            type="button"
            onClick={() => handleFilterChange("review")}
            className={cn(
              "rounded-lg px-3.5 py-1.5 text-xs font-bold transition",
              filterMode === "review"
                ? "bg-[#3C22A9] text-white"
                : "text-[#6B5A73] hover:text-[#2E1C2E]",
            )}
          >
            Do powtórki ({totalToReviewCount})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={deckCards.length < 2}
            onClick={handleShuffle}
            className="gap-1.5 rounded-xl bg-white text-xs font-semibold"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Tasuj
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onExit}
            aria-label={t("notesHub.closeStudyModeAriaLabel")}
            className="gap-1.5 rounded-xl bg-white text-xs font-semibold"
          >
            <X className="size-3.5" aria-hidden="true" />
            Zakończ
          </Button>
        </div>
      </div>

      {isCompleted && renderCompleted()}
      {!isCompleted && deckCards.length === 0 && renderEmptyDeck()}
      {!isCompleted && deckCards.length > 0 && renderCardBody()}
    </section>
  );
}
