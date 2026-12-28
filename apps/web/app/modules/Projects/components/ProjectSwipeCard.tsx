import { CheckCircle2, Rocket, SkipForward, Sparkles } from "lucide-react";
import { useState } from "react";

import { Button } from "~/components/ui/button";

import { ProjectApplyPanel } from "./ProjectApplyPanel";
import { ProjectMetaBadges, ProjectOwnerLine, ProjectRolesSlots } from "./ProjectCardParts";

import type { CofounderProject, ProjectApplication } from "../projects.api";

type ProjectSwipeCardProps = {
  project: CofounderProject;
  remaining: number;
  onSkip: () => void;
  onApplied: (projectId: string, application: ProjectApplication) => void;
};

export function ProjectSwipeCard({ project, remaining, onSkip, onApplied }: ProjectSwipeCardProps) {
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);

  const matchScore = Math.max(0, Math.min(99, Math.round(project.matchScore ?? 0)));
  const reasons = project.matchReasons ?? [];

  return (
    <article className="overflow-hidden rounded-3xl border border-[#E8DCE8] bg-white shadow-md">
      <div
        className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-white sm:px-7"
        style={{ background: "linear-gradient(135deg, #2E1C2E 0%, #3A2046 58%, #3C22A9 100%)" }}
      >
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FFA6CC]">
          <Rocket className="size-3.5" />
          <span>Szybki Match · jeszcze {remaining}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFA6CC] px-3.5 py-1.5 text-sm font-extrabold text-[#2E1C2E] shadow">
          <Sparkles className="size-4" />
          <span>{matchScore}% Match</span>
        </span>
      </div>

      <div className="space-y-4 p-5 sm:p-7">
        <div className="space-y-1.5">
          <h3 className="text-xl font-extrabold leading-tight text-[#2E1C2E] sm:text-2xl">
            {project.title}
          </h3>
          <p className="text-sm font-semibold text-[#4C35DE]">{project.oneLiner}</p>
        </div>

        {reasons.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {reasons.map((reason) => (
              <li
                key={reason}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800"
              >
                <CheckCircle2 className="size-3" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        )}

        <ProjectMetaBadges project={project} />

        <p className="line-clamp-4 whitespace-pre-wrap text-sm leading-relaxed text-[#4A374C]">
          {project.description}
        </p>

        <ProjectRolesSlots project={project} />
        <ProjectOwnerLine project={project} />

        {applied && (
          <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            <span>Zgłoszenie wysłane! Autor projektu zdecyduje, a Ty zobaczysz status w zakładce „Moja ekipa i zgłoszenia”.</span>
          </div>
        )}

        {applying && !applied && (
          <ProjectApplyPanel
            project={project}
            onCancel={() => setApplying(false)}
            onApplied={(application) => {
              setApplied(true);
              setApplying(false);
              onApplied(project.id, application);
            }}
          />
        )}

        {!applying && (
          <div className="flex flex-wrap items-center gap-3 border-t border-[#F1E8F5] pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onSkip}
              className="gap-1.5 rounded-xl border-[#E2D6E8] font-bold text-[#4A374C]"
            >
              <SkipForward className="size-4" />
              <span>Pomiń</span>
            </Button>
            {!applied && (
              <Button
                type="button"
                onClick={() => setApplying(true)}
                className="gap-1.5 rounded-xl bg-[#6C5CFF] font-extrabold text-white shadow-sm hover:bg-[#5947E6]"
              >
                <Rocket className="size-4" />
                <span>Chcę dołączyć!</span>
              </Button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
