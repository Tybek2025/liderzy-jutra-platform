import { AlertCircle, Loader2, Rocket } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { SocialApiError } from "~/modules/Social/social.api";

import { createProject } from "../projects.api";
import {
  PROJECT_CITIES,
  PROJECT_HOURS,
  PROJECT_MAX_TEAM_SIZE,
  PROJECT_MIN_TEAM_SIZE,
  PROJECT_MODES,
  PROJECT_ONE_LINER_MAX,
  PROJECT_ROLES,
  PROJECT_STAGES,
  PROJECT_TYPES,
} from "../projects.data";

import type { CofounderProject } from "../projects.api";
import type { FormEvent } from "react";

type CreateProjectModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (project: CofounderProject) => void;
};

const SELECT_CLASS =
  "flex h-10 w-full rounded-xl border border-[#E2D6E8] bg-white px-3 text-sm text-[#2E1C2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C5CFF]";
const LABEL_CLASS = "block text-xs font-bold text-[#2E1C2E]";

const TEAM_SIZE_OPTIONS = Array.from(
  { length: PROJECT_MAX_TEAM_SIZE - PROJECT_MIN_TEAM_SIZE + 1 },
  (_, index) => PROJECT_MIN_TEAM_SIZE + index,
);

export function CreateProjectModal({ open, onOpenChange, onCreated }: CreateProjectModalProps) {
  const baseId = useId();
  const field = (name: string) => `${baseId}-${name}`;

  const [title, setTitle] = useState("");
  const [oneLiner, setOneLiner] = useState("");
  const [description, setDescription] = useState("");
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0].id);
  const [stage, setStage] = useState(PROJECT_STAGES[0].id);
  const [roles, setRoles] = useState<string[]>([]);
  const [hoursPerWeek, setHoursPerWeek] = useState(PROJECT_HOURS[1].id);
  const [mode, setMode] = useState(PROJECT_MODES[0].id);
  const [city, setCity] = useState(PROJECT_CITIES[0]);
  const [maxTeamSize, setMaxTeamSize] = useState(4);
  const [crossPostToFeed, setCrossPostToFeed] = useState(false);
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleRole = (role: string) => {
    setRoles((prev) => (prev.includes(role) ? prev.filter((item) => item !== role) : [...prev, role]));
  };

  const resetForm = () => {
    setTitle("");
    setOneLiner("");
    setDescription("");
    setRoles([]);
    setCrossPostToFeed(false);
    setAcceptedRules(false);
    setError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;

    const trimmedTitle = title.trim();
    const trimmedOneLiner = oneLiner.trim();
    const trimmedDescription = description.trim();

    if (trimmedTitle.length < 5) {
      setError("Tytuł projektu powinien mieć co najmniej 5 znaków.");
      return;
    }
    if (trimmedOneLiner.length < 10) {
      setError("Opisz projekt w 1 zdaniu (min. 10 znaków).");
      return;
    }
    if (trimmedDescription.length < 30) {
      setError("Dodaj opis projektu (min. 30 znaków): cel, plan i czego szukasz.");
      return;
    }
    if (roles.length === 0) {
      setError("Wybierz przynajmniej jedną poszukiwaną rolę.");
      return;
    }
    if (!acceptedRules) {
      setError("Potwierdź, że to bezpłatny projekt edukacyjny/społeczny i zaakceptuj Regulamin.");
      return;
    }

    setPending(true);
    setError(null);
    try {
      const result = await createProject({
        title: trimmedTitle,
        oneLiner: trimmedOneLiner,
        description: trimmedDescription,
        projectType,
        stage,
        rolesNeeded: roles,
        hoursPerWeek,
        mode,
        city: mode === "online" ? "" : city,
        maxTeamSize,
        crossPostToFeed,
        acceptedRules,
      });
      resetForm();
      onCreated(result.project);
      onOpenChange(false);
    } catch (createError) {
      setError(
        createError instanceof SocialApiError
          ? createError.message
          : "Nie udało się dodać projektu. Spróbuj ponownie.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-extrabold text-[#2E1C2E]">
            <Rocket className="size-5 text-[#6C5CFF]" />
            <span>Dodaj swój projekt</span>
          </DialogTitle>
          <DialogDescription>
            60 sekund i gotowe — opisz projekt, a system dopasuje do niego ekipę.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor={field("title")} className={LABEL_CLASS}>
              Tytuł projektu
            </label>
            <Input
              id={field("title")}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={80}
              placeholder="np. Aplikacja do wymiany książek w szkole"
              className="rounded-xl border-[#E2D6E8]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor={field("oneliner")} className={LABEL_CLASS}>
              Pitch w 1 zdaniu
            </label>
            <Input
              id={field("oneliner")}
              value={oneLiner}
              onChange={(event) => setOneLiner(event.target.value)}
              maxLength={PROJECT_ONE_LINER_MAX}
              placeholder="Co budujesz i dla kogo?"
              className="rounded-xl border-[#E2D6E8]"
            />
            <p className="text-[11px] text-[#6B5A73]">
              {oneLiner.length}/{PROJECT_ONE_LINER_MAX}
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor={field("description")} className={LABEL_CLASS}>
              Opis projektu
            </label>
            <Textarea
              id={field("description")}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              maxLength={1500}
              placeholder="Cel, plan na najbliższe tygodnie, czego szukasz w ekipie..."
              className="rounded-xl border-[#E2D6E8]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor={field("type")} className={LABEL_CLASS}>
                Typ projektu
              </label>
              <select
                id={field("type")}
                value={projectType}
                onChange={(event) => setProjectType(event.target.value)}
                className={SELECT_CLASS}
              >
                {PROJECT_TYPES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor={field("stage")} className={LABEL_CLASS}>
                Etap
              </label>
              <select
                id={field("stage")}
                value={stage}
                onChange={(event) => setStage(event.target.value)}
                className={SELECT_CLASS}
              >
                {PROJECT_STAGES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className={LABEL_CLASS}>Poszukiwane role (wybierz min. 1)</legend>
            <div className="flex flex-wrap gap-1.5">
              {PROJECT_ROLES.map((role) => {
                const selected = roles.includes(role);
                return (
                  <button
                    key={role}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleRole(role)}
                    className={
                      selected
                        ? "rounded-full bg-[#6C5CFF] px-3 py-1 text-[11px] font-bold text-white"
                        : "rounded-full border border-[#E2D6E8] bg-white px-3 py-1 text-[11px] font-semibold text-[#5E4D66] hover:border-[#6C5CFF]"
                    }
                  >
                    {role}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor={field("hours")} className={LABEL_CLASS}>
                Czas w tygodniu
              </label>
              <select
                id={field("hours")}
                value={hoursPerWeek}
                onChange={(event) => setHoursPerWeek(event.target.value)}
                className={SELECT_CLASS}
              >
                {PROJECT_HOURS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor={field("team")} className={LABEL_CLASS}>
                Maksymalna wielkość zespołu
              </label>
              <select
                id={field("team")}
                value={maxTeamSize}
                onChange={(event) => setMaxTeamSize(Number(event.target.value))}
                className={SELECT_CLASS}
              >
                {TEAM_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size} osoby
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor={field("mode")} className={LABEL_CLASS}>
                Tryb pracy
              </label>
              <select
                id={field("mode")}
                value={mode}
                onChange={(event) => setMode(event.target.value)}
                className={SELECT_CLASS}
              >
                {PROJECT_MODES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor={field("city")} className={LABEL_CLASS}>
                Miasto (Trasa 2027)
              </label>
              <select
                id={field("city")}
                value={city}
                onChange={(event) => setCity(event.target.value)}
                disabled={mode === "online"}
                className={SELECT_CLASS}
              >
                {PROJECT_CITIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-[#E8DCE8] bg-[#FAF6FA] p-4">
            <div className="flex items-start gap-2.5">
              <input
                id={field("crosspost")}
                type="checkbox"
                checked={crossPostToFeed}
                onChange={(event) => setCrossPostToFeed(event.target.checked)}
                className="mt-0.5 size-4 shrink-0 accent-[#6C5CFF]"
              />
              <label htmlFor={field("crosspost")} className="text-xs font-semibold text-[#2E1C2E]">
                Opublikuj ogłoszenie też na Feedzie Społeczności
              </label>
            </div>
            <div className="flex items-start gap-2.5">
              <input
                id={field("rules")}
                type="checkbox"
                checked={acceptedRules}
                onChange={(event) => setAcceptedRules(event.target.checked)}
                className="mt-0.5 size-4 shrink-0 accent-[#6C5CFF]"
              />
              <label htmlFor={field("rules")} className="text-xs font-semibold text-[#2E1C2E]">
                Potwierdzam, że to bezpłatny projekt edukacyjny/społeczny (nie oferta pracy,
                krypto ani MLM) i akceptuję Regulamin
              </label>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl border-[#E2D6E8]"
            >
              Anuluj
            </Button>
            <Button
              type="submit"
              disabled={pending || !acceptedRules}
              className="gap-1.5 rounded-xl bg-[#6C5CFF] font-bold text-white hover:bg-[#5947E6]"
            >
              {pending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Rocket className="size-4" />
              )}
              <span>{pending ? "Publikowanie..." : "Opublikuj projekt"}</span>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
