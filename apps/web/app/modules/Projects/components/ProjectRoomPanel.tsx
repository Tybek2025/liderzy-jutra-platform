import { Link } from "@remix-run/react";
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Flag,
  ListChecks,
  Loader2,
  LogOut,
  MessageSquare,
  Rocket,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";

import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { SocialApiError, formatSocialDate, getFullName } from "~/modules/Social/social.api";

import {
  fetchProjectMessages,
  getMilestoneProgress,
  getProjectMilestones,
  leaveProject,
  postProjectMessage,
  toggleProjectMilestone,
  updateProjectStatus,
} from "../projects.api";

import { ProjectReportPanel } from "./ProjectReportPanel";

import type { CofounderProject, ProjectChatMessage, ProjectMilestone } from "../projects.api";
import type { FormEvent } from "react";

type ProjectRoomPanelProps = {
  project: CofounderProject;
  isOwner: boolean;
  currentUserId?: string;
  onChanged: () => void;
};

const CHAT_MAX = 800;
const CHAT_POLL_MS = 20000;

export function ProjectRoomPanel({
  project,
  isOwner,
  currentUserId,
  onChanged,
}: ProjectRoomPanelProps) {
  const baseId = useId();
  const milestonesHeadingId = `${baseId}-milestones`;
  const chatHeadingId = `${baseId}-chat`;
  const composerId = `${baseId}-composer`;

  const [milestones, setMilestones] = useState<ProjectMilestone[]>(getProjectMilestones(project));
  const [milestoneBusy, setMilestoneBusy] = useState<string | null>(null);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [roomInfo, setRoomInfo] = useState<string | null>(null);

  const [messages, setMessages] = useState<ProjectChatMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [reporting, setReporting] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [statusBusy, setStatusBusy] = useState(false);

  const streamRef = useRef<HTMLDivElement | null>(null);

  const loadMessages = useCallback(async () => {
    try {
      const data = await fetchProjectMessages(project.id);
      setMessages(data.messages ?? []);
    } catch (error) {
      setChatError(
        error instanceof SocialApiError ? error.message : "Nie udało się pobrać wiadomości.",
      );
    } finally {
      setMessagesLoading(false);
    }
  }, [project.id]);

  useEffect(() => {
    void loadMessages();
    const timer = window.setInterval(() => void loadMessages(), CHAT_POLL_MS);
    return () => window.clearInterval(timer);
  }, [loadMessages]);

  useEffect(() => {
    const node = streamRef.current;
    if (node) {
      node.scrollTop = node.scrollHeight;
    }
  }, [messages.length]);

  const progress = getMilestoneProgress(milestones);

  const handleToggleMilestone = async (milestone: ProjectMilestone) => {
    if (milestoneBusy) return;
    setMilestoneBusy(milestone.id);
    setRoomError(null);
    try {
      const result = await toggleProjectMilestone(project.id, milestone.id, !milestone.done);
      setMilestones(result.milestones ?? milestones);
      onChanged();
    } catch (error) {
      setRoomError(
        error instanceof SocialApiError
          ? error.message
          : "Nie udało się zaktualizować kamienia milowego.",
      );
    } finally {
      setMilestoneBusy(null);
    }
  };

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = draft.trim();
    if (content.length === 0 || sending) return;

    setSending(true);
    setChatError(null);
    try {
      const result = await postProjectMessage(project.id, content);
      setMessages((prev) => [...prev, result.message]);
      setDraft("");
    } catch (error) {
      setChatError(
        error instanceof SocialApiError
          ? error.message
          : "Nie udało się wysłać wiadomości. Spróbuj ponownie.",
      );
    } finally {
      setSending(false);
    }
  };

  const handleLeave = async () => {
    if (leaving) return;
    setLeaving(true);
    setRoomError(null);
    try {
      await leaveProject(project.id);
      onChanged();
    } catch (error) {
      setRoomError(
        error instanceof SocialApiError ? error.message : "Nie udało się opuścić projektu.",
      );
      setLeaving(false);
    }
  };

  const handleOwnerStatus = async (status: "completed" | "archived") => {
    if (statusBusy) return;
    setStatusBusy(true);
    setRoomError(null);
    try {
      await updateProjectStatus(project.id, status);
      setRoomInfo(
        status === "completed"
          ? "Projekt oznaczony jako ukończony. Gratulacje!"
          : "Projekt został zarchiwizowany.",
      );
      onChanged();
    } catch (error) {
      setRoomError(
        error instanceof SocialApiError ? error.message : "Nie udało się zmienić statusu.",
      );
    } finally {
      setStatusBusy(false);
    }
  };

  const authorName = (message: ProjectChatMessage): string => {
    const first = message.author?.firstName;
    const last = message.author?.lastName;
    return getFullName(first, last);
  };

  const isMine = (message: ProjectChatMessage): boolean => {
    const authorId = message.authorId ?? message.author?.id;
    return Boolean(currentUserId && authorId === currentUserId);
  };

  const renderMessages = () => {
    if (messagesLoading) {
      return (
        <div className="flex items-center justify-center gap-2 py-6 text-xs text-[#6B5A73]">
          <Loader2 className="size-4 animate-spin text-[#6C5CFF]" />
          <span>Ładowanie wiadomości...</span>
        </div>
      );
    }
    if (messages.length === 0) {
      return (
        <p className="py-6 text-center text-xs text-[#6B5A73]">
          Brak wiadomości. Przywitaj zespół i ustalcie pierwszy krok!
        </p>
      );
    }
    return (
      <ul className="space-y-2.5">
        {messages.map((message) => (
          <li
            key={message.id}
            className={
              isMine(message)
                ? "ml-8 rounded-2xl rounded-tr-sm bg-[#6C5CFF] px-3.5 py-2 text-white"
                : "mr-8 rounded-2xl rounded-tl-sm border border-[#EFE6F3] bg-white px-3.5 py-2 text-[#2E1C2E]"
            }
          >
            <p className="text-[10px] font-bold opacity-80">
              {authorName(message)} · {formatSocialDate(message.createdAt)}
            </p>
            <p className="mt-0.5 whitespace-pre-wrap break-words text-sm">{message.content}</p>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="space-y-5 rounded-3xl border border-[#D4C7F8] bg-[#FAF8FF] p-4 sm:p-5">
      {roomError && (
        <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{roomError}</span>
        </div>
      )}
      {roomInfo && (
        <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span>{roomInfo}</span>
        </div>
      )}

      <section aria-labelledby={milestonesHeadingId} className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4
            id={milestonesHeadingId}
            className="flex items-center gap-2 text-sm font-extrabold text-[#2E1C2E]"
          >
            <ListChecks className="size-4 text-[#6C5CFF]" />
            <span>Kamienie milowe</span>
          </h4>
          <span className="text-xs font-bold text-[#3C22A9]">
            {progress.done}/{progress.total} · {progress.percent}%
          </span>
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E5DDFB]">
          <div
            className="h-full rounded-full bg-[#6C5CFF] transition-all"
            style={{ width: `${progress.percent}%` }}
          />
        </div>

        <ul className="space-y-1.5">
          {milestones.map((milestone) => (
            <li key={milestone.id}>
              <button
                type="button"
                onClick={() => void handleToggleMilestone(milestone)}
                disabled={milestoneBusy === milestone.id}
                aria-pressed={milestone.done}
                className={
                  milestone.done
                    ? "flex w-full items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-left text-sm font-semibold text-emerald-800"
                    : "flex w-full items-center gap-2.5 rounded-xl border border-[#E2D6E8] bg-white px-3 py-2 text-left text-sm font-semibold text-[#2E1C2E] transition hover:border-[#6C5CFF]"
                }
              >
                {milestone.done ? (
                  <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                ) : (
                  <Circle className="size-4 shrink-0 text-[#9E8CF7]" />
                )}
                <span className={milestone.done ? "line-through opacity-80" : ""}>
                  {milestone.title}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby={chatHeadingId} className="space-y-3">
        <h4
          id={chatHeadingId}
          className="flex items-center gap-2 text-sm font-extrabold text-[#2E1C2E]"
        >
          <MessageSquare className="size-4 text-[#6C5CFF]" />
          <span>Bezpieczny Czat Zespołu (tylko tekst)</span>
        </h4>

        <p className="flex items-start gap-2 rounded-xl border border-[#D4C7F8] bg-white px-3 py-2 text-[11px] font-medium text-[#3C22A9]">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-[#6C5CFF]" />
          <span>
            Czat tekstowy chroniony filtrem bezpieczeństwa — nie podawaj numeru telefonu ani
            adresu domowego.
          </span>
        </p>

        <div
          ref={streamRef}
          className="max-h-80 overflow-y-auto rounded-2xl border border-[#EFE6F3] bg-[#F6F2FB] p-3"
        >
          {renderMessages()}
        </div>

        <form onSubmit={(event) => void handleSend(event)} className="space-y-2">
          <label htmlFor={composerId} className="sr-only">
            Wiadomość do zespołu
          </label>
          <Textarea
            id={composerId}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              if (chatError) setChatError(null);
            }}
            rows={2}
            maxLength={CHAT_MAX}
            placeholder="Napisz do zespołu (tylko tekst, bez linków do danych prywatnych)..."
            className="rounded-xl border-[#E2D6E8] bg-white text-sm"
          />
          {chatError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{chatError}</span>
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#7D6C85]">
              {draft.length}/{CHAT_MAX}
            </span>
            <Button
              type="submit"
              size="sm"
              disabled={sending || draft.trim().length === 0}
              className="gap-1.5 rounded-xl bg-[#6C5CFF] text-xs font-bold text-white hover:bg-[#5947E6]"
            >
              {sending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Send className="size-3.5" />
              )}
              <span>Wyślij</span>
            </Button>
          </div>
        </form>
      </section>

      <Link
        to="/discord"
        className="flex items-center gap-3 rounded-2xl border border-[#6C5CFF]/30 p-4 text-white"
        style={{ background: "linear-gradient(135deg, #2E1C2E 0%, #3A2046 58%, #3C22A9 100%)" }}
      >
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FFA6CC] text-[#2E1C2E]">
          <Rocket className="size-5" />
        </div>
        <p className="text-xs font-semibold leading-relaxed text-[#F0E6F7]">
          Macie już prototyp? Skonsultujcie go na cotygodniowym 1h spotkaniu z mentorem na
          Discordzie!
        </p>
      </Link>

      {reporting && (
        <ProjectReportPanel
          projectId={project.id}
          onCancel={() => setReporting(false)}
          onDone={() => undefined}
        />
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-[#E5DDFB] pt-4">
        {!isOwner && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={leaving}
            onClick={() => void handleLeave()}
            className="gap-1.5 rounded-xl border-[#E2D6E8] text-xs font-bold text-[#4A374C]"
          >
            {leaving ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <LogOut className="size-3.5" />
            )}
            <span>Opuść projekt</span>
          </Button>
        )}
        {isOwner && project.status === "active" && (
          <>
            <Button
              type="button"
              size="sm"
              disabled={statusBusy}
              onClick={() => void handleOwnerStatus("completed")}
              className="gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <CheckCircle2 className="size-3.5" />
              <span>Oznacz jako ukończony</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={statusBusy}
              onClick={() => void handleOwnerStatus("archived")}
              className="rounded-xl border-[#E2D6E8] text-xs font-bold text-[#4A374C]"
            >
              Archiwizuj
            </Button>
          </>
        )}
        {!isOwner && !reporting && (
          <button
            type="button"
            onClick={() => setReporting(true)}
            className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#7D6C85] hover:bg-rose-50 hover:text-rose-700"
          >
            <Flag className="size-3.5" />
            <span>Zgłoś projekt</span>
          </button>
        )}
      </div>
    </div>
  );
}
