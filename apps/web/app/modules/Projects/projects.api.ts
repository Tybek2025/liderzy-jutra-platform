import { socialRequest } from "~/modules/Social/social.api";

import type { SocialBadge } from "~/modules/Social/social.api";

export type ProjectMilestone = {
  id: string;
  title: string;
  done: boolean;
};

export type ProjectTrasaBadge = {
  city: string;
  claimedAt?: string;
};

export type ProjectOwner = {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  headline?: string;
  completedCoursesCount?: number;
  badges?: SocialBadge[];
  trasaBadges?: ProjectTrasaBadge[];
};

export type ProjectTeamMember = {
  userId?: string;
  id?: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  roleName?: string;
  role?: string;
};

export type CandidateProof = {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  headline: string;
  bio?: string;
  skills: string[];
  city?: string;
  completedCoursesCount: number;
  trasaBadges: ProjectTrasaBadge[];
  postsCount?: number;
};

export type ProjectApplicationStatus = "pending" | "accepted" | "rejected" | string;

export type ProjectApplication = {
  id: string;
  projectId: string;
  applicantId: string;
  roleName: string;
  pitchMessage: string;
  status: ProjectApplicationStatus;
  ownerNote?: string | null;
  createdAt: string;
  applicant?: CandidateProof | null;
  candidate?: CandidateProof | null;
  project?: { id: string; title: string } | null;
};

export type CofounderProject = {
  id: string;
  ownerId: string;
  title: string;
  oneLiner: string;
  description: string;
  projectType: string;
  stage: string;
  rolesNeeded: string[];
  hoursPerWeek: string;
  mode: string;
  city: string;
  maxTeamSize: number;
  milestones?: ProjectMilestone[];
  milestonesJson?: ProjectMilestone[];
  status: string;
  reportsCount?: number;
  createdAt: string;
  owner?: ProjectOwner | null;
  teamMembers?: ProjectTeamMember[];
  myApplication?: ProjectApplication | null;
  matchScore?: number;
  matchReasons?: string[];
  applications?: ProjectApplication[];
};

export type ProjectChatMessage = {
  id: string;
  projectId?: string;
  authorId?: string;
  content: string;
  createdAt: string;
  author?: {
    id?: string;
    firstName?: string;
    lastName?: string;
    avatarUrl?: string | null;
  } | null;
};

export type MyProjectsData = {
  ownedProjects: CofounderProject[];
  joinedProjects: CofounderProject[];
  myApplications: ProjectApplication[];
};

export type AdminReportedProject = CofounderProject & {
  moderationReason?: string | null;
  reports?: { reporterId: string; reason: string; createdAt: string }[];
};

export type ProjectFilters = {
  role: string;
  type: string;
  mode: string;
  city: string;
};

export type CreateProjectPayload = {
  title: string;
  oneLiner: string;
  description: string;
  projectType: string;
  stage: string;
  rolesNeeded: string[];
  hoursPerWeek: string;
  mode: string;
  city: string;
  maxTeamSize: number;
  crossPostToFeed: boolean;
  acceptedRules: boolean;
};

export type ProjectStatusValue = "active" | "completed" | "archived";

export function getProjectMilestones(project: CofounderProject): ProjectMilestone[] {
  return project.milestones ?? project.milestonesJson ?? [];
}

export function getApplicationCandidate(application: ProjectApplication): CandidateProof | null {
  return application.applicant ?? application.candidate ?? null;
}

export function getMemberUserId(member: ProjectTeamMember): string {
  return member.userId ?? member.id ?? "";
}

export function getMilestoneProgress(milestones: ProjectMilestone[]): {
  done: number;
  total: number;
  percent: number;
} {
  const total = milestones.length;
  const done = milestones.filter((item) => item.done).length;
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

const jsonHeaders = { "Content-Type": "application/json" };

export async function fetchProjects(
  filters: ProjectFilters,
): Promise<{ projects: CofounderProject[] }> {
  const query = new URLSearchParams({
    role: filters.role,
    type: filters.type,
    mode: filters.mode,
    city: filters.city,
  });

  return socialRequest<{ projects: CofounderProject[] }>(
    `/api/projects?${query.toString()}`,
    { method: "GET" },
    "Nie udało się pobrać listy projektów.",
  );
}

export async function fetchMyProjects(): Promise<MyProjectsData> {
  return socialRequest<MyProjectsData>(
    "/api/projects/mine",
    { method: "GET" },
    "Nie udało się pobrać Twoich projektów i zgłoszeń.",
  );
}

export async function createProject(
  payload: CreateProjectPayload,
): Promise<{ project: CofounderProject }> {
  return socialRequest<{ project: CofounderProject }>(
    "/api/projects",
    { method: "POST", headers: jsonHeaders, body: JSON.stringify(payload) },
    "Nie udało się dodać projektu.",
  );
}

export async function applyToProject(
  projectId: string,
  payload: { roleName: string; pitchMessage: string },
): Promise<{ application: ProjectApplication }> {
  return socialRequest<{ application: ProjectApplication }>(
    `/api/projects/${encodeURIComponent(projectId)}/apply`,
    { method: "POST", headers: jsonHeaders, body: JSON.stringify(payload) },
    "Nie udało się wysłać zgłoszenia do projektu.",
  );
}

export async function decideProjectApplication(
  projectId: string,
  applicationId: string,
  payload: { action: "accept" | "reject"; ownerNote?: string },
): Promise<{ application: ProjectApplication }> {
  return socialRequest<{ application: ProjectApplication }>(
    `/api/projects/${encodeURIComponent(projectId)}/applications/${encodeURIComponent(applicationId)}/decide`,
    {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        action: payload.action,
        ownerNote: payload.ownerNote?.trim() || undefined,
      }),
    },
    "Nie udało się zapisać decyzji o zgłoszeniu.",
  );
}

export async function leaveProject(projectId: string): Promise<{ left: boolean }> {
  return socialRequest<{ left: boolean }>(
    `/api/projects/${encodeURIComponent(projectId)}/leave`,
    { method: "POST" },
    "Nie udało się opuścić projektu.",
  );
}

export async function toggleProjectMilestone(
  projectId: string,
  milestoneId: string,
  done: boolean,
): Promise<{ milestones: ProjectMilestone[] }> {
  return socialRequest<{ milestones: ProjectMilestone[] }>(
    `/api/projects/${encodeURIComponent(projectId)}/milestones/${encodeURIComponent(milestoneId)}`,
    { method: "PATCH", headers: jsonHeaders, body: JSON.stringify({ done }) },
    "Nie udało się zaktualizować kamienia milowego.",
  );
}

export async function updateProjectStatus(
  projectId: string,
  status: ProjectStatusValue,
): Promise<{ status: string }> {
  return socialRequest<{ status: string }>(
    `/api/projects/${encodeURIComponent(projectId)}/status`,
    { method: "PATCH", headers: jsonHeaders, body: JSON.stringify({ status }) },
    "Nie udało się zmienić statusu projektu.",
  );
}

export async function fetchProjectMessages(
  projectId: string,
): Promise<{ messages: ProjectChatMessage[] }> {
  return socialRequest<{ messages: ProjectChatMessage[] }>(
    `/api/projects/${encodeURIComponent(projectId)}/messages`,
    { method: "GET" },
    "Nie udało się pobrać wiadomości zespołu.",
  );
}

export async function postProjectMessage(
  projectId: string,
  content: string,
): Promise<{ message: ProjectChatMessage }> {
  return socialRequest<{ message: ProjectChatMessage }>(
    `/api/projects/${encodeURIComponent(projectId)}/messages`,
    { method: "POST", headers: jsonHeaders, body: JSON.stringify({ content }) },
    "Nie udało się wysłać wiadomości.",
  );
}

export async function reportProject(
  projectId: string,
  reason: string,
): Promise<{ reported: boolean; autoHidden: boolean }> {
  return socialRequest<{ reported: boolean; autoHidden: boolean }>(
    `/api/projects/${encodeURIComponent(projectId)}/report`,
    { method: "POST", headers: jsonHeaders, body: JSON.stringify({ reason }) },
    "Nie udało się wysłać zgłoszenia projektu.",
  );
}

export async function fetchAdminReportedProjects(): Promise<{
  reportedProjects: AdminReportedProject[];
}> {
  return socialRequest<{ reportedProjects: AdminReportedProject[] }>(
    "/api/projects/admin/moderation",
    { method: "GET" },
    "Nie udało się pobrać zgłoszonych projektów.",
  );
}

export async function resolveAdminProject(
  projectId: string,
  action: "restore" | "remove",
  reason?: string,
): Promise<{ status: string }> {
  return socialRequest<{ status: string }>(
    `/api/projects/admin/${encodeURIComponent(projectId)}/resolve`,
    {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ action, reason: reason?.trim() || undefined }),
    },
    "Nie udało się wykonać akcji moderacyjnej na projekcie.",
  );
}
