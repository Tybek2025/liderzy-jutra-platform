import { AlertCircle, Loader2, Send } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { SocialApiError } from "~/modules/Social/social.api";

import { applyToProject } from "../projects.api";

import type { CofounderProject, ProjectApplication } from "../projects.api";
import type { FormEvent } from "react";

type ProjectApplyPanelProps = {
  project: CofounderProject;
  onApplied: (application: ProjectApplication) => void;
  onCancel: () => void;
};

const FALLBACK_ROLE = "Członek zespołu";
const PITCH_MAX = 400;
const PITCH_MIN = 10;

export function ProjectApplyPanel({ project, onApplied, onCancel }: ProjectApplyPanelProps) {
  const baseId = useId();
  const roleId = `${baseId}-role`;
  const pitchId = `${baseId}-pitch`;
  const roles = project.rolesNeeded.length > 0 ? project.rolesNeeded : [FALLBACK_ROLE];

  const [roleName, setRoleName] = useState(roles[0]);
  const [pitch, setPitch] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;

    const trimmed = pitch.trim();
    if (trimmed.length < PITCH_MIN) {
      setError("Napisz 2 zdania: czym się zajmujesz i jak pomożesz projektowi.");
      return;
    }

    setPending(true);
    setError(null);
    try {
      const result = await applyToProject(project.id, { roleName, pitchMessage: trimmed });
      onApplied(result.application);
    } catch (applyError) {
      setError(
        applyError instanceof SocialApiError
          ? applyError.message
          : "Nie udało się wysłać zgłoszenia. Spróbuj ponownie.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      className="space-y-3 rounded-2xl border border-[#D4C7F8] bg-[#F5F2FF] p-4"
    >
      <p className="text-xs font-bold text-[#3C22A9]">
        Zgłoszenie w 15 sekund: wybierz rolę i napisz 2 zdania o sobie.
      </p>

      <div className="space-y-1.5">
        <label htmlFor={roleId} className="block text-xs font-bold text-[#2E1C2E]">
          Rola, w której chcesz pomóc
        </label>
        <select
          id={roleId}
          value={roleName}
          onChange={(event) => setRoleName(event.target.value)}
          className="flex h-10 w-full rounded-xl border border-[#E2D6E8] bg-white px-3 text-sm text-[#2E1C2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C5CFF]"
        >
          {roles.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor={pitchId} className="block text-xs font-bold text-[#2E1C2E]">
          Twój pitch (2 zdania)
        </label>
        <Textarea
          id={pitchId}
          value={pitch}
          onChange={(event) => setPitch(event.target.value)}
          rows={3}
          maxLength={PITCH_MAX}
          placeholder="Np. Uczę się Reacta i skończyłem kurs o pitchowaniu. Chętnie zrobię prototyp interfejsu."
          className="rounded-xl border-[#E2D6E8] bg-white text-sm"
        />
        <p className="text-[11px] text-[#6B5A73]">
          {pitch.length}/{PITCH_MAX} · Nie podawaj numeru telefonu ani adresu.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="submit"
          size="sm"
          disabled={pending}
          className="gap-1.5 rounded-xl bg-[#6C5CFF] text-xs font-bold text-white hover:bg-[#5947E6]"
        >
          {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
          <span>{pending ? "Wysyłanie..." : "Wyślij zgłoszenie"}</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="rounded-xl border-[#E2D6E8] text-xs font-semibold"
        >
          Anuluj
        </Button>
      </div>
    </form>
  );
}
