import { CalendarDays, Flame, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { cn } from "~/lib/utils";

import {
  buildLast30Days,
  computeCheckInStats,
  getTodayIsoDate,
} from "../projectStudio.data";

import type { FormEvent } from "react";
import type { CheckInEntry, CheckInMood } from "../projectStudio.data";

interface ContributionHeatmapProps {
  checkIns: CheckInEntry[];
  onAddCheckIn: (entry: CheckInEntry) => void;
  onDeleteCheckIn: (id: string) => void;
}

const MOOD_OPTIONS: Array<{ value: CheckInMood; label: string }> = [
  { value: "high", label: "Super tempo" },
  { value: "steady", label: "Równy rytm" },
  { value: "tired", label: "Mały krok" },
];

function getTileStyle(minutes: number): string {
  if (minutes <= 0) return "bg-[#F2EAF5] border-[#E5D7EC]";
  if (minutes <= 15) return "bg-[#C7BDFF] border-[#AFA2FF]";
  if (minutes <= 35) return "bg-[#6C5CFF] border-[#5947F5]";
  return "bg-[#2E1C2E] border-[#FFA6CC]";
}

export function ContributionHeatmap({
  checkIns,
  onAddCheckIn,
  onDeleteCheckIn,
}: ContributionHeatmapProps) {
  const [date, setDate] = useState<string>(getTodayIsoDate());
  const [note, setNote] = useState("");
  const [blocker, setBlocker] = useState("");
  const [minutes, setMinutes] = useState("20");
  const [mood, setMood] = useState<CheckInMood>("steady");

  const days = buildLast30Days();
  const stats = computeCheckInStats(checkIns);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) return;

    const parsedMinutes = Number(minutes);
    const safeMinutes =
      Number.isFinite(parsedMinutes) && parsedMinutes > 0
        ? Math.min(240, Math.round(parsedMinutes))
        : 15;

    onAddCheckIn({
      id: `checkin-${Date.now()}`,
      date: date || getTodayIsoDate(),
      note: trimmed,
      blocker: blocker.trim(),
      mood,
      minutes: safeMinutes,
    });

    setNote("");
    setBlocker("");
  };

  return (
    <div className="space-y-6">
      {/* Heatmap card */}
      <Card className="border-[#E9DDF0] bg-white">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg font-bold text-[#2E1C2E]">
                <CalendarDays className="size-5 text-[#6C5CFF]" />
                Heatmapa 30 dni postępu
              </CardTitle>
              <CardDescription className="text-[#5D4A62]">
                Każdy 2-minutowy check-in koloruje kolejny dzień i buduje dowód konsekwencji do
                Twojego Case Study.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFA6CC]/25 px-3 py-1 font-bold text-[#2E1C2E]">
                <Flame className="size-3.5 text-[#E86FA3]" />
                Streak: {stats.currentStreak} dni
              </span>
              <span className="rounded-full bg-[#6C5CFF]/10 px-3 py-1 font-semibold text-[#3C22A9]">
                {stats.activeDays}/30 dni aktywnych
              </span>
              <span className="rounded-full bg-[#FAF6FA] px-3 py-1 font-medium text-[#5D4A62]">
                {stats.totalMinutes} min łącznie
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div
            role="list"
            aria-label="Aktywność projektu z ostatnich 30 dni"
            className="grid grid-cols-6 gap-2 sm:grid-cols-10 md:grid-cols-[repeat(15,minmax(0,1fr))]"
          >
            {days.map((day) => {
              const dayMinutes = stats.minutesByDate[day] ?? 0;
              const shortLabel = day.slice(5);
              return (
                <div
                  key={day}
                  role="listitem"
                  aria-label={`${day}: ${dayMinutes} minut pracy nad projektem`}
                  className={cn(
                    "flex h-10 flex-col items-center justify-center rounded-lg border text-[10px] font-semibold transition-transform hover:scale-105",
                    getTileStyle(dayMinutes),
                    dayMinutes >= 16 ? "text-white" : "text-[#5D4A62]",
                  )}
                >
                  <span>{shortLabel.slice(3)}</span>
                  <span className="text-[9px] opacity-80">
                    {dayMinutes > 0 ? `${dayMinutes}m` : "·"}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5D4A62]">
            <span>Najstarszy dzień: {days[0]}</span>
            <div className="flex items-center gap-1.5">
              <span>Mniej</span>
              <span className="size-3 rounded border border-[#E5D7EC] bg-[#F2EAF5]" />
              <span className="size-3 rounded border border-[#AFA2FF] bg-[#C7BDFF]" />
              <span className="size-3 rounded border border-[#5947F5] bg-[#6C5CFF]" />
              <span className="size-3 rounded border border-[#FFA6CC] bg-[#2E1C2E]" />
              <span>Więcej</span>
            </div>
            <span>Dziś: {days[days.length - 1]}</span>
          </div>
        </CardContent>
      </Card>

      {/* Check-in form + log */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="border-[#E9DDF0] bg-white lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-[#2E1C2E]">
              Szybki check-in (2 min)
            </CardTitle>
            <CardDescription className="text-xs text-[#5D4A62]">
              Zapisz jedną rzecz, którą popchnąłeś/aś dziś do przodu.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="ci-date" className="text-xs font-semibold text-[#2E1C2E]">
                    Data
                  </Label>
                  <Input
                    id="ci-date"
                    type="date"
                    fieldSize="sm"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 bg-[#FAF6FA]"
                  />
                </div>
                <div>
                  <Label htmlFor="ci-minutes" className="text-xs font-semibold text-[#2E1C2E]">
                    Czas (min)
                  </Label>
                  <Input
                    id="ci-minutes"
                    type="number"
                    min={5}
                    max={240}
                    fieldSize="sm"
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                    className="mt-1 bg-[#FAF6FA]"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="ci-note" className="text-xs font-semibold text-[#2E1C2E]">
                  Co dziś popchnąłem/ęłam do przodu?
                </Label>
                <Textarea
                  id="ci-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="np. Przygotowaliśmy formularz zapisów i przetestowaliśmy go z 3 osobami."
                  className="mt-1 min-h-[80px] bg-[#FAF6FA] text-sm"
                />
              </div>

              <div>
                <Label htmlFor="ci-blocker" className="text-xs font-semibold text-[#2E1C2E]">
                  Co Cię blokuje? (opcjonalnie)
                </Label>
                <Input
                  id="ci-blocker"
                  fieldSize="sm"
                  value={blocker}
                  onChange={(e) => setBlocker(e.target.value)}
                  placeholder="np. Brakuje terminu spotkania z opiekunem"
                  className="mt-1 bg-[#FAF6FA]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {MOOD_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setMood(opt.value)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                      mood === opt.value
                        ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                        : "border-[#E9DDF0] bg-white text-[#5D4A62] hover:border-[#6C5CFF]",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <Button
                type="submit"
                disabled={!note.trim()}
                className="w-full gap-1.5 bg-[#2E1C2E] normal-case tracking-normal text-white hover:bg-[#3A2046]"
              >
                <Plus className="size-4" />
                Dodaj dzisiejszy check-in
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-[#E9DDF0] bg-white lg:col-span-7">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-[#2E1C2E]">
              Historia check-inów ({checkIns.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {checkIns.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D8C7E2] bg-[#FAF6FA] p-6 text-center text-sm text-[#5D4A62]">
                Dodaj swój pierwszy wpis, aby uruchomić 30-dniową heatmapę!
              </div>
            ) : (
              [...checkIns]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-[#E9DDF0] bg-[#FAF6FA] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-[#2E1C2E]">{entry.date}</span>
                        <span className="rounded-full bg-[#6C5CFF]/10 px-2 py-0.5 font-semibold text-[#3C22A9]">
                          {entry.minutes} min
                        </span>
                        <span className="rounded-full bg-white px-2 py-0.5 font-medium text-[#5D4A62]">
                          {entry.mood === "high"
                            ? "Super tempo"
                            : entry.mood === "steady"
                              ? "Równy rytm"
                              : "Mały krok"}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Usuń check-in z dnia ${entry.date}`}
                        onClick={() => onDeleteCheckIn(entry.id)}
                        className="size-7 text-[#7A6480] hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                    <p className="mt-2 text-sm text-[#2E1C2E]">{entry.note}</p>
                    {entry.blocker.trim().length > 0 && (
                      <p className="mt-1.5 text-xs text-[#7A3E65]">
                        <strong>Bloker:</strong> {entry.blocker}
                      </p>
                    )}
                  </div>
                ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
