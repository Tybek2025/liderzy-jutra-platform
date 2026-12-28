import { AlertCircle, CheckCircle2, Flag, Loader2 } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { SocialApiError } from "~/modules/Social/social.api";

import { reportProject } from "../projects.api";
import { PROJECT_REPORT_REASONS } from "../projects.data";

import type { FormEvent } from "react";

type ProjectReportPanelProps = {
  projectId: string;
  onDone: (autoHidden: boolean) => void;
  onCancel: () => void;
};

export function ProjectReportPanel({ projectId, onDone, onCancel }: ProjectReportPanelProps) {
  const baseId = useId();
  const reasonId = `${baseId}-reason`;
  const detailsId = `${baseId}-details`;

  const [reason, setReason] = useState(PROJECT_REPORT_REASONS[0]);
  const [details, setDetails] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;

    const extra = details.trim();
    const fullReason = extra.length > 0 ? `${reason}: ${extra}` : reason;

    setPending(true);
    setError(null);
    try {
      const result = await reportProject(projectId, fullReason);
      setDone(true);
      onDone(Boolean(result.autoHidden));
    } catch (reportError) {
      setError(
        reportError instanceof SocialApiError
          ? reportError.message
          : "Nie udało się wysłać zgłoszenia. Spróbuj ponownie.",
      );
    } finally {
      setPending(false);
    }
  };

  if (done) {
    return (
      <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
        <span>Dziękujemy! Zgłoszenie trafiło do moderacji (DSA).</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50/60 p-4"
    >
      <div className="space-y-1.5">
        <label htmlFor={reasonId} className="block text-xs font-bold text-[#2E1C2E]">
          Powód zgłoszenia projektu
        </label>
        <select
          id={reasonId}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          className="flex h-10 w-full rounded-xl border border-[#E2D6E8] bg-white px-3 text-sm text-[#2E1C2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C5CFF]"
        >
          {PROJECT_REPORT_REASONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor={detailsId} className="block text-xs font-bold text-[#2E1C2E]">
          Dodatkowe informacje (opcjonalnie)
        </label>
        <Textarea
          id={detailsId}
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          rows={2}
          maxLength={300}
          className="rounded-xl border-[#E2D6E8] bg-white text-xs"
        />
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-medium text-rose-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="submit"
          size="sm"
          disabled={pending}
          className="gap-1.5 rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-700"
        >
          {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Flag className="size-3.5" />}
          <span>Wyślij zgłoszenie</span>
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
