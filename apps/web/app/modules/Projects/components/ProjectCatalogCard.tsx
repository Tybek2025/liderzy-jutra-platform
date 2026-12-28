import { CheckCircle2, Flag, Rocket } from "lucide-react";
import { useState } from "react";

import { Button } from "~/components/ui/button";

import { ProjectApplyPanel } from "./ProjectApplyPanel";
import { ProjectMetaBadges, ProjectOwnerLine, ProjectRolesSlots } from "./ProjectCardParts";
import { ProjectReportPanel } from "./ProjectReportPanel";

import type { CofounderProject, ProjectApplication } from "../projects.api";

type ProjectCatalogCardProps = {
  project: CofounderProject;
  isOwn: boolean;
  onApplied: (projectId: string, application: ProjectApplication) => void;
  onReported: (projectId: string, autoHidden: boolean) => void;
};

type PanelMode = "none" | "apply" | "report";

export function ProjectCatalogCard({
  project,
  isOwn,
  onApplied,
  onReported,
}: ProjectCatalogCardProps) {
  const [panel, setPanel] = useState<PanelMode>("none");
  const application = project.myApplication ?? null;
  const matchScore = Math.max(0, Math.min(99, Math.round(project.matchScore ?? 0)));

  const renderAction = () => {
    if (isOwn) {
      return (
        <span className="rounded-full bg-[#F3EFFF] px-3 py-1 text-[11px] font-bold text-[#3C22A9]">
          Twój projekt
        </span>
      );
    }
    if (application) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800">
          <CheckCircle2 className="size-3.5" />
          <span>Zgłoszenie: {application.status}</span>
        </span>
      );
    }
    return (
      <Button
        type="button"
        size="sm"
        onClick={() => setPanel("apply")}
        className="gap-1.5 rounded-xl bg-[#6C5CFF] text-xs font-bold text-white hover:bg-[#5947E6]"
      >
        <Rocket className="size-3.5" />
        <span>Chcę dołączyć</span>
      </Button>
    );
  };

  return (
    <article className="flex flex-col gap-3 rounded-3xl border border-[#E8DCE8] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h3 className="text-base font-extrabold leading-snug text-[#2E1C2E]">{project.title}</h3>
          <p className="text-xs font-semibold text-[#4C35DE]">{project.oneLiner}</p>
        </div>
        <span className="shrink-0 rounded-full bg-[#2E1C2E] px-2.5 py-1 text-[11px] font-extrabold text-[#FFA6CC]">
          {matchScore}%
        </span>
      </div>

      <ProjectMetaBadges project={project} />
      <p className="line-clamp-3 whitespace-pre-wrap text-xs leading-relaxed text-[#4A374C]">
        {project.description}
      </p>
      <ProjectRolesSlots project={project} />
      <ProjectOwnerLine project={project} />

      {panel === "apply" && (
        <ProjectApplyPanel
          project={project}
          onCancel={() => setPanel("none")}
          onApplied={(created) => {
            setPanel("none");
            onApplied(project.id, created);
          }}
        />
      )}

      {panel === "report" && (
        <ProjectReportPanel
          projectId={project.id}
          onCancel={() => setPanel("none")}
          onDone={(autoHidden) => onReported(project.id, autoHidden)}
        />
      )}

      {panel === "none" && (
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#F1E8F5] pt-3">
          {renderAction()}
          {!isOwn && (
            <button
              type="button"
              onClick={() => setPanel("report")}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#7D6C85] hover:bg-rose-50 hover:text-rose-700"
            >
              <Flag className="size-3.5" />
              <span>Zgłoś projekt</span>
            </button>
          )}
        </div>
      )}
    </article>
  );
}
