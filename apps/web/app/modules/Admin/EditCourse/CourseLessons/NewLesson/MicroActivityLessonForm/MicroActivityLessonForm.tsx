import {
  MICRO_ACTIVITY_META,
  MICRO_ACTIVITY_TYPES,
  validateMicroActivityConfig,
  type MicroActivityConfig,
  type MicroActivityType,
  type SupportedLanguages,
} from "@repo/shared";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCopy,
  Code2,
  Eye,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { useCreateBetaContentLesson } from "~/api/mutations/admin/useBetaCreateContentLesson";
import { useDeleteLesson } from "~/api/mutations/admin/useDeleteLesson";
import { useUpdateContentLesson } from "~/api/mutations/admin/useUpdateContentLesson";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { useToast } from "~/components/ui/use-toast";
import { cn } from "~/lib/utils";
import DeleteConfirmationModal from "~/modules/Admin/components/DeleteConfirmationModal";
import {
  ContentTypes,
  DeleteContentType,
  LessonType,
  type Chapter,
  type Lesson,
} from "~/modules/Admin/EditCourse/EditCourse.types";
import { MicroActivityPlayer } from "~/modules/Courses/Lesson/MicroActivity/MicroActivityPlayer";

import Breadcrumb from "../components/Breadcrumb";

type Props = {
  setContentTypeToDisplay: (contentTypeToDisplay: string) => void;
  chapterToEdit: Chapter | null;
  lessonToEdit: Lesson | null;
  baseLanguageLesson: Lesson | null;
  setSelectedLesson: (selectedLesson: Lesson | null) => void;
  language: SupportedLanguages;
};

type EditorTab = "visual" | "json" | "preview";

const ACTIVITY_ORDER: MicroActivityType[] = [
  MICRO_ACTIVITY_TYPES.STORY_DECK,
  MICRO_ACTIVITY_TYPES.DILEMMA_SWIPE,
  MICRO_ACTIVITY_TYPES.CHAT_SCENARIO,
  MICRO_ACTIVITY_TYPES.FACT_CHECK,
  MICRO_ACTIVITY_TYPES.DOCUMENT_AUDITOR,
  MICRO_ACTIVITY_TYPES.ERROR_HUNTER,
  MICRO_ACTIVITY_TYPES.CONNECTIONS_MATRIX,
  MICRO_ACTIVITY_TYPES.ALWAYS_SOMETIMES_NEVER,
];

export function MicroActivityLessonForm({
  setContentTypeToDisplay,
  chapterToEdit,
  lessonToEdit,
  baseLanguageLesson,
  setSelectedLesson,
  language,
}: Props) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { mutateAsync: createLesson, isPending: isCreating } = useCreateBetaContentLesson();
  const { mutateAsync: updateLesson, isPending: isUpdating } = useUpdateContentLesson();
  const { mutateAsync: deleteLesson } = useDeleteLesson();

  const initialConfig = useMemo<MicroActivityConfig>(() => {
    const existing = lessonToEdit?.microActivityConfig;
    if (existing && validateMicroActivityConfig(existing).valid) {
      return existing;
    }
    return MICRO_ACTIVITY_META[MICRO_ACTIVITY_TYPES.STORY_DECK].defaultConfig;
  }, [lessonToEdit]);

  const [title, setTitle] = useState(lessonToEdit?.title ?? "");
  const [description, setDescription] = useState(lessonToEdit?.description ?? "");
  const [config, setConfig] = useState<MicroActivityConfig>(initialConfig);
  const [jsonText, setJsonText] = useState(() => JSON.stringify(initialConfig, null, 2));
  const [jsonErrors, setJsonErrors] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<EditorTab>("visual");
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  useEffect(() => {
    if (lessonToEdit) {
      setTitle(lessonToEdit.title ?? "");
      setDescription(lessonToEdit.description ?? "");
      const valid =
        lessonToEdit.microActivityConfig &&
        validateMicroActivityConfig(lessonToEdit.microActivityConfig);
      if (valid && valid.valid && valid.data) {
        setConfig(valid.data);
        setJsonText(JSON.stringify(valid.data, null, 2));
        setJsonErrors([]);
      }
    }
  }, [lessonToEdit]);

  const activeMeta = MICRO_ACTIVITY_META[config.activityType];
  const validation = useMemo(() => validateMicroActivityConfig(config), [config]);

  const handleSelectFormat = (type: MicroActivityType) => {
    const tpl = MICRO_ACTIVITY_META[type].defaultConfig;
    setConfig(tpl);
    setJsonText(JSON.stringify(tpl, null, 2));
    setJsonErrors([]);
  };

  const handleApplyJson = () => {
    try {
      const parsed = JSON.parse(jsonText);
      const result = validateMicroActivityConfig(parsed);
      if (!result.valid || !result.data) {
        setJsonErrors(result.errors);
        return;
      }
      setConfig(result.data);
      setJsonErrors([]);
      toast({ description: "JSON poprawny — zaktualizowano podgląd." });
    } catch (err) {
      setJsonErrors([
        `Błąd składni JSON: ${err instanceof Error ? err.message : String(err)}`,
      ]);
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(activeMeta.byoAiPrompt);
      toast({
        description: `Skopiowano gotowy prompt dla formatu „${activeMeta.label}”.`,
      });
    } catch {
      toast({
        variant: "destructive",
        description: "Nie udało się skopiować do schowka.",
      });
    }
  };

  const handleQuickField = (field: "intro" | "subtitle" | "estimatedMinutes", value: string) => {
    setConfig((prev) => {
      const next = { ...prev } as Record<string, unknown>;
      if (field === "estimatedMinutes") {
        const parsed = Number(value);
        next.estimatedMinutes = Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : undefined;
      } else {
        next[field] = value;
      }
      const typed = next as MicroActivityConfig;
      setJsonText(JSON.stringify(typed, null, 2));
      return typed;
    });
  };

  const handleSave = async () => {
    if (!chapterToEdit) return;
    if (!title.trim()) {
      toast({ variant: "destructive", description: "Podaj tytuł lekcji." });
      return;
    }
    if (!validation.valid) {
      toast({
        variant: "destructive",
        description: `Popraw błędy konfiguracji: ${validation.errors[0]}`,
      });
      return;
    }

    try {
      if (lessonToEdit) {
        await updateLesson({
          lessonId: lessonToEdit.id,
          data: {
            title: title.trim(),
            description: description.trim() || activeMeta.tagline,
            type: LessonType.MICRO_ACTIVITY,
            language,
            microActivityConfig: config as unknown as Record<string, unknown>,
          },
        });
      } else {
        await createLesson({
          data: {
            title: title.trim(),
            description: description.trim() || activeMeta.tagline,
            type: LessonType.MICRO_ACTIVITY,
            chapterId: chapterToEdit.id,
            microActivityConfig: config as unknown as Record<string, unknown>,
          },
        });
      }
      setContentTypeToDisplay(ContentTypes.EMPTY);
    } catch (error) {
      console.error("Failed to save micro-activity lesson:", error);
    }
  };

  const handleDelete = async () => {
    if (!chapterToEdit?.id || !lessonToEdit?.id) return;
    await deleteLesson({ chapterId: chapterToEdit.id, lessonId: lessonToEdit.id });
    setIsDeleteOpen(false);
    setContentTypeToDisplay(ContentTypes.EMPTY);
  };

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
      <div className="flex flex-col gap-1">
        {!lessonToEdit && (
          <Breadcrumb
            lessonLabel="Mikroaktywność interaktywna"
            setContentTypeToDisplay={setContentTypeToDisplay}
            setSelectedLesson={setSelectedLesson}
          />
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="h5 text-neutral-950">
            {lessonToEdit ? `Edytuj mikroaktywność: ${lessonToEdit.title}` : "Nowa mikroaktywność"}
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#2E1C2E] px-3 py-1 text-xs font-semibold text-[#FFA6CC]">
            <Sparkles className="size-3.5" />
            Zero-Runtime-AI
          </span>
        </div>
      </div>

      {/* Title & Short Description */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="micro-title">Tytuł lekcji *</Label>
          <Input
            id="micro-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={baseLanguageLesson?.title || "np. Swipe: Twój pierwszy startup"}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="micro-desc">Krótki opis</Label>
          <Input
            id="micro-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="np. 8 dylematów decyzyjnych w 4 minuty"
          />
        </div>
      </div>

      {/* Format picker */}
      <div className="space-y-2">
        <Label>Wybierz format mikroaktywności (8 szablonów)</Label>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {ACTIVITY_ORDER.map((type) => {
            const meta = MICRO_ACTIVITY_META[type];
            const isActive = config.activityType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => handleSelectFormat(type)}
                className={cn(
                  "rounded-xl border p-3 text-left transition",
                  isActive
                    ? "border-[#6C5CFF] bg-[#6C5CFF]/10 ring-1 ring-[#6C5CFF]"
                    : "border-neutral-200 bg-neutral-50 hover:border-[#6C5CFF]/50",
                )}
              >
                <div className="text-xs font-bold text-[#2E1C2E]">{meta.shortLabel}</div>
                <div className="mt-0.5 line-clamp-2 text-[11px] text-neutral-600">
                  {meta.tagline}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3 tabs: Visual / JSON + BYO-AI / Live Mobile Preview */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-2">
          {[
            { id: "visual" as const, label: "Ustawienia & BYO-AI", icon: SlidersHorizontal },
            { id: "json" as const, label: "Edytor JSON + Walidator", icon: Code2 },
            { id: "preview" as const, label: "Podgląd mobilny", icon: Eye },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition",
                activeTab === tab.id
                  ? "bg-[#2E1C2E] text-white"
                  : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200",
              )}
            >
              <tab.icon className="size-3.5" />
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "visual" && (
          <div className="space-y-4 rounded-2xl border border-[#E9DDF0] bg-[#FAF6FA] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#2E1C2E]">{activeMeta.label}</h3>
                <p className="mt-0.5 text-xs text-[#5D4A62]">{activeMeta.description}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={handleCopyPrompt} className="gap-1.5">
                  <ClipboardCopy className="size-3.5" />
                  Kopiuj prompt AI
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleSelectFormat(config.activityType)}
                  className="gap-1.5"
                >
                  <RotateCcw className="size-3.5" />
                  Resetuj szablon
                </Button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1 sm:col-span-2">
                <Label className="text-xs">
                  {config.activityType === MICRO_ACTIVITY_TYPES.STORY_DECK
                    ? "Podtytuł talii"
                    : "Wprowadzenie dla ucznia"}
                </Label>
                <Input
                  value={
                    config.activityType === MICRO_ACTIVITY_TYPES.STORY_DECK
                      ? (config.subtitle ?? "")
                      : config.intro
                  }
                  onChange={(e) =>
                    handleQuickField(
                      config.activityType === MICRO_ACTIVITY_TYPES.STORY_DECK
                        ? "subtitle"
                        : "intro",
                      e.target.value,
                    )
                  }
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Czas (minuty)</Label>
                <Input
                  type="number"
                  min={1}
                  max={30}
                  value={config.estimatedMinutes ?? activeMeta.estimatedMinutes}
                  onChange={(e) => handleQuickField("estimatedMinutes", e.target.value)}
                />
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-[#6C5CFF]/40 bg-white p-4 text-xs text-[#433348]">
              <strong>Mostek „Bring Your Own AI”:</strong> Kliknij <em>„Kopiuj prompt AI”</em>,
              wklej prompt do swojego ChatGPT / Gemini / Claude z notatką lub tematem lekcji, a
              otrzymany JSON wklej w zakładce <em>„Edytor JSON + Walidator”</em>. Następnie przetestuj
              całość w zakładce <em>„Podgląd mobilny”</em>!
            </div>
          </div>
        )}

        {activeTab === "json" && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                {jsonErrors.length === 0 && validation.valid ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-800">
                    <CheckCircle2 className="size-3.5" />
                    Konfiguracja poprawna
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 font-semibold text-rose-800">
                    <AlertCircle className="size-3.5" />
                    Wykryto błędy walidacji
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={handleCopyPrompt} className="gap-1.5">
                  <ClipboardCopy className="size-3.5" />
                  Kopiuj prompt AI
                </Button>
                <Button type="button" size="sm" onClick={handleApplyJson}>
                  Zastosuj i sprawdź JSON
                </Button>
              </div>
            </div>
            <Textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={16}
              className="font-mono text-xs"
              spellCheck={false}
            />
            {jsonErrors.length > 0 && (
              <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900">
                <div className="font-bold">Błędy walidacji:</div>
                <ul className="mt-1 list-inside list-disc space-y-0.5">
                  {jsonErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === "preview" && (
          <div className="flex justify-center rounded-2xl border border-[#E9DDF0] bg-[#FAF6FA] p-4 sm:p-6">
            <div className="w-full max-w-[460px] rounded-[2rem] border-4 border-[#2E1C2E] bg-white p-4 shadow-lg">
              <MicroActivityPlayer config={config} isPreview />
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 pt-2">
        <Button
          type="button"
          onClick={handleSave}
          disabled={isCreating || isUpdating}
          className="bg-[#6C5CFF] text-white hover:bg-[#5A49F5]"
        >
          {isCreating || isUpdating
            ? "Zapisywanie..."
            : t("adminCourseView.curriculum.lesson.button.saveLesson")}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={
            lessonToEdit
              ? () => setIsDeleteOpen(true)
              : () => setContentTypeToDisplay(ContentTypes.EMPTY)
          }
          className="border-red-500 text-red-500 hover:bg-red-50"
        >
          {lessonToEdit ? t("common.button.delete") : t("common.button.cancel")}
        </Button>
      </div>

      <DeleteConfirmationModal
        open={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onDelete={handleDelete}
        contentType={DeleteContentType.CONTENT}
      />
    </div>
  );
}
