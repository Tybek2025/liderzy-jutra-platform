import { Link } from "@remix-run/react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Loader2,
  MapPin,
  RefreshCw,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { SocialApiError, getFullName } from "~/modules/Social/social.api";

import {
  decideProjectApplication,
  fetchMyProjects,
  getApplicationCandidate,
  getMilestoneProgress,
  getProjectMilestones,
} from "../projects.api";
import { getProjectStageLabel, getProjectTypeLabel } from "../projects.data";

import { PersonAvatar } from "./PersonAvatar";
import { ProjectRoomPanel } from "./ProjectRoomPanel";

import type { CofounderProject, MyProjectsData, ProjectApplication } from "../projects.api";

type MyTeamTabProps = {
  currentUserId?: string;
  refreshKey: number;
};

const EMPTY_DATA: MyProjectsData = { ownedProjects: [], joinedProjects: [], myApplications: [] };

function statusLabel(status: string): string {
  if (status === "accepted") return "Przyjęty do ekipy";
  if (status === "rejected") return "Odrzucony";
  return "Oczekuje na decyzję";
}

type CandidateCardProps = {
  project: CofounderProject;
  application: ProjectApplication;
  onDecided: () => void;
};

function CandidateProofCard({ project, application, onDecided }: CandidateCardProps) {
  const candidate = getApplicationCandidate(application);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<"accept" | "reject" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const decide = async (action: "accept" | "reject") => {
    if (busy) return;
    setBusy(action);
    setError(null);
    try {
      await decideProjectApplication(project.id, application.id, { action, ownerNote: note });
      onDecided();
    } catch (decideError) {
      setError(
        decideError instanceof SocialApiError
          ? decideError.message
          : "Nie udało się zapisać decyzji.",
      );
    } finally {
      setBusy(null);
    }
  };

  const candidateId = candidate?.id ?? application.applicantId;
  const skills = (candidate?.skills ?? []).slice(0, 8);
  const trasaBadges = candidate?.trasaBadges ?? [];

  return (
    <article className="space-y-3 rounded-2xl border border-[#ECE2F0] bg-[#FCFAFD] p-4">
      <div className="flex items-start gap-3">
        <PersonAvatar
          firstName={candidate?.firstName}
          lastName={candidate?.lastName}
          avatarUrl={candidate?.avatarUrl}
        />
        <div className="min-w-0 flex-1">
          <Link
            to={`/profile/${encodeURIComponent(candidateId)}`}
            className="text-sm font-extrabold text-[#2E1C2E] hover:text-[#6C5CFF] hover:underline"
          >
            {getFullName(candidate?.firstName, candidate?.lastName)}
          </Link>
          {candidate?.headline && (
            <p className="line-clamp-2 text-xs text-[#5E4D66]">{candidate.headline}</p>
          )}
          <p className="mt-1 text-[11px] font-semibold text-[#6B5A73]">
            Do projektu: <span className="text-[#2E1C2E]">{project.title}</span> · rola:{" "}
            <span className="text-[#3C22A9]">{application.roleName}</span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
          <GraduationCap className="size-3" />
          <span>{candidate?.completedCoursesCount ?? 0} ukończonych kursów</span>
        </span>
        {trasaBadges.map((badge) => (
          <span
            key={badge.city}
            className="inline-flex items-center gap-1 rounded-full bg-[#2E1C2E] px-2.5 py-1 text-[11px] font-bold text-[#FFA6CC]"
          >
            <MapPin className="size-3" />
            <span>Trasa: {badge.city}</span>
          </span>
        ))}
        {skills.map((skill) => (
          <span
            key={skill}
            className="rounded-full border border-[#E2D6E8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2E1C2E]"
          >
            {skill}
          </span>
        ))}
      </div>

      <p className="whitespace-pre-wrap rounded-xl border border-[#EFE6F3] bg-white p-3 text-sm text-[#2E1C2E]">
        {application.pitchMessage}
      </p>

      <div className="space-y-2">
        <Input
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={200}
          placeholder="Opcjonalna notatka dla kandydata"
          className="rounded-xl border-[#E2D6E8] bg-white text-xs"
        />
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            disabled={busy !== null}
            onClick={() => void decide("accept")}
            className="gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
          >
            {busy === "accept" ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Check className="size-3.5" />
            )}
            <span>Akceptuj do ekipy</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy !== null}
            onClick={() => void decide("reject")}
            className="gap-1.5 rounded-xl border-rose-300 text-xs font-bold text-rose-700 hover:bg-rose-50"
          >
            <X className="size-3.5" />
            <span>Odrzuć</span>
          </Button>
        </div>
      </div>
    </article>
  );
}

export function MyTeamTab({ currentUserId, refreshKey }: MyTeamTabProps) {
  const [data, setData] = useState<MyProjectsData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openRoomId, setOpenRoomId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchMyProjects();
      setData({
        ownedProjects: result.ownedProjects ?? [],
        joinedProjects: result.joinedProjects ?? [],
        myApplications: result.myApplications ?? [],
      });
    } catch (loadError) {
      setError(
        loadError instanceof SocialApiError
          ? loadError.message
          : "Nie udało się pobrać Twoich projektów.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const incoming = data.ownedProjects.flatMap((project) =>
    (project.applications ?? [])
      .filter((application) => application.status === "pending")
      .map((application) => ({ project, application })),
  );

  const teams: { project: CofounderProject; isOwner: boolean }[] = [
    ...data.ownedProjects.map((project) => ({ project, isOwner: true })),
    ...data.joinedProjects.map((project) => ({ project, isOwner: false })),
  ];

  const pendingOwnApplications = data.myApplications.filter(
    (application) => application.status !== "accepted",
  );

  if (loading && teams.length === 0 && data.myApplications.length === 0) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-3xl border border-[#E8DCE8] bg-white p-10 text-sm text-[#6B5A73]">
        <Loader2 className="size-5 animate-spin text-[#6C5CFF]" />
        <span>Ładowanie Twojej ekipy...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void load()}
            className="ml-auto gap-1.5 rounded-xl"
          >
            <RefreshCw className="size-3.5" />
            <span>Spróbuj ponownie</span>
          </Button>
        </div>
      )}

      <section className="space-y-3 rounded-3xl border border-[#E8DCE8] bg-white p-5 shadow-sm sm:p-6">
        <h3 className="flex items-center gap-2 text-base font-extrabold text-[#2E1C2E]">
          <Users className="size-5 text-[#6C5CFF]" />
          <span>Zgłoszenia do Twoich projektów ({incoming.length})</span>
        </h3>
        {incoming.length === 0 && (
          <p className="rounded-2xl border border-dashed border-[#DFD2EA] bg-[#FAF6FA] p-5 text-center text-xs text-[#6B5A73]">
            Brak nowych zgłoszeń. Dodaj projekt albo opublikuj go na Feedzie, żeby przyciągnąć
            ekipę.
          </p>
        )}
        <div className="grid gap-3 lg:grid-cols-2">
          {incoming.map(({ project, application }) => (
            <CandidateProofCard
              key={application.id}
              project={project}
              application={application}
              onDecided={() => void load()}
            />
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-3xl border border-[#E8DCE8] bg-white p-5 shadow-sm sm:p-6">
        <h3 className="text-base font-extrabold text-[#2E1C2E]">
          Moje zespoły ({teams.length})
        </h3>
        {teams.length === 0 && (
          <p className="rounded-2xl border border-dashed border-[#DFD2EA] bg-[#FAF6FA] p-5 text-center text-xs text-[#6B5A73]">
            Nie masz jeszcze żadnego zespołu. Wypróbuj „Szybki Match” albo dodaj własny projekt.
          </p>
        )}
        <div className="space-y-4">
          {teams.map(({ project, isOwner }) => {
            const open = openRoomId === project.id;
            const progress = getMilestoneProgress(getProjectMilestones(project));
            const members = project.teamMembers ?? [];
            return (
              <article
                key={project.id}
                className="space-y-3 rounded-2xl border border-[#ECE2F0] bg-[#FCFAFD] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <h4 className="text-sm font-extrabold text-[#2E1C2E]">{project.title}</h4>
                    <p className="text-xs text-[#5E4D66]">{project.oneLiner}</p>
                    <p className="text-[11px] font-semibold text-[#6B5A73]">
                      {getProjectTypeLabel(project.projectType)} ·{" "}
                      {getProjectStageLabel(project.stage)} ·{" "}
                      {isOwner ? "Autor" : "Członek"} · {project.status}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#F3EFFF] px-2.5 py-1 text-[11px] font-bold text-[#3C22A9]">
                    {progress.done}/{progress.total} kamieni
                  </span>
                </div>

                {members.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {members.map((member) => (
                      <span
                        key={`${project.id}-${member.userId ?? member.id ?? member.firstName}`}
                        className="rounded-full border border-[#E2D6E8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2E1C2E]"
                      >
                        {getFullName(member.firstName, member.lastName)}
                      </span>
                    ))}
                  </div>
                )}

                <Button
                  type="button"
                  size="sm"
                  variant={open ? "outline" : "default"}
                  onClick={() => setOpenRoomId(open ? null : project.id)}
                  aria-expanded={open}
                  className={
                    open
                      ? "gap-1.5 rounded-xl border-[#D4C7F8] text-xs font-bold text-[#3C22A9]"
                      : "gap-1.5 rounded-xl bg-[#2E1C2E] text-xs font-bold text-white hover:bg-[#412541]"
                  }
                >
                  {open ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                  <span>{open ? "Zamknij Pokój Zespołu" : "Otwórz Pokój Zespołu"}</span>
                </Button>

                {open && (
                  <ProjectRoomPanel
                    project={project}
                    isOwner={isOwner}
                    currentUserId={currentUserId}
                    onChanged={() => void load()}
                  />
                )}
              </article>
            );
          })}
        </div>
      </section>

      {pendingOwnApplications.length > 0 && (
        <section className="space-y-3 rounded-3xl border border-[#E8DCE8] bg-white p-5 shadow-sm sm:p-6">
          <h3 className="text-base font-extrabold text-[#2E1C2E]">Moje zgłoszenia do projektów</h3>
          <ul className="space-y-2">
            {pendingOwnApplications.map((application) => (
              <li
                key={application.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#ECE2F0] bg-[#FCFAFD] px-4 py-3 text-xs"
              >
                <span className="font-bold text-[#2E1C2E]">
                  {application.project?.title ?? "Projekt"} · {application.roleName}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#6B5A73]">
                  <CheckCircle2 className="size-3.5 text-[#6C5CFF]" />
                  <span>{statusLabel(application.status)}</span>
                </span>
                {application.ownerNote && (
                  <span className="w-full text-[11px] italic text-[#6B5A73]">
                    Notatka autora: {application.ownerNote}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
