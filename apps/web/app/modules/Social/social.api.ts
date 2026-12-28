export type SocialCategory = "ogolny" | "projekt" | "trasa" | "ekipa" | "sukces";
export type SocialFeedFilterCategory = "all" | SocialCategory;
export type SocialFeedMode = "for_you" | "latest";

export type SocialCategoryMeta = {
  id: string;
  label: string;
  shortLabel: string;
  badgeClass: string;
};

export const SOCIAL_CATEGORIES: readonly SocialCategoryMeta[] = [
  {
    id: "ogolny",
    label: "Ogólny",
    shortLabel: "Ogólny",
    badgeClass: "bg-[#F3EFFA] text-[#3C22A9] border-[#DDD3F5]",
  },
  {
    id: "projekt",
    label: "Projekt / Startup",
    shortLabel: "Projekt",
    badgeClass: "bg-[#EDE9FF] text-[#4C35DE] border-[#CBBFFF]",
  },
  {
    id: "trasa",
    label: "Trasa 2027",
    shortLabel: "Trasa 2027",
    badgeClass: "bg-[#FFF0F6] text-[#9E2A63] border-[#FFC8E0]",
  },
  {
    id: "ekipa",
    label: "Szukam ekipy",
    shortLabel: "Szukam ekipy",
    badgeClass: "bg-[#EBF7F4] text-[#0F6E56] border-[#B6E6D8]",
  },
  {
    id: "sukces",
    label: "Sukces / Certyfikat",
    shortLabel: "Sukces",
    badgeClass: "bg-[#FFF8E7] text-[#925800] border-[#F8DF9D]",
  },
];

const EXTRA_CATEGORY_META: readonly SocialCategoryMeta[] = [
  {
    id: "wizytowka",
    label: "Wizytówka Trasy",
    shortLabel: "Wizytówka",
    badgeClass: "bg-[#FFF0F6] text-[#9E2A63] border-[#FFC8E0]",
  },
  {
    id: "pytanie",
    label: "Pytanie",
    shortLabel: "Pytanie",
    badgeClass: "bg-[#EEF6FF] text-[#1D4ED8] border-[#BFDBFE]",
  },
  {
    id: "szukam-zespolu",
    label: "Szukam zespołu",
    shortLabel: "Szukam zespołu",
    badgeClass: "bg-[#EBF7F4] text-[#0F6E56] border-[#B6E6D8]",
  },
];

export const SOCIAL_REPORT_REASONS: readonly string[] = [
  "Wulgaryzmy / hejt",
  "Nieodpowiednie zdjęcie",
  "Spam",
];

export const STUDENT_COURSE_CATEGORIES: readonly string[] = [
  "Innowacyjność biznesowa",
  "Rozwój osobisty i mindset",
  "Wystąpienia publiczne",
  "Krytyczne myślenie",
];

export type CourseCoverOption = {
  key: string;
  label: string;
  subtitle: string;
};

export const STUDENT_COURSE_COVERS: readonly CourseCoverOption[] = [
  {
    key: "/course-covers/budowanie-modeli-biznesowych.jpg",
    label: "Modele biznesowe",
    subtitle: "Strategia i pomysł",
  },
  {
    key: "/course-covers/founders-starter.jpg",
    label: "Founders Starter",
    subtitle: "Startup od zera",
  },
  {
    key: "/course-covers/pitchowanie-startupu.jpg",
    label: "Pitchowanie",
    subtitle: "Prezentacja projektu",
  },
  {
    key: "/course-covers/wystapienia-ted.jpg",
    label: "Wystąpienia publiczne",
    subtitle: "Scena i głos",
  },
  {
    key: "/course-covers/growth-vs-fixed-mindset.jpg",
    label: "Growth Mindset",
    subtitle: "Rozwój i nawyki",
  },
  {
    key: "/course-covers/deep-focus-prokrastynacja.jpg",
    label: "Deep Focus",
    subtitle: "Koncentracja i czas",
  },
  {
    key: "/course-covers/zarzadzanie-stresem.jpg",
    label: "Zarządzanie stresem",
    subtitle: "Spokój i energia",
  },
];

export type SocialBadgeGuideItem = {
  id: string;
  label: string;
  description: string;
};

export const SOCIAL_BADGE_GUIDE: readonly SocialBadgeGuideItem[] = [
  {
    id: "first-post",
    label: "Pierwszy głos",
    description: "Opublikuj swój pierwszy post w społeczności.",
  },
  {
    id: "active-creator",
    label: "Aktywny twórca",
    description: "Zdobądź co najmniej 25 punktów aktywności.",
  },
  {
    id: "helpful-leader",
    label: "Pomocny lider",
    description: "Dodaj minimum 3 komentarze pod postami innych.",
  },
  {
    id: "community-star",
    label: "Głos społeczności",
    description: "Zbierz co najmniej 10 poleceń pod swoimi wpisami.",
  },
  {
    id: "peer-mentor",
    label: "Twórca kursów",
    description: "Stwórz kurs zatwierdzony przez administratora.",
  },
];

export const MAX_POST_IMAGE_BYTES = 4 * 1024 * 1024;
export const ALLOWED_POST_IMAGE_TYPES: readonly string[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export type SocialProfile = {
  userId: string;
  headline: string;
  bio: string;
  skills: string[];
  lookingFor: string;
  city: string;
  school: string;
  updatedAt: string;
};

export type SocialBadge = {
  id: string;
  label: string;
  description: string;
};

export type SocialStats = {
  postsCount: number;
  commentsCount: number;
  likesGiven: number;
  likesReceived: number;
  completedCoursesCount: number;
  approvedCoursesCount: number;
  trasaBadgesCount: number;
};

export type SocialTrasaBadge = {
  city: string;
  claimedAt: string;
};

export type SocialSummary = {
  profile: SocialProfile;
  activityScore: number;
  badges: SocialBadge[];
  stats: SocialStats;
  completedCoursesCount: number;
  canCreateCourse: boolean;
  trasaBadges: SocialTrasaBadge[];
};

export type SocialAuthorSummary = {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  headline: string;
  city: string;
  activityScore: number;
  badges: SocialBadge[];
};

export type SocialPost = {
  id: string;
  authorId: string;
  category: string;
  content: string;
  imageUrl: string | null;
  wizytowkaCity: string | null;
  status: string;
  reportsCount: number;
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
  createdAt: string;
  updatedAt: string;
  score: number;
  author: SocialAuthorSummary;
};

export type SocialComment = {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
    headline: string;
  };
};

export type SocialCreatedCourse = {
  submissionId: string;
  courseId: string | null;
  title: string;
  description: string;
  categoryName: string;
  coverKey: string;
  publishedAt: string;
};

export type SocialProfileProject = {
  id: string;
  title: string;
  oneLiner: string;
  projectType: string;
  stage: string;
  role: string;
  status: string;
  completedMilestones: number;
  totalMilestones: number;
};

export type SocialProfileDetail = {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
  };
  profile: SocialProfile;
  activityScore: number;
  badges: SocialBadge[];
  stats: SocialStats;
  trasaBadges: SocialTrasaBadge[];
  recentPosts: SocialPost[];
  createdCourses: SocialCreatedCourse[];
  projects?: SocialProfileProject[];
};

export type CourseEligibility = {
  eligible: boolean;
  completedCoursesCount: number;
  requiredCount: number;
};

export type CourseLessonDraft = {
  title: string;
  content: string;
};

export type CourseSubmissionStatus = "pending_review" | "approved" | "rejected";

export type CourseSubmission = {
  id: string;
  authorId: string;
  title: string;
  description: string;
  categoryName: string;
  estimatedMinutes: number;
  coverKey: string;
  lessons: CourseLessonDraft[];
  status: CourseSubmissionStatus;
  adminFeedback: string | null;
  publishedCourseId: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
  };
};

export type AdminPostReport = {
  reporterId: string;
  reason: string;
  createdAt: string;
};

export type AdminReportedPost = {
  id: string;
  authorId: string;
  category: string;
  content: string;
  imageUrl: string | null;
  status: string;
  reportsCount: number;
  createdAt: string;
  author: {
    id: string;
    firstName: string;
    lastName: string;
  };
  reports: AdminPostReport[];
};

export type AdminModerationData = {
  reportedPosts: AdminReportedPost[];
  courseSubmissions: CourseSubmission[];
};

export type AdminPostResolveAction = "restore" | "hide" | "delete";

export type UpdateSocialProfilePayload = {
  headline: string;
  bio: string;
  skills: string[];
  lookingFor: string;
  city: string;
  school: string;
};

export type CreateCourseSubmissionPayload = {
  title: string;
  description: string;
  categoryName: string;
  estimatedMinutes: number;
  coverKey: string;
  lessons: CourseLessonDraft[];
};

export class SocialApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "SocialApiError";
    this.status = status;
  }
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== "object") {
    return fallback;
  }

  const record = payload as Record<string, unknown>;
  const message = record.message;

  if (typeof message === "string" && message.trim().length > 0) {
    return message.trim();
  }

  if (Array.isArray(message)) {
    const joined = message
      .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
      .join(" ");
    if (joined.length > 0) {
      return joined;
    }
  }

  if (typeof record.error === "string" && record.error.trim().length > 0) {
    return record.error.trim();
  }

  return fallback;
}

export async function socialRequest<T>(
  path: string,
  options: RequestInit,
  fallbackError: string,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(path, {
      ...options,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new SocialApiError(
      "Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.",
      0,
    );
  }

  let json: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      json = await response.json();
    } catch {
      json = null;
    }
  }

  if (!response.ok) {
    throw new SocialApiError(extractErrorMessage(json, fallbackError), response.status);
  }

  const envelope = json as { data?: T } | null;
  if (envelope && typeof envelope === "object" && "data" in envelope && envelope.data !== undefined) {
    return envelope.data;
  }

  return json as T;
}

export function getCategoryMeta(category: string): SocialCategoryMeta {
  const found =
    SOCIAL_CATEGORIES.find((item) => item.id === category) ??
    EXTRA_CATEGORY_META.find((item) => item.id === category);
  if (found) {
    return found;
  }
  return SOCIAL_CATEGORIES[0];
}

const DEFAULT_BADGE_CLASS = "border-[#D4C7F8] bg-[#F3EFFF] text-[#3C22A9]";
const CO_FOUNDER_BADGE_CLASS = "border-[#F8DF9D] bg-[#FFF8E7] text-[#925800]";

export function getBadgeClass(badgeId: string): string {
  return badgeId === "co-founder" ? CO_FOUNDER_BADGE_CLASS : DEFAULT_BADGE_CLASS;
}

export function getSubmissionStatusMeta(status: CourseSubmissionStatus): {
  label: string;
  className: string;
} {
  if (status === "approved") {
    return {
      label: "Opublikowany! ✓",
      className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    };
  }

  if (status === "rejected") {
    return {
      label: "Odrzucony",
      className: "border-rose-200 bg-rose-50 text-rose-800",
    };
  }

  return {
    label: "Oczekuje na akceptację",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  };
}

export function getFullName(firstName?: string | null, lastName?: string | null): string {
  const full = `${firstName ?? ""} ${lastName ?? ""}`.trim();
  return full.length > 0 ? full : "Uczestnik Liderów Jutra";
}

export function getInitials(firstName?: string | null, lastName?: string | null): string {
  const first = (firstName ?? "").trim().charAt(0).toUpperCase();
  const last = (lastName ?? "").trim().charAt(0).toUpperCase();
  const combined = `${first}${last}`;
  return combined.length > 0 ? combined : "LJ";
}

export function formatSocialDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }

  const diffMs = Date.now() - parsed.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 1) {
    return "przed chwilą";
  }
  if (diffMinutes < 60) {
    return `${diffMinutes} min temu`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} godz. temu`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return `${diffDays} dni temu`;
  }

  return parsed.toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getEmptySocialProfile(userId = ""): SocialProfile {
  return {
    userId,
    headline: "",
    bio: "",
    skills: [],
    lookingFor: "",
    city: "",
    school: "",
    updatedAt: "",
  };
}

export async function fetchSocialMeSummary(): Promise<SocialSummary> {
  return socialRequest<SocialSummary>(
    "/api/social/me/summary",
    { method: "GET" },
    "Nie udało się pobrać podsumowania Twojego profilu społecznościowego.",
  );
}

export async function updateSocialMeProfile(
  payload: UpdateSocialProfilePayload,
): Promise<{ profile: SocialProfile }> {
  return socialRequest<{ profile: SocialProfile }>(
    "/api/social/me/profile",
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Nie udało się zapisać profilu społecznościowego.",
  );
}

export async function fetchSocialProfile(userId: string): Promise<SocialProfileDetail> {
  return socialRequest<SocialProfileDetail>(
    `/api/social/profiles/${encodeURIComponent(userId)}`,
    { method: "GET" },
    "Nie udało się wczytać profilu społecznościowego.",
  );
}

export async function fetchSocialPosts(params: {
  mode: SocialFeedMode;
  category: SocialFeedFilterCategory;
  limit?: number;
}): Promise<{ posts: SocialPost[] }> {
  const query = new URLSearchParams({
    mode: params.mode,
    category: params.category,
    limit: String(params.limit ?? 30),
  });

  return socialRequest<{ posts: SocialPost[] }>(
    `/api/social/posts?${query.toString()}`,
    { method: "GET" },
    "Nie udało się pobrać postów ze społeczności.",
  );
}

export async function createSocialPost(input: {
  content: string;
  category: SocialCategory;
  image?: File | null;
  wizytowkaCity?: string | null;
}): Promise<{ post: SocialPost }> {
  const formData = new FormData();
  formData.append("content", input.content);
  formData.append("category", input.category);

  if (input.image) {
    formData.append("image", input.image);
  }
  if (input.wizytowkaCity) {
    formData.append("wizytowkaCity", input.wizytowkaCity);
  }

  return socialRequest<{ post: SocialPost }>(
    "/api/social/posts",
    {
      method: "POST",
      body: formData,
    },
    "Nie udało się opublikować posta.",
  );
}

export async function toggleSocialPostLike(
  postId: string,
): Promise<{ liked: boolean; likesCount: number }> {
  return socialRequest<{ liked: boolean; likesCount: number }>(
    `/api/social/posts/${encodeURIComponent(postId)}/like`,
    { method: "POST" },
    "Nie udało się zaktualizować polecenia posta.",
  );
}

export async function fetchSocialPostComments(
  postId: string,
): Promise<{ comments: SocialComment[] }> {
  return socialRequest<{ comments: SocialComment[] }>(
    `/api/social/posts/${encodeURIComponent(postId)}/comments`,
    { method: "GET" },
    "Nie udało się pobrać komentarzy.",
  );
}

export async function createSocialPostComment(
  postId: string,
  content: string,
): Promise<{ comment: SocialComment }> {
  return socialRequest<{ comment: SocialComment }>(
    `/api/social/posts/${encodeURIComponent(postId)}/comments`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    },
    "Nie udało się dodać komentarza.",
  );
}

export async function reportSocialPost(
  postId: string,
  reason: string,
): Promise<{ reported: boolean; autoHidden: boolean }> {
  return socialRequest<{ reported: boolean; autoHidden: boolean }>(
    `/api/social/posts/${encodeURIComponent(postId)}/report`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    },
    "Nie udało się wysłać zgłoszenia.",
  );
}

export async function deleteSocialPost(postId: string): Promise<{ deleted: boolean }> {
  return socialRequest<{ deleted: boolean }>(
    `/api/social/posts/${encodeURIComponent(postId)}`,
    { method: "DELETE" },
    "Nie udało się usunąć posta.",
  );
}

export async function fetchCourseSubmissionEligibility(): Promise<CourseEligibility> {
  return socialRequest<CourseEligibility>(
    "/api/social/course-submissions/eligibility",
    { method: "GET" },
    "Nie udało się sprawdzić uprawnień do tworzenia kursów.",
  );
}

export async function fetchMyCourseSubmissions(): Promise<{ submissions: CourseSubmission[] }> {
  return socialRequest<{ submissions: CourseSubmission[] }>(
    "/api/social/course-submissions/mine",
    { method: "GET" },
    "Nie udało się pobrać listy zgłoszonych kursów.",
  );
}

export async function createCourseSubmission(
  payload: CreateCourseSubmissionPayload,
): Promise<{ submission: CourseSubmission }> {
  return socialRequest<{ submission: CourseSubmission }>(
    "/api/social/course-submissions",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    "Nie udało się wysłać kursu do akceptacji.",
  );
}

export async function fetchAdminModeration(): Promise<AdminModerationData> {
  return socialRequest<AdminModerationData>(
    "/api/social/admin/moderation",
    { method: "GET" },
    "Nie udało się pobrać kolejki moderacji.",
  );
}

export async function resolveAdminPost(
  postId: string,
  action: AdminPostResolveAction,
  reason?: string,
): Promise<{ status: string }> {
  return socialRequest<{ status: string }>(
    `/api/social/admin/posts/${encodeURIComponent(postId)}/resolve`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, reason: reason?.trim() || undefined }),
    },
    "Nie udało się wykonać akcji moderacyjnej na poście.",
  );
}

export async function reviewAdminCourseSubmission(
  submissionId: string,
  action: "approve" | "reject",
  feedback?: string,
): Promise<{ submission: CourseSubmission; publishedCourseId: string | null }> {
  return socialRequest<{ submission: CourseSubmission; publishedCourseId: string | null }>(
    `/api/social/admin/course-submissions/${encodeURIComponent(submissionId)}/review`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, feedback: feedback?.trim() || undefined }),
    },
    "Nie udało się zapisać decyzji dotyczącej kursu.",
  );
}
