import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Folder,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Tag,
  Tags,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";

const SUPER_ADMIN_EMAIL = "tyberiusz.wylon@gmail.com";

const COLOR_PRESETS = [
  "#6C5CFF",
  "#0EA5E9",
  "#10B981",
  "#F59E0B",
  "#EC4899",
  "#EF4444",
  "#8B5CF6",
  "#14B8A6",
];

type PlatformRole = {
  slug: string;
  name: string;
  description: string;
  colorHex: string;
  isSystem: boolean;
  isSelectableAtAuth: boolean;
};

type PlatformGroup = {
  id: string;
  name: string;
  memberCount: number;
  roleSlugs: string[];
};

type PlatformCourse = {
  id: string;
  title: string;
  status: string;
  targetRoleSlugs: string[];
};

type PlatformUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  systemRoleSlugs: string[];
  platformRoleSlugs: string[];
  groupIds: string[];
};

type VolunteerApplication = {
  id: string;
  userId: string;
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
  status: "pending" | "approved" | "rejected" | string;
  adminNote: string | null;
  createdAt: string;
};

type SuperAdminOverview = {
  roles: PlatformRole[];
  groups: PlatformGroup[];
  courses: PlatformCourse[];
  users: PlatformUser[];
  volunteerApplications: VolunteerApplication[];
};

type SubSection = "volunteers" | "roles_groups" | "course_tags" | "users";
type SystemRoleOption = "student" | "content_creator" | "admin";

type UserDraft = {
  systemRole: SystemRoleOption;
  platformRoleSlugs: string[];
  groupIds: string[];
};

async function platformRolesFetch<T>(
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
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new Error("Brak polaczenia z serwerem. Sprobuj ponownie.");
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
    const record = json && typeof json === "object" ? (json as Record<string, unknown>) : null;
    const msg = record?.message;
    if (typeof msg === "string" && msg.trim().length > 0) {
      throw new Error(msg.trim());
    }
    if (Array.isArray(msg)) {
      const joined = msg.filter((item): item is string => typeof item === "string").join(" ");
      if (joined.trim().length > 0) {
        throw new Error(joined.trim());
      }
    }
    throw new Error(fallbackError);
  }

  if (json && typeof json === "object" && "data" in (json as Record<string, unknown>)) {
    const envelope = json as { data?: T };
    if (envelope.data !== undefined) {
      return envelope.data;
    }
  }

  return json as T;
}

const formatDatePl = (iso: string): string => {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getPrimarySystemRole = (slugs: string[]): SystemRoleOption => {
  if (slugs.includes("admin")) return "admin";
  if (slugs.includes("content_creator")) return "content_creator";
  return "student";
};

const getApplicationStatusMeta = (status: string): { label: string; className: string } => {
  if (status === "approved") {
    return {
      label: "Przyznano Volunteer",
      className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    };
  }
  if (status === "rejected") {
    return {
      label: "Odrzucono",
      className: "border-rose-200 bg-rose-50 text-rose-800",
    };
  }
  return {
    label: "Oczekuje na decyzje",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  };
};

const getCourseStatusLabel = (status: string): string => {
  if (status === "published") return "Opublikowany";
  if (status === "private") return "Prywatny";
  return "Szkic";
};

const getPersonaLabel = (persona: string, roles: PlatformRole[]): string => {
  const matched = roles.find((role) => role.slug === persona);
  if (matched) return matched.name;
  if (persona === "nauczyciel") return "Nauczyciel";
  if (persona === "rodzic") return "Rodzic";
  return "Uczen";
};

const toggleStringInList = (list: string[], value: string): string[] => {
  if (list.includes(value)) {
    return list.filter((item) => item !== value);
  }
  return [...list, value];
};

const safeHex = (hex: string | undefined): string => {
  if (!hex || !/^#[0-9a-fA-F]{3,8}$/.test(hex.trim())) {
    return "#6C5CFF";
  }
  return hex.trim();
};

export function SuperAdminRolesPanel() {
  const [activeSection, setActiveSection] = useState<SubSection>("volunteers");
  const [overview, setOverview] = useState<SuperAdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(
    null,
  );

  // Volunteer review state
  const [appNotes, setAppNotes] = useState<Record<string, string>>({});
  const [reviewingAppId, setReviewingAppId] = useState<string | null>(null);

  // Custom role form state
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDescription, setNewRoleDescription] = useState("");
  const [newRoleColor, setNewRoleColor] = useState(COLOR_PRESETS[0]);
  const [creatingRole, setCreatingRole] = useState(false);
  const [deletingRoleSlug, setDeletingRoleSlug] = useState<string | null>(null);

  // Group form + role drafts
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupRoleSlugs, setNewGroupRoleSlugs] = useState<string[]>([]);
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [groupRoleDrafts, setGroupRoleDrafts] = useState<Record<string, string[]>>({});
  const [savingGroupId, setSavingGroupId] = useState<string | null>(null);

  // Course target-roles drafts
  const [courseSearch, setCourseSearch] = useState("");
  const [courseRoleDrafts, setCourseRoleDrafts] = useState<Record<string, string[]>>({});
  const [savingCourseId, setSavingCourseId] = useState<string | null>(null);

  // Users search + drafts
  const [userSearch, setUserSearch] = useState("");
  const [userDrafts, setUserDrafts] = useState<Record<string, UserDraft>>({});
  const [savingUserId, setSavingUserId] = useState<string | null>(null);

  const showSuccess = (text: string) => setFeedback({ kind: "success", text });
  const showError = (text: string) => setFeedback({ kind: "error", text });

  const hydrateDrafts = useCallback((data: SuperAdminOverview) => {
    const nextGroupDrafts: Record<string, string[]> = {};
    for (const group of data.groups) {
      nextGroupDrafts[group.id] = [...group.roleSlugs];
    }
    setGroupRoleDrafts(nextGroupDrafts);

    const nextCourseDrafts: Record<string, string[]> = {};
    for (const course of data.courses) {
      nextCourseDrafts[course.id] = [...course.targetRoleSlugs];
    }
    setCourseRoleDrafts(nextCourseDrafts);

    const nextUserDrafts: Record<string, UserDraft> = {};
    for (const user of data.users) {
      nextUserDrafts[user.id] = {
        systemRole: getPrimarySystemRole(user.systemRoleSlugs),
        platformRoleSlugs: [...user.platformRoleSlugs],
        groupIds: [...user.groupIds],
      };
    }
    setUserDrafts(nextUserDrafts);

    setAppNotes((prev) => {
      const next = { ...prev };
      for (const app of data.volunteerApplications) {
        if (next[app.id] === undefined && app.adminNote) {
          next[app.id] = app.adminNote;
        }
      }
      return next;
    });
  }, []);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await platformRolesFetch<SuperAdminOverview>(
        "/api/platform-roles/super-admin/overview",
        { method: "GET" },
        "Nie udalo sie pobrac panelu Super Admina.",
      );
      const normalized: SuperAdminOverview = {
        roles: data.roles ?? [],
        groups: data.groups ?? [],
        courses: data.courses ?? [],
        users: data.users ?? [],
        volunteerApplications: data.volunteerApplications ?? [],
      };
      setOverview(normalized);
      hydrateDrafts(normalized);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Nie udalo sie pobrac danych.");
    } finally {
      setLoading(false);
    }
  }, [hydrateDrafts]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const roles = useMemo(() => overview?.roles ?? [], [overview]);
  const groups = useMemo(() => overview?.groups ?? [], [overview]);
  const courses = useMemo(() => overview?.courses ?? [], [overview]);
  const users = useMemo(() => overview?.users ?? [], [overview]);
  const volunteerApplications = useMemo(
    () => overview?.volunteerApplications ?? [],
    [overview],
  );

  const pendingVolunteersCount = useMemo(
    () => volunteerApplications.filter((app) => app.status === "pending").length,
    [volunteerApplications],
  );

  const filteredCourses = useMemo(() => {
    const query = courseSearch.trim().toLowerCase();
    if (!query) return courses;
    return courses.filter((course) => course.title.toLowerCase().includes(query));
  }, [courseSearch, courses]);

  const filteredUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase();
    if (!query) return users;
    return users.filter((user) => {
      const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
      return fullName.includes(query) || user.email.toLowerCase().includes(query);
    });
  }, [userSearch, users]);

  const handleReviewApplication = async (
    applicationId: string,
    action: "approve" | "reject",
  ) => {
    if (reviewingAppId) return;
    setReviewingAppId(applicationId);
    setFeedback(null);
    try {
      const note = (appNotes[applicationId] ?? "").trim();
      await platformRolesFetch(
        `/api/platform-roles/super-admin/volunteer-applications/${encodeURIComponent(applicationId)}/review`,
        {
          method: "POST",
          body: JSON.stringify({
            action,
            note: note.length > 0 ? note : undefined,
          }),
        },
        "Nie udalo sie zapisac decyzji o wniosku.",
      );
      showSuccess(
        action === "approve"
          ? "Przyznano range Volunteer! Uzytkownik moze juz tworzyc kursy."
          : "Wniosek zostal odrzucony.",
      );
      await loadOverview();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Nie udalo sie ocenic wniosku.");
    } finally {
      setReviewingAppId(null);
    }
  };

  const handleCreateRole = async () => {
    const name = newRoleName.trim();
    if (name.length < 2) {
      showError("Nazwa roli musi miec co najmniej 2 znaki.");
      return;
    }
    setCreatingRole(true);
    setFeedback(null);
    try {
      await platformRolesFetch(
        "/api/platform-roles/super-admin/roles",
        {
          method: "POST",
          body: JSON.stringify({
            name,
            description: newRoleDescription.trim(),
            colorHex: safeHex(newRoleColor),
          }),
        },
        "Nie udalo sie utworzyc roli.",
      );
      setNewRoleName("");
      setNewRoleDescription("");
      setNewRoleColor(COLOR_PRESETS[0]);
      showSuccess(`Utworzono nowa role "${name}".`);
      await loadOverview();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Nie udalo sie utworzyc roli.");
    } finally {
      setCreatingRole(false);
    }
  };

  const handleDeleteRole = async (slug: string, name: string) => {
    if (deletingRoleSlug) return;
    setDeletingRoleSlug(slug);
    setFeedback(null);
    try {
      await platformRolesFetch(
        `/api/platform-roles/super-admin/roles/${encodeURIComponent(slug)}`,
        { method: "DELETE" },
        "Nie udalo sie usunac roli.",
      );
      showSuccess(`Usunieto role "${name}".`);
      await loadOverview();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Nie udalo sie usunac roli.");
    } finally {
      setDeletingRoleSlug(null);
    }
  };

  const handleCreateGroup = async () => {
    const name = newGroupName.trim();
    if (name.length < 2) {
      showError("Nazwa grupy musi miec co najmniej 2 znaki.");
      return;
    }
    setCreatingGroup(true);
    setFeedback(null);
    try {
      await platformRolesFetch(
        "/api/platform-roles/super-admin/groups",
        {
          method: "POST",
          body: JSON.stringify({
            name,
            roleSlugs: newGroupRoleSlugs,
          }),
        },
        "Nie udalo sie utworzyc grupy.",
      );
      setNewGroupName("");
      setNewGroupRoleSlugs([]);
      showSuccess(`Utworzono grupe "${name}".`);
      await loadOverview();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Nie udalo sie utworzyc grupy.");
    } finally {
      setCreatingGroup(false);
    }
  };

  const handleSaveGroupRoles = async (groupId: string, groupName: string) => {
    if (savingGroupId) return;
    setSavingGroupId(groupId);
    setFeedback(null);
    try {
      const roleSlugs = groupRoleDrafts[groupId] ?? [];
      await platformRolesFetch(
        `/api/platform-roles/super-admin/groups/${encodeURIComponent(groupId)}/roles`,
        {
          method: "PUT",
          body: JSON.stringify({ roleSlugs }),
        },
        "Nie udalo sie zapisac rol grupy.",
      );
      showSuccess(`Zapisano role dla grupy "${groupName}".`);
      await loadOverview();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Nie udalo sie zapisac rol grupy.");
    } finally {
      setSavingGroupId(null);
    }
  };

  const handleSaveCourseTags = async (courseId: string, courseTitle: string) => {
    if (savingCourseId) return;
    setSavingCourseId(courseId);
    setFeedback(null);
    try {
      const roleSlugs = courseRoleDrafts[courseId] ?? [];
      await platformRolesFetch(
        `/api/platform-roles/super-admin/courses/${encodeURIComponent(courseId)}/target-roles`,
        {
          method: "PUT",
          body: JSON.stringify({ roleSlugs }),
        },
        "Nie udalo sie zapisac etykiet kursu.",
      );
      showSuccess(
        roleSlugs.length === 0
          ? `Kurs "${courseTitle}" jest teraz widoczny dla wszystkich.`
          : `Zapisano etykiety widocznosci dla kursu "${courseTitle}".`,
      );
      await loadOverview();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Nie udalo sie zapisac etykiet kursu.");
    } finally {
      setSavingCourseId(null);
    }
  };

  const handleSaveUserRoles = async (user: PlatformUser) => {
    if (savingUserId) return;
    const draft = userDrafts[user.id];
    if (!draft) return;

    const isOwner = user.email.trim().toLowerCase() === SUPER_ADMIN_EMAIL;
    setSavingUserId(user.id);
    setFeedback(null);
    try {
      await platformRolesFetch(
        `/api/platform-roles/super-admin/users/${encodeURIComponent(user.id)}/roles`,
        {
          method: "PUT",
          body: JSON.stringify({
            systemRole: isOwner ? "admin" : draft.systemRole,
            platformRoleSlugs: draft.platformRoleSlugs,
            groupIds: draft.groupIds,
          }),
        },
        "Nie udalo sie zapisac uprawnien uzytkownika.",
      );
      const displayName = `${user.firstName} ${user.lastName}`.trim() || user.email;
      showSuccess(`Zapisano role i grupy dla ${displayName}.`);
      await loadOverview();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Nie udalo sie zapisac uprawnien.");
    } finally {
      setSavingUserId(null);
    }
  };

  const courseSearchAriaLabel = "Szukaj kursu do otagowania";
  const userSearchAriaLabel = "Szukaj uzytkownika po imieniu lub emailu";
  const dismissFeedbackAriaLabel = "Zamknij komunikat";

  const renderVolunteersSection = () => {
    if (volunteerApplications.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-[#E2D6E8] bg-[#FAF6FA] p-10 text-center text-sm text-[#6B5A73]">
          Brak zgloszen o range Volunteer. Gdy ktos wypelni ankiete na /stworz-kurs, pojawi sie tutaj.
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {volunteerApplications.map((app) => {
          const statusMeta = getApplicationStatusMeta(app.status);
          const applicantFirstName = app.applicant?.firstName ?? "";
          const applicantLastName = app.applicant?.lastName ?? "";
          const applicantEmail = app.applicant?.email ?? "";
          const fullName =
            `${applicantFirstName} ${applicantLastName}`.trim() || applicantEmail || "Kandydat";
          const isPending = app.status === "pending";
          const isBusy = reviewingAppId === app.id;
          const noteValue = appNotes[app.id] ?? "";
          const noteInputId = `volunteer-note-${app.id}`;

          return (
            <article
              key={app.id}
              className="rounded-2xl border border-[#ECE2F0] bg-[#FCFAFD] p-5 transition hover:border-[#C9B9EE]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[#2E1C2E]">{fullName}</h3>
                    <span className="rounded-full bg-[#3C22A9]/10 px-2.5 py-0.5 text-xs font-semibold text-[#3C22A9]">
                      {getPersonaLabel(app.persona, roles)}
                    </span>
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusMeta.className}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>
                  {applicantEmail && <p className="text-xs text-[#6B5A73]">{applicantEmail}</p>}
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-[#7D6C85]">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {formatDatePl(app.createdAt)}
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#EFE6F4] bg-white p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#7D6C85]">
                    Motywacja
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-[#2E1C2E]">{app.motivation}</p>
                </div>
                <div className="rounded-xl border border-[#EFE6F4] bg-white p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#7D6C85]">
                    Pomysl na pierwszy kurs
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-[#2E1C2E]">
                    {app.courseTopicIdea}
                  </p>
                </div>
                <div className="rounded-xl border border-[#EFE6F4] bg-white p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#7D6C85]">
                    Doswiadczenie i pasje
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-[#2E1C2E]">{app.experience}</p>
                </div>
                <div className="rounded-xl border border-[#EFE6F4] bg-white p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#7D6C85]">
                    Dostepnosc czasowa
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#3C22A9]">{app.availability}</p>
                </div>
              </div>

              {isPending ? (
                <div className="mt-4 space-y-3 border-t border-[#EFE6F4] pt-4">
                  <div className="space-y-1">
                    <Label htmlFor={noteInputId} className="text-xs font-semibold text-[#4A374C]">
                      Notatka Super Admina (opcjonalna, widoczna dla kandydata przy odrzuceniu)
                    </Label>
                    <Input
                      id={noteInputId}
                      value={noteValue}
                      onChange={(event) =>
                        setAppNotes((prev) => ({ ...prev, [app.id]: event.target.value }))
                      }
                      placeholder="Np. Swietny pomysl! Zapraszamy do zespolu."
                      className="rounded-xl border-[#E2D6E8] bg-white"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => void handleReviewApplication(app.id, "approve")}
                      className="gap-1.5 rounded-xl bg-emerald-600 font-semibold text-white hover:bg-emerald-700"
                    >
                      {isBusy ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                      )}
                      Przyznaj range Volunteer
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => void handleReviewApplication(app.id, "reject")}
                      className="gap-1.5 rounded-xl border-rose-200 text-rose-700 hover:bg-rose-50"
                    >
                      <XCircle className="size-4" aria-hidden="true" />
                      Odrzuc
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-[#EFE6F4] bg-white px-4 py-3 text-xs text-[#5E4D66]">
                  <p className="font-semibold text-[#2E1C2E]">
                    Wniosek zostal juz rozpatrzony ({statusMeta.label}).
                  </p>
                  {app.adminNote && (
                    <p className="mt-1">
                      <strong className="text-[#4A374C]">Notatka Super Admina:</strong>{" "}
                      {app.adminNote}
                    </p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    );
  };

  const renderRolesAndGroupsSection = () => (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4 rounded-2xl border border-[#ECE2F0] bg-[#FCFAFD] p-5">
        <div className="flex items-center gap-2">
          <Tag className="size-5 text-[#6C5CFF]" aria-hidden="true" />
          <div>
            <h3 className="text-base font-bold text-[#2E1C2E]">Wlasne role platformowe</h3>
            <p className="text-xs text-[#6B5A73]">
              Tworz nowe role (np. Ambasador, Mentor, Partner) i przypisuj je grupom lub kursom.
            </p>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-[#E6DAF0] bg-white p-4">
          <div className="space-y-1.5">
            <Label htmlFor="new-role-name" className="text-xs font-bold text-[#2E1C2E]">
              Nazwa roli
            </Label>
            <Input
              id="new-role-name"
              value={newRoleName}
              onChange={(event) => setNewRoleName(event.target.value)}
              placeholder="np. Ambasador Szkolny"
              className="rounded-xl border-[#E2D6E8]"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-role-description" className="text-xs font-bold text-[#2E1C2E]">
              Opis (opcjonalnie)
            </Label>
            <Textarea
              id="new-role-description"
              value={newRoleDescription}
              onChange={(event) => setNewRoleDescription(event.target.value)}
              rows={2}
              placeholder="Do jakich tresci lub inicjatyw daje dostep ta rola?"
              className="rounded-xl border-[#E2D6E8]"
            />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-[#2E1C2E]">Kolor etykiety</p>
            <div className="flex flex-wrap items-center gap-2">
              {COLOR_PRESETS.map((color) => {
                const isSelected = newRoleColor.toLowerCase() === color.toLowerCase();
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewRoleColor(color)}
                    className={
                      isSelected
                        ? "flex size-7 items-center justify-center rounded-full ring-2 ring-[#2E1C2E] ring-offset-2"
                        : "flex size-7 items-center justify-center rounded-full border border-black/10 transition hover:scale-110"
                    }
                    style={{ backgroundColor: color }}
                  >
                    {isSelected && <Check className="size-3.5 text-white" aria-hidden="true" />}
                  </button>
                );
              })}
              <input
                type="color"
                value={safeHex(newRoleColor)}
                onChange={(event) => setNewRoleColor(event.target.value)}
                className="h-7 w-10 cursor-pointer rounded border border-[#E2D6E8] bg-white p-0.5"
              />
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            disabled={creatingRole}
            onClick={() => void handleCreateRole()}
            className="w-full gap-1.5 rounded-xl bg-[#3C22A9] font-semibold text-white hover:bg-[#311b8d]"
          >
            {creatingRole ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="size-4" aria-hidden="true" />
            )}
            Dodaj nowa role
          </Button>
        </div>

        <div className="space-y-2">
          {roles.map((role) => {
            const color = safeHex(role.colorHex);
            const isDeleting = deletingRoleSlug === role.slug;
            return (
              <div
                key={role.slug}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#ECE2F0] bg-white p-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold"
                      style={{
                        borderColor: `${color}55`,
                        backgroundColor: `${color}18`,
                        color,
                      }}
                    >
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: color }}
                        aria-hidden="true"
                      />
                      {role.name}
                    </span>
                    <span className="font-mono text-[11px] text-[#7D6C85]">{role.slug}</span>
                    {role.isSystem && (
                      <span className="rounded-full bg-[#F2ECF5] px-2 py-0.5 text-[10px] font-bold uppercase text-[#6B5A73]">
                        Systemowa
                      </span>
                    )}
                    {role.isSelectableAtAuth && (
                      <span className="rounded-full bg-[#EEF6FF] px-2 py-0.5 text-[10px] font-bold uppercase text-[#1D4ED8]">
                        Wybor przy starcie
                      </span>
                    )}
                  </div>
                  {role.description && (
                    <p className="text-xs text-[#6B5A73]">{role.description}</p>
                  )}
                </div>
                {!role.isSystem && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={isDeleting}
                    onClick={() => void handleDeleteRole(role.slug, role.name)}
                    className="h-8 gap-1 rounded-lg px-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  >
                    {isDeleting ? (
                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    )}
                    <span className="text-xs">Usun</span>
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-[#ECE2F0] bg-[#FCFAFD] p-5">
        <div className="flex items-center gap-2">
          <Folder className="size-5 text-[#6C5CFF]" aria-hidden="true" />
          <div>
            <h3 className="text-base font-bold text-[#2E1C2E]">Grupy i dziedziczenie rol</h3>
            <p className="text-xs text-[#6B5A73]">
              Kazdy czlonek grupy automatycznie otrzymuje wszystkie role przypisane do tej grupy.
            </p>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-[#E6DAF0] bg-white p-4">
          <div className="space-y-1.5">
            <Label htmlFor="new-group-name" className="text-xs font-bold text-[#2E1C2E]">
              Nazwa nowej grupy
            </Label>
            <Input
              id="new-group-name"
              value={newGroupName}
              onChange={(event) => setNewGroupName(event.target.value)}
              placeholder="np. LO Krakow - Nauczyciele"
              className="rounded-xl border-[#E2D6E8]"
            />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-[#2E1C2E]">Role dla grupy (opcjonalnie)</p>
            <div className="flex flex-wrap gap-1.5">
              {roles.map((role) => {
                const selected = newGroupRoleSlugs.includes(role.slug);
                const color = safeHex(role.colorHex);
                return (
                  <button
                    key={role.slug}
                    type="button"
                    onClick={() =>
                      setNewGroupRoleSlugs((prev) => toggleStringInList(prev, role.slug))
                    }
                    className={
                      selected
                        ? "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold text-white shadow-sm"
                        : "inline-flex items-center gap-1 rounded-full border border-[#E2D6E8] bg-[#FAF6FA] px-2.5 py-1 text-xs font-medium text-[#4A374C] hover:border-[#6C5CFF]"
                    }
                    style={
                      selected
                        ? { backgroundColor: color, borderColor: color }
                        : undefined
                    }
                  >
                    {selected && <Check className="size-3" aria-hidden="true" />}
                    {role.name}
                  </button>
                );
              })}
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            disabled={creatingGroup}
            onClick={() => void handleCreateGroup()}
            className="w-full gap-1.5 rounded-xl bg-[#2E1C2E] font-semibold text-white hover:bg-[#3E2845]"
          >
            {creatingGroup ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <UserPlus className="size-4" aria-hidden="true" />
            )}
            Utworz grupe
          </Button>
        </div>

        <div className="space-y-3">
          {groups.length === 0 && (
            <div className="rounded-xl border border-dashed border-[#E2D6E8] bg-white p-6 text-center text-xs text-[#6B5A73]">
              Brak grup. Utworz pierwsza grupe powyzej.
            </div>
          )}
          {groups.map((group) => {
            const draftSlugs = groupRoleDrafts[group.id] ?? [];
            const isSaving = savingGroupId === group.id;
            return (
              <div
                key={group.id}
                className="space-y-3 rounded-xl border border-[#ECE2F0] bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-[#2E1C2E]">{group.name}</h4>
                    <p className="text-xs text-[#6B5A73]">Czlonkow: {group.memberCount}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    disabled={isSaving}
                    onClick={() => void handleSaveGroupRoles(group.id, group.name)}
                    className="gap-1.5 rounded-xl bg-[#3C22A9] text-xs font-semibold text-white hover:bg-[#311b8d]"
                  >
                    {isSaving ? (
                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Save className="size-3.5" aria-hidden="true" />
                    )}
                    Zapisz role grupy
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {roles.map((role) => {
                    const selected = draftSlugs.includes(role.slug);
                    const color = safeHex(role.colorHex);
                    return (
                      <button
                        key={role.slug}
                        type="button"
                        onClick={() =>
                          setGroupRoleDrafts((prev) => ({
                            ...prev,
                            [group.id]: toggleStringInList(prev[group.id] ?? [], role.slug),
                          }))
                        }
                        className={
                          selected
                            ? "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold text-white shadow-sm"
                            : "inline-flex items-center gap-1 rounded-full border border-[#E2D6E8] bg-[#FAF6FA] px-2.5 py-1 text-xs font-medium text-[#4A374C] hover:border-[#6C5CFF]"
                        }
                        style={
                          selected
                            ? { backgroundColor: color, borderColor: color }
                            : undefined
                        }
                      >
                        {selected && <Check className="size-3" aria-hidden="true" />}
                        {role.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderCourseTagsSection = () => (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-[#2E1C2E]">
            Etykiety rol na kursach (widocznosc w katalogu)
          </h3>
          <p className="text-xs text-[#6B5A73]">
            Jesli kurs nie ma zadnej etykiety, jest widoczny dla wszystkich. Po zaznaczeniu rol
            zobacza go tylko osoby z dana rola (lub z grupy z ta rola) oraz kadra.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7D6C85]"
            aria-hidden="true"
          />
          <Input
            value={courseSearch}
            onChange={(event) => setCourseSearch(event.target.value)}
            placeholder="Szukaj kursu..."
            aria-label={courseSearchAriaLabel}
            className="rounded-xl border-[#E2D6E8] pl-9"
          />
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E2D6E8] bg-[#FAF6FA] p-10 text-center text-sm text-[#6B5A73]">
          Brak kursow pasujacych do wyszukiwania.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCourses.map((course) => {
            const draftSlugs = courseRoleDrafts[course.id] ?? [];
            const isForAll = draftSlugs.length === 0;
            const isSaving = savingCourseId === course.id;
            return (
              <div
                key={course.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#ECE2F0] bg-[#FCFAFD] p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-[#2E1C2E]">{course.title}</h4>
                    <span className="rounded-full bg-[#F2ECF5] px-2 py-0.5 text-[11px] font-semibold text-[#6B5A73]">
                      {getCourseStatusLabel(course.status)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setCourseRoleDrafts((prev) => ({
                          ...prev,
                          [course.id]: [],
                        }))
                      }
                      className={
                        isForAll
                          ? "inline-flex items-center gap-1 rounded-full border border-[#2E1C2E] bg-[#2E1C2E] px-2.5 py-1 text-xs font-bold text-white"
                          : "inline-flex items-center gap-1 rounded-full border border-[#E2D6E8] bg-white px-2.5 py-1 text-xs font-medium text-[#4A374C] hover:border-[#2E1C2E]"
                      }
                    >
                      {isForAll && <Check className="size-3" aria-hidden="true" />}
                      Dla wszystkich
                    </button>
                    {roles.map((role) => {
                      const selected = draftSlugs.includes(role.slug);
                      const color = safeHex(role.colorHex);
                      return (
                        <button
                          key={role.slug}
                          type="button"
                          onClick={() =>
                            setCourseRoleDrafts((prev) => ({
                              ...prev,
                              [course.id]: toggleStringInList(prev[course.id] ?? [], role.slug),
                            }))
                          }
                          className={
                            selected
                              ? "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold text-white shadow-sm"
                              : "inline-flex items-center gap-1 rounded-full border border-[#E2D6E8] bg-white px-2.5 py-1 text-xs font-medium text-[#4A374C] hover:border-[#6C5CFF]"
                          }
                          style={
                            selected
                              ? { backgroundColor: color, borderColor: color }
                              : undefined
                          }
                        >
                          {selected && <Check className="size-3" aria-hidden="true" />}
                          {role.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  disabled={isSaving}
                  onClick={() => void handleSaveCourseTags(course.id, course.title)}
                  className="shrink-0 gap-1.5 rounded-xl bg-[#3C22A9] font-semibold text-white hover:bg-[#311b8d]"
                >
                  {isSaving ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="size-4" aria-hidden="true" />
                  )}
                  Zapisz etykiety
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderUsersSection = () => (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-[#2E1C2E]">
            Uzytkownicy i hierarchia uprawnien ({filteredUsers.length})
          </h3>
          <p className="text-xs text-[#6B5A73]">
            Nadawaj role systemowe (Admin, Content Creator), role platformowe (Volunteer, wlasne)
            oraz przypisuj uzytkownikow do grup.
          </p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7D6C85]"
            aria-hidden="true"
          />
          <Input
            value={userSearch}
            onChange={(event) => setUserSearch(event.target.value)}
            placeholder="Szukaj po imieniu, nazwisku lub emailu..."
            aria-label={userSearchAriaLabel}
            className="rounded-xl border-[#E2D6E8] pl-9"
          />
        </div>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E2D6E8] bg-[#FAF6FA] p-10 text-center text-sm text-[#6B5A73]">
          Nie znaleziono uzytkownikow dla podanej frazy.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#ECE2F0]">
          <table className="min-w-full divide-y divide-[#ECE2F0] text-left text-sm">
            <thead className="bg-[#FAF6FA] text-xs font-bold uppercase tracking-wide text-[#6B5A73]">
              <tr>
                <th className="px-4 py-3">Uzytkownik</th>
                <th className="px-4 py-3">Rola systemowa</th>
                <th className="px-4 py-3">Role platformowe / Volunteer</th>
                <th className="px-4 py-3">Grupy</th>
                <th className="px-4 py-3 text-right">Akcja</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E8F5] bg-white">
              {filteredUsers.map((user) => {
                const isOwner = user.email.trim().toLowerCase() === SUPER_ADMIN_EMAIL;
                const displayName = `${user.firstName} ${user.lastName}`.trim() || "Bez imienia";
                const draft = userDrafts[user.id] ?? {
                  systemRole: getPrimarySystemRole(user.systemRoleSlugs),
                  platformRoleSlugs: user.platformRoleSlugs,
                  groupIds: user.groupIds,
                };
                const isSaving = savingUserId === user.id;

                return (
                  <tr key={user.id} className="align-top hover:bg-[#FCFAFD]">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#2E1C2E]">{displayName}</p>
                      <p className="text-xs text-[#6B5A73]">{user.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      {isOwner ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                          <Crown className="size-3.5" aria-hidden="true" />
                          Super Admin
                        </span>
                      ) : (
                        <select
                          value={draft.systemRole}
                          onChange={(event) => {
                            const nextRole = event.target.value as SystemRoleOption;
                            setUserDrafts((prev) => ({
                              ...prev,
                              [user.id]: { ...draft, systemRole: nextRole },
                            }));
                          }}
                          className="h-9 min-w-[210px] rounded-xl border border-[#E2D6E8] bg-white px-2.5 text-xs font-semibold text-[#2E1C2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C5CFF]"
                        >
                          <option value="student">Uczen / Standard</option>
                          <option value="content_creator">
                            Content Creator (publikuje kursy od razu)
                          </option>
                          <option value="admin">Admin (moderacja i akceptacja kursow)</option>
                        </select>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex max-w-xs flex-wrap gap-1.5">
                        {roles.map((role) => {
                          const selected = draft.platformRoleSlugs.includes(role.slug);
                          const color = safeHex(role.colorHex);
                          return (
                            <button
                              key={role.slug}
                              type="button"
                              onClick={() =>
                                setUserDrafts((prev) => ({
                                  ...prev,
                                  [user.id]: {
                                    ...draft,
                                    platformRoleSlugs: toggleStringInList(
                                      draft.platformRoleSlugs,
                                      role.slug,
                                    ),
                                  },
                                }))
                              }
                              className={
                                selected
                                  ? "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold text-white"
                                  : "inline-flex items-center gap-1 rounded-full border border-[#E2D6E8] bg-[#FAF6FA] px-2 py-0.5 text-[11px] font-medium text-[#4A374C] hover:border-[#6C5CFF]"
                              }
                              style={
                                selected
                                  ? { backgroundColor: color, borderColor: color }
                                  : undefined
                              }
                            >
                              {selected && <Check className="size-3" aria-hidden="true" />}
                              {role.name}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {groups.length === 0 ? (
                        <span className="text-xs text-[#7D6C85]">Brak grup</span>
                      ) : (
                        <div className="flex max-w-xs flex-wrap gap-1.5">
                          {groups.map((group) => {
                            const selected = draft.groupIds.includes(group.id);
                            return (
                              <button
                                key={group.id}
                                type="button"
                                onClick={() =>
                                  setUserDrafts((prev) => ({
                                    ...prev,
                                    [user.id]: {
                                      ...draft,
                                      groupIds: toggleStringInList(draft.groupIds, group.id),
                                    },
                                  }))
                                }
                                className={
                                  selected
                                    ? "inline-flex items-center gap-1 rounded-full border border-[#2E1C2E] bg-[#2E1C2E] px-2 py-0.5 text-[11px] font-bold text-white"
                                    : "inline-flex items-center gap-1 rounded-full border border-[#E2D6E8] bg-white px-2 py-0.5 text-[11px] font-medium text-[#4A374C] hover:border-[#2E1C2E]"
                                }
                              >
                                {selected && <Check className="size-3" aria-hidden="true" />}
                                {group.name}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        size="sm"
                        disabled={isSaving}
                        onClick={() => void handleSaveUserRoles(user)}
                        className="gap-1.5 rounded-xl bg-[#3C22A9] text-xs font-semibold text-white hover:bg-[#311b8d]"
                      >
                        {isSaving ? (
                          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Save className="size-3.5" aria-hidden="true" />
                        )}
                        Zapisz
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderActiveSection = () => {
    if (loading && !overview) {
      return (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[#E2D6E8] bg-[#FAF6FA] p-12 text-sm text-[#6B5A73]">
          <Loader2 className="size-5 animate-spin text-[#6C5CFF]" aria-hidden="true" />
          <span>Ladowanie centrum Super Admina...</span>
        </div>
      );
    }

    if (loadError) {
      return (
        <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">Nie udalo sie zaladowac danych</p>
            <p className="mt-0.5 text-xs">{loadError}</p>
          </div>
        </div>
      );
    }

    if (activeSection === "volunteers") return renderVolunteersSection();
    if (activeSection === "roles_groups") return renderRolesAndGroupsSection();
    if (activeSection === "course_tags") return renderCourseTagsSection();
    return renderUsersSection();
  };

  return (
    <section className="space-y-5 rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-900">
            <Crown className="size-3.5" aria-hidden="true" />
            Wylacznie dla Super Admina ({SUPER_ADMIN_EMAIL})
          </div>
          <h2 className="text-xl font-bold text-[#2E1C2E]">
            Role, Grupy, Etykiety Kursow i Wolontariusze
          </h2>
          <p className="text-sm text-[#6B5A73]">
            Zarzadzaj hierarchia uprawnien, zatwierdzaj wnioski o range Volunteer i kontroluj,
            ktore role widza poszczegolne kursy.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loading}
          onClick={() => void loadOverview()}
          className="gap-1.5 self-start rounded-xl sm:self-auto"
        >
          <RefreshCw className={loading ? "size-4 animate-spin" : "size-4"} aria-hidden="true" />
          Odswiez
        </Button>
      </div>

      {feedback && (
        <div
          className={
            feedback.kind === "success"
              ? "flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
              : "flex items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
          }
        >
          <div className="flex items-center gap-2">
            {feedback.kind === "success" ? (
              <Sparkles className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label={dismissFeedbackAriaLabel}
            className="rounded p-1 hover:bg-black/5"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setActiveSection("volunteers")}
          className={
            activeSection === "volunteers"
              ? "flex items-center justify-between gap-2 rounded-2xl bg-[#2E1C2E] px-4 py-3 text-left text-sm font-bold text-white shadow-sm"
              : "flex items-center justify-between gap-2 rounded-2xl border border-[#E2D6E8] bg-[#FAF6FA] px-4 py-3 text-left text-sm font-semibold text-[#4A374C] hover:border-[#6C5CFF]"
          }
        >
          <span className="inline-flex items-center gap-2">
            <UserCheck className="size-4 shrink-0" aria-hidden="true" />
            <span>Wnioski Volunteer</span>
          </span>
          <span
            className={
              pendingVolunteersCount > 0
                ? "rounded-full bg-[#FFA6CC] px-2 py-0.5 text-[11px] font-extrabold text-[#2E1C2E]"
                : "rounded-full bg-black/10 px-2 py-0.5 text-[11px] font-bold"
            }
          >
            {pendingVolunteersCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("roles_groups")}
          className={
            activeSection === "roles_groups"
              ? "flex items-center justify-between gap-2 rounded-2xl bg-[#2E1C2E] px-4 py-3 text-left text-sm font-bold text-white shadow-sm"
              : "flex items-center justify-between gap-2 rounded-2xl border border-[#E2D6E8] bg-[#FAF6FA] px-4 py-3 text-left text-sm font-semibold text-[#4A374C] hover:border-[#6C5CFF]"
          }
        >
          <span className="inline-flex items-center gap-2">
            <Shield className="size-4 shrink-0" aria-hidden="true" />
            <span>Role i grupy</span>
          </span>
          <span className="rounded-full bg-black/10 px-2 py-0.5 text-[11px] font-bold">
            {roles.length} / {groups.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("course_tags")}
          className={
            activeSection === "course_tags"
              ? "flex items-center justify-between gap-2 rounded-2xl bg-[#2E1C2E] px-4 py-3 text-left text-sm font-bold text-white shadow-sm"
              : "flex items-center justify-between gap-2 rounded-2xl border border-[#E2D6E8] bg-[#FAF6FA] px-4 py-3 text-left text-sm font-semibold text-[#4A374C] hover:border-[#6C5CFF]"
          }
        >
          <span className="inline-flex items-center gap-2">
            <Tags className="size-4 shrink-0" aria-hidden="true" />
            <span>Etykiety kursow</span>
          </span>
          <span className="rounded-full bg-black/10 px-2 py-0.5 text-[11px] font-bold">
            {courses.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("users")}
          className={
            activeSection === "users"
              ? "flex items-center justify-between gap-2 rounded-2xl bg-[#2E1C2E] px-4 py-3 text-left text-sm font-bold text-white shadow-sm"
              : "flex items-center justify-between gap-2 rounded-2xl border border-[#E2D6E8] bg-[#FAF6FA] px-4 py-3 text-left text-sm font-semibold text-[#4A374C] hover:border-[#6C5CFF]"
          }
        >
          <span className="inline-flex items-center gap-2">
            <Users className="size-4 shrink-0" aria-hidden="true" />
            <span>Uzytkownicy</span>
          </span>
          <span className="rounded-full bg-black/10 px-2 py-0.5 text-[11px] font-bold">
            {users.length}
          </span>
        </button>
      </div>

      <div className="rounded-2xl border border-[#EFE6F4] bg-[#FAF6FA]/60 p-4 text-xs text-[#5E4D66]">
        <div className="flex flex-wrap items-center gap-2">
          <ShieldCheck className="size-4 text-[#3C22A9]" aria-hidden="true" />
          <span className="font-bold text-[#2E1C2E]">Ochrona hierarchii:</span>
          <span>
            Konto <strong>{SUPER_ADMIN_EMAIL}</strong> ma na stale uprawnienia Super Admina i nie
            moze utracic roli administratora.
          </span>
        </div>
      </div>

      {renderActiveSection()}
    </section>
  );
}
