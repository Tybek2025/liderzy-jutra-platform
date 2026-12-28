export const PENDING_PERSONA_STORAGE_KEY = "lj_selected_persona_v1";

export type PlatformPersonaSlug = "uczen" | "nauczyciel" | "rodzic";

export type VolunteerApplicationStatus = "pending" | "approved" | "rejected";

export type SystemRoleOption = "student" | "content_creator" | "admin";

export interface PlatformPersonaInfo {
  slug: PlatformPersonaSlug;
  name: string;
  description: string;
  colorHex: string;
}

export interface PlatformRoleSummary {
  slug: string;
  name: string;
  description: string;
  colorHex: string;
  isSystem: boolean;
  isSelectableAtAuth: boolean;
}

export interface CourseRoleTag {
  slug: string;
  name: string;
  colorHex: string;
}

export interface VolunteerApplicationRecord {
  id: string;
  userId?: string;
  applicant?: {
    firstName: string;
    lastName: string;
    email: string;
  };
  persona: string;
  motivation: string;
  courseTopicIdea: string;
  experience: string;
  availability: string;
  status: VolunteerApplicationStatus;
  adminNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface MyPlatformRolesResponse {
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isContentCreator: boolean;
  isVolunteer: boolean;
  systemRoleSlugs: string[];
  primaryPersona: PlatformPersonaSlug | null;
  canChangePersona?: boolean;
  directRoleSlugs: string[];
  groupRoleSlugs: string[];
  effectiveRoleSlugs: string[];
  roles: PlatformRoleSummary[];
  volunteerApplication: VolunteerApplicationRecord | null;
}

export interface SuperAdminOverviewUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  systemRoleSlugs: string[];
  platformRoleSlugs: string[];
  groupIds: string[];
  isSuperAdmin: boolean;
}

export interface SuperAdminOverviewGroup {
  id: string;
  name: string;
  memberCount?: number;
  roleSlugs: string[];
}

export interface SuperAdminOverviewCourse {
  id: string;
  title: string;
  status: string;
  targetRoleSlugs: string[];
}

export interface SuperAdminOverviewResponse {
  roles: PlatformRoleSummary[];
  groups: SuperAdminOverviewGroup[];
  courses: SuperAdminOverviewCourse[];
  users: SuperAdminOverviewUser[];
  volunteerApplications: VolunteerApplicationRecord[];
}

export interface SubmitVolunteerApplicationPayload {
  motivation: string;
  courseTopicIdea: string;
  experience: string;
  availability: string;
}

export interface CreateCustomRolePayload {
  name: string;
  description?: string;
  colorHex?: string;
}

export interface CreateAdminGroupPayload {
  name: string;
  roleSlugs?: string[];
}

export interface UpdateUserRolesPayload {
  systemRole?: SystemRoleOption;
  platformRoleSlugs?: string[];
  groupIds?: string[];
}

export const PLATFORM_PERSONA_OPTIONS: readonly PlatformPersonaInfo[] = [
  {
    slug: "uczen",
    name: "Uczeń",
    description: "Kursy, certyfikaty A4, fiszki 3D, projekty i społeczność",
    colorHex: "#6C5CFF",
  },
  {
    slug: "nauczyciel",
    name: "Nauczyciel",
    description: "Materiały do pracy z klasą, gotowe kursy i inspiracje",
    colorHex: "#0EA5E9",
  },
  {
    slug: "rodzic",
    name: "Rodzic",
    description: "Wsparcie rozwoju dziecka, dobrostan cyfrowy i bezpieczeństwo",
    colorHex: "#10B981",
  },
];

function isValidPersonaSlug(value: string | null): value is PlatformPersonaSlug {
  return value === "uczen" || value === "nauczyciel" || value === "rodzic";
}

export function savePendingPersona(persona: PlatformPersonaSlug): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(PENDING_PERSONA_STORAGE_KEY, persona);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function readPendingPersona(): PlatformPersonaSlug | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(PENDING_PERSONA_STORAGE_KEY);
    return isValidPersonaSlug(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function clearPendingPersona(): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(PENDING_PERSONA_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function getPersonaLabel(slug: string | null | undefined): string {
  const found = PLATFORM_PERSONA_OPTIONS.find((item) => item.slug === slug);
  return found ? found.name : "Uczeń";
}

interface ApiEnvelope<T> {
  data?: T;
  message?: string;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const errBody = (await response.json()) as { message?: string | string[] };
      if (typeof errBody.message === "string" && errBody.message.trim()) {
        errorMessage = errBody.message;
      } else if (Array.isArray(errBody.message) && errBody.message.length > 0) {
        errorMessage = errBody.message.join(", ");
      }
    } catch {
      // Fallback to HTTP status message.
    }
    throw new Error(errorMessage);
  }

  const body = (await response.json()) as ApiEnvelope<T>;
  if (body && typeof body === "object" && "data" in body && body.data !== undefined) {
    return body.data;
  }
  return body as T;
}

export async function fetchPublicPersonas(): Promise<PlatformPersonaInfo[]> {
  const data = await requestJson<{ personas: PlatformPersonaInfo[] }>(
    "/api/platform-roles/public-personas",
    { method: "GET" },
  );
  return data.personas ?? [];
}

export async function fetchMyPlatformRoles(): Promise<MyPlatformRolesResponse> {
  return requestJson<MyPlatformRolesResponse>("/api/platform-roles/me", {
    method: "GET",
  });
}

export async function updateMyPersona(
  persona: PlatformPersonaSlug,
): Promise<{ primaryPersona: PlatformPersonaSlug }> {
  return requestJson<{ primaryPersona: PlatformPersonaSlug }>("/api/platform-roles/me/persona", {
    method: "PUT",
    body: JSON.stringify({ persona }),
  });
}

export async function fetchCourseTargetRoleTags(): Promise<Record<string, CourseRoleTag[]>> {
  const data = await requestJson<{ courseTags: Record<string, CourseRoleTag[]> }>(
    "/api/platform-roles/course-tags",
    { method: "GET" },
  );
  return data.courseTags ?? {};
}

export async function submitVolunteerApplication(
  payload: SubmitVolunteerApplicationPayload,
): Promise<{ application: VolunteerApplicationRecord }> {
  return requestJson<{ application: VolunteerApplicationRecord }>(
    "/api/platform-roles/volunteer-applications",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function fetchMyVolunteerApplication(): Promise<{
  application: VolunteerApplicationRecord | null;
}> {
  return requestJson<{ application: VolunteerApplicationRecord | null }>(
    "/api/platform-roles/volunteer-applications/mine",
    { method: "GET" },
  );
}

export async function fetchSuperAdminOverview(): Promise<SuperAdminOverviewResponse> {
  return requestJson<SuperAdminOverviewResponse>("/api/platform-roles/super-admin/overview", {
    method: "GET",
  });
}

export async function createCustomRole(
  payload: CreateCustomRolePayload,
): Promise<{ role: PlatformRoleSummary }> {
  return requestJson<{ role: PlatformRoleSummary }>("/api/platform-roles/super-admin/roles", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deleteCustomRole(slug: string): Promise<{ deleted: boolean }> {
  return requestJson<{ deleted: boolean }>(
    `/api/platform-roles/super-admin/roles/${encodeURIComponent(slug)}`,
    { method: "DELETE" },
  );
}

export async function createAdminGroup(
  payload: CreateAdminGroupPayload,
): Promise<{ group: SuperAdminOverviewGroup }> {
  return requestJson<{ group: SuperAdminOverviewGroup }>(
    "/api/platform-roles/super-admin/groups",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function updateGroupRoles(
  groupId: string,
  roleSlugs: string[],
): Promise<{ groupId: string; roleSlugs: string[] }> {
  return requestJson<{ groupId: string; roleSlugs: string[] }>(
    `/api/platform-roles/super-admin/groups/${encodeURIComponent(groupId)}/roles`,
    {
      method: "PUT",
      body: JSON.stringify({ roleSlugs }),
    },
  );
}

export async function updateUserRoles(
  userId: string,
  payload: UpdateUserRolesPayload,
): Promise<{
  userId: string;
  systemRoleSlugs: string[];
  platformRoleSlugs: string[];
  groupIds: string[];
}> {
  return requestJson<{
    userId: string;
    systemRoleSlugs: string[];
    platformRoleSlugs: string[];
    groupIds: string[];
  }>(`/api/platform-roles/super-admin/users/${encodeURIComponent(userId)}/roles`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function updateCourseTargetRoles(
  courseId: string,
  roleSlugs: string[],
): Promise<{ courseId: string; targetRoleSlugs: string[] }> {
  return requestJson<{ courseId: string; targetRoleSlugs: string[] }>(
    `/api/platform-roles/super-admin/courses/${encodeURIComponent(courseId)}/target-roles`,
    {
      method: "PUT",
      body: JSON.stringify({ roleSlugs }),
    },
  );
}

export async function reviewVolunteerApplication(
  id: string,
  action: "approve" | "reject",
  note?: string,
): Promise<{ application: VolunteerApplicationRecord }> {
  return requestJson<{ application: VolunteerApplicationRecord }>(
    `/api/platform-roles/super-admin/volunteer-applications/${encodeURIComponent(id)}/review`,
    {
      method: "POST",
      body: JSON.stringify({ action, note }),
    },
  );
}
