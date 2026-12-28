import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { sql } from "drizzle-orm";
import { validate as uuidValidate } from "uuid";

import { FileService } from "src/file/file.service";
import {
  assertSafeProjectText,
  assertSafeTeamChatMessage,
  assertSafeText,
} from "src/social/moderation.util";
import { DB_ADMIN } from "src/storage/db/db.providers";

import type { OnModuleInit } from "@nestjs/common";
import type { DatabasePg } from "src/common";
import type { CurrentUserType } from "src/common/types/current-user.type";

export interface ProjectMilestone {
  id: string;
  title: string;
  done: boolean;
}

export interface ProjectPersonCard {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  headline: string;
  bio: string;
  skills: string[];
  city: string;
  completedCoursesCount: number;
  trasaBadges: Array<{ city: string; claimedAt: string }>;
  postsCount: number;
}

export interface ProjectApplicationItem {
  id: string;
  projectId: string;
  applicantId: string;
  roleName: string;
  pitchMessage: string;
  status: string;
  ownerNote: string | null;
  createdAt: string;
  updatedAt: string;
  candidate?: ProjectPersonCard;
  project?: { id: string; title: string; oneLiner: string; status: string };
}

interface MatchContext {
  skills: string[];
  lookingFor: string;
  city: string;
  trasaCities: string[];
}

const MAX_ACTIVE_PROJECTS_PER_OWNER = 3;
const AUTO_FLAG_REPORT_THRESHOLD = 3;
const MAX_PENDING_APPLICATIONS_PER_USER = 10;
const MAX_MESSAGES_PER_MINUTE = 20;
const MAX_ROLES = 6;

const DEFAULT_MILESTONES: ProjectMilestone[] = [
  { id: "m1", title: "Zespół skompletowany", done: false },
  { id: "m2", title: "Pierwszy prototyp / MVP", done: false },
  { id: "m3", title: "Testy z pierwszymi użytkownikami", done: false },
  { id: "m4", title: "Pitch na spotkaniu z mentorem na Discordzie", done: false },
];

const PROJECT_COLUMNS = sql`
  p.id, p.tenant_id, p.owner_id, p.title, p.one_liner, p.description, p.project_type, p.stage,
  p.roles_needed, p.hours_per_week, p.mode, p.city, p.max_team_size, p.milestones_json,
  p.status, p.reports_count, p.moderation_reason, p.created_at, p.updated_at
`;

function extractRows(result: unknown): Record<string, unknown>[] {
  const isRow = (item: unknown): item is Record<string, unknown> =>
    typeof item === "object" && item !== null;
  if (Array.isArray(result)) return result.filter(isRow);
  if (typeof result === "object" && result !== null && "rows" in result) {
    const rows = (result as { rows: unknown }).rows;
    if (Array.isArray(rows)) return rows.filter(isRow);
  }
  return [];
}

function toInt(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return Math.trunc(value);
  if (typeof value === "string") {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function toStr(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return fallback;
}

function toNullableStr(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function toIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" && value.trim().length > 0) return value;
  return new Date().toISOString();
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertUuid(value: string, label: string): void {
  if (!value || !uuidValidate(value)) {
    throw new BadRequestException(`Nieprawidłowy identyfikator (${label}).`);
  }
}

function foldText(text: string): string {
  return text
    .toLowerCase()
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function parseJsonArray(raw: unknown): unknown[] {
  let value: unknown = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  }
  return Array.isArray(value) ? value : [];
}

function parseStringList(raw: unknown, maxItems = 12, maxLen = 40): string[] {
  return parseJsonArray(raw)
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function parseMilestones(raw: unknown): ProjectMilestone[] {
  return parseJsonArray(raw)
    .filter(isPlainObject)
    .map((item) => ({
      id: toStr(item.id),
      title: toStr(item.title),
      done: item.done === true,
    }))
    .filter((item) => item.id.length > 0 && item.title.length > 0);
}

function inList(ids: string[]) {
  return sql.join(
    ids.map((id) => sql`${id}::uuid`),
    sql`, `,
  );
}

function isMissingTableError(error: unknown): boolean {
  const visited = new Set<unknown>();
  let current: unknown = error;
  while (current && typeof current === "object" && !visited.has(current)) {
    visited.add(current);
    if ((current as { code?: unknown }).code === "42P01") return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}

function singleLine(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

@Injectable()
export class ProjectsService implements OnModuleInit {
  private readonly logger = new Logger(ProjectsService.name);
  private tablesReady = false;
  private ensurePromise: Promise<void> | null = null;

  constructor(
    @Inject(DB_ADMIN) private readonly dbAdmin: DatabasePg,
    private readonly fileService: FileService,
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      await this.ensureTables();
    } catch (error) {
      this.logger.warn(
        `Projects tables init deferred: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private async ensureTables(): Promise<void> {
    if (this.tablesReady) return;
    if (this.ensurePromise) return this.ensurePromise;

    this.ensurePromise = (async () => {
      try {
        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS cofounder_projects (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            tenant_id UUID NOT NULL,
            owner_id UUID NOT NULL,
            title TEXT NOT NULL,
            one_liner TEXT NOT NULL,
            description TEXT NOT NULL,
            project_type TEXT NOT NULL,
            stage TEXT NOT NULL,
            roles_needed JSONB NOT NULL DEFAULT '[]'::jsonb,
            hours_per_week TEXT NOT NULL,
            mode TEXT NOT NULL,
            city TEXT NOT NULL DEFAULT '',
            max_team_size INT NOT NULL DEFAULT 4,
            milestones_json JSONB NOT NULL DEFAULT '[]'::jsonb,
            status TEXT NOT NULL DEFAULT 'active',
            reports_count INT NOT NULL DEFAULT 0,
            moderation_reason TEXT,
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
          )
        `);
        await this.dbAdmin.execute(sql`
          CREATE INDEX IF NOT EXISTS idx_cofounder_projects_tenant_status
          ON cofounder_projects (tenant_id, status, created_at DESC)
        `);
        await this.dbAdmin.execute(sql`
          CREATE INDEX IF NOT EXISTS idx_cofounder_projects_owner
          ON cofounder_projects (tenant_id, owner_id)
        `);

        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS cofounder_applications (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            project_id UUID NOT NULL,
            applicant_id UUID NOT NULL,
            role_name TEXT NOT NULL,
            pitch_message TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            owner_note TEXT,
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW(),
            UNIQUE (project_id, applicant_id)
          )
        `);
        await this.dbAdmin.execute(sql`
          CREATE INDEX IF NOT EXISTS idx_cofounder_applications_applicant
          ON cofounder_applications (applicant_id, status)
        `);

        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS cofounder_room_messages (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            project_id UUID NOT NULL,
            author_id UUID NOT NULL,
            content TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'published',
            created_at TIMESTAMPTZ DEFAULT NOW()
          )
        `);
        await this.dbAdmin.execute(sql`
          CREATE INDEX IF NOT EXISTS idx_cofounder_room_messages_project
          ON cofounder_room_messages (project_id, created_at DESC)
        `);

        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS cofounder_project_reports (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            project_id UUID NOT NULL,
            reporter_id UUID NOT NULL,
            reason TEXT NOT NULL,
            created_at TIMESTAMPTZ DEFAULT NOW(),
            UNIQUE (project_id, reporter_id)
          )
        `);

        this.tablesReady = true;
      } finally {
        this.ensurePromise = null;
      }
    })();

    return this.ensurePromise;
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  private async resolveImageUrl(key: string | null): Promise<string | null> {
    if (!key) return null;
    try {
      const url = await this.fileService.getFileUrl(key);
      return url || null;
    } catch {
      return null;
    }
  }

  /** Runs an optional lookup on tables owned by other modules (social/courses); never throws. */
  private async safeRows(query: Promise<unknown>): Promise<Record<string, unknown>[]> {
    try {
      return extractRows(await query);
    } catch (error) {
      if (!isMissingTableError(error)) {
        this.logger.warn(
          `Optional lookup failed: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
      return [];
    }
  }

  /** Candidate Proof Card builder — NEVER selects email / phone / other PII. */
  private async getPersonCards(
    tenantId: string,
    userIds: string[],
  ): Promise<Map<string, ProjectPersonCard>> {
    const cards = new Map<string, ProjectPersonCard>();
    const ids = Array.from(new Set(userIds.filter((id) => uuidValidate(id))));
    if (ids.length === 0) return cards;
    const list = inList(ids);

    const [users, profiles, completed, posts, badges] = await Promise.all([
      this.safeRows(
        this.dbAdmin.execute(sql`
          SELECT id, first_name, last_name, avatar_reference
          FROM users
          WHERE tenant_id = ${tenantId}::uuid AND id IN (${list})
        `),
      ),
      this.safeRows(
        this.dbAdmin.execute(sql`
          SELECT user_id, headline, bio, skills, city
          FROM social_profiles
          WHERE tenant_id = ${tenantId}::uuid AND user_id IN (${list})
        `),
      ),
      this.safeRows(
        this.dbAdmin.execute(sql`
          SELECT uid, COUNT(DISTINCT course_id)::int AS total
          FROM (
            SELECT sc.student_id AS uid, sc.course_id AS course_id
            FROM student_courses sc
            WHERE sc.tenant_id = ${tenantId}::uuid
              AND sc.student_id IN (${list})
              AND sc.status = 'enrolled'
              AND sc.completed_at IS NOT NULL
            UNION
            SELECT c.user_id AS uid, c.course_id AS course_id
            FROM certificates c
            WHERE c.tenant_id = ${tenantId}::uuid
              AND c.user_id IN (${list})
              AND c.status = 'active'
          ) done
          GROUP BY uid
        `),
      ),
      this.safeRows(
        this.dbAdmin.execute(sql`
          SELECT author_id, COUNT(*)::int AS total
          FROM social_posts
          WHERE tenant_id = ${tenantId}::uuid
            AND author_id IN (${list})
            AND status = 'published'
          GROUP BY author_id
        `),
      ),
      this.safeRows(
        this.dbAdmin.execute(sql`
          SELECT user_id, city, claimed_at
          FROM user_trasa_badges
          WHERE user_id IN (${list})
          ORDER BY claimed_at DESC
        `),
      ),
    ]);

    const profileMap = new Map(profiles.map((row) => [toStr(row.user_id), row] as const));
    const completedMap = new Map(completed.map((row) => [toStr(row.uid), toInt(row.total)] as const));
    const postsMap = new Map(posts.map((row) => [toStr(row.author_id), toInt(row.total)] as const));
    const badgesMap = new Map<string, Array<{ city: string; claimedAt: string }>>();
    for (const row of badges) {
      const key = toStr(row.user_id);
      const list2 = badgesMap.get(key) ?? [];
      list2.push({ city: toStr(row.city), claimedAt: toIso(row.claimed_at) });
      badgesMap.set(key, list2);
    }

    await Promise.all(
      users.map(async (row) => {
        const id = toStr(row.id);
        const profile = profileMap.get(id);
        cards.set(id, {
          id,
          firstName: toStr(row.first_name),
          lastName: toStr(row.last_name),
          avatarUrl: await this.resolveImageUrl(toNullableStr(row.avatar_reference)),
          headline: toStr(profile?.headline),
          bio: toStr(profile?.bio),
          skills: parseStringList(profile?.skills),
          city: toStr(profile?.city),
          completedCoursesCount: completedMap.get(id) ?? 0,
          trasaBadges: badgesMap.get(id) ?? [],
          postsCount: postsMap.get(id) ?? 0,
        });
      }),
    );

    return cards;
  }

  private fallbackCard(id: string): ProjectPersonCard {
    return {
      id,
      firstName: "Użytkownik",
      lastName: "",
      avatarUrl: null,
      headline: "",
      bio: "",
      skills: [],
      city: "",
      completedCoursesCount: 0,
      trasaBadges: [],
      postsCount: 0,
    };
  }

  private async getMatchContext(tenantId: string, userId: string): Promise<MatchContext> {
    const [profiles, badges] = await Promise.all([
      this.safeRows(
        this.dbAdmin.execute(sql`
          SELECT skills, looking_for, city
          FROM social_profiles
          WHERE tenant_id = ${tenantId}::uuid AND user_id = ${userId}::uuid
          LIMIT 1
        `),
      ),
      this.safeRows(
        this.dbAdmin.execute(sql`
          SELECT city FROM user_trasa_badges WHERE user_id = ${userId}::uuid
        `),
      ),
    ]);
    const profile = profiles[0];
    return {
      skills: parseStringList(profile?.skills),
      lookingFor: toStr(profile?.looking_for),
      city: toStr(profile?.city),
      trasaCities: badges.map((row) => toStr(row.city)).filter(Boolean),
    };
  }

  private computeMatch(
    ctx: MatchContext,
    project: { rolesNeeded: string[]; projectType: string; mode: string; city: string },
    ownerCard: ProjectPersonCard | undefined,
  ): { score: number; reasons: string[] } {
    let score = 55;
    const reasons: string[] = [];

    const haystack = [...project.rolesNeeded, project.projectType].map(foldText).filter(Boolean);
    const skillTerms = ctx.skills.map(foldText).filter((term) => term.length >= 2);
    const lookingTerms = foldText(ctx.lookingFor)
      .split(/[\s,;/]+/)
      .filter((term) => term.length >= 4);

    const matchedRole = project.rolesNeeded.find((role) => {
      const folded = foldText(role);
      return [...skillTerms, ...lookingTerms].some(
        (term) => folded.includes(term) || (term.length >= 4 && term.includes(folded)),
      );
    });
    const matchedType = haystack.some((entry) =>
      [...skillTerms, ...lookingTerms].some((term) => term.length >= 4 && entry.includes(term)),
    );
    if (matchedRole) {
      score += 25;
      reasons.push(`Twoje umiejętności pasują do poszukiwanej roli: ${matchedRole}`);
    } else if (matchedType) {
      score += 25;
      reasons.push("Projekt pasuje do tego, czego szukasz");
    }

    const projectCity = foldText(project.city);
    const viewerCities = [ctx.city, ...ctx.trasaCities].map(foldText).filter(Boolean);
    if (foldText(project.mode) === "online") {
      score += 10;
      reasons.push("Projekt online — dołączysz z każdego miejsca");
    } else if (projectCity && viewerCities.includes(projectCity)) {
      score += 10;
      reasons.push(`Projekt w Twojej okolicy: ${project.city}`);
    }

    if (ownerCard && (ownerCard.completedCoursesCount >= 1 || ownerCard.postsCount >= 1)) {
      score += 9;
      reasons.push("Założyciel jest aktywny na platformie");
    }

    return { score: Math.min(99, score), reasons };
  }

  private mapApplication(
    row: Record<string, unknown>,
    candidate?: ProjectPersonCard,
  ): ProjectApplicationItem {
    return {
      id: toStr(row.id),
      projectId: toStr(row.project_id),
      applicantId: toStr(row.applicant_id),
      roleName: toStr(row.role_name),
      pitchMessage: toStr(row.pitch_message),
      status: toStr(row.status, "pending"),
      ownerNote: toNullableStr(row.owner_note),
      createdAt: toIso(row.created_at),
      updatedAt: toIso(row.updated_at),
      ...(candidate ? { candidate } : {}),
    };
  }

  private async buildProjectViews(
    currentUser: CurrentUserType,
    rows: Record<string, unknown>[],
    opts: { withMatch?: boolean; includeApplications?: boolean } = {},
  ) {
    if (rows.length === 0) return [];
    const projectIds = rows.map((row) => toStr(row.id));
    const idList = inList(projectIds);

    const [acceptedRows, myAppRows, allAppRows, matchCtx] = await Promise.all([
      this.dbAdmin.execute(sql`
        SELECT id, project_id, applicant_id, role_name, status, updated_at
        FROM cofounder_applications
        WHERE project_id IN (${idList}) AND status = 'accepted'
        ORDER BY updated_at ASC
      `),
      this.dbAdmin.execute(sql`
        SELECT id, project_id, applicant_id, role_name, pitch_message, status, owner_note,
          created_at, updated_at
        FROM cofounder_applications
        WHERE project_id IN (${idList}) AND applicant_id = ${currentUser.userId}::uuid
      `),
      opts.includeApplications
        ? this.dbAdmin.execute(sql`
            SELECT id, project_id, applicant_id, role_name, pitch_message, status, owner_note,
              created_at, updated_at
            FROM cofounder_applications
            WHERE project_id IN (${idList})
            ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END ASC, created_at DESC
          `)
        : Promise.resolve([]),
      opts.withMatch
        ? this.getMatchContext(currentUser.tenantId, currentUser.userId)
        : Promise.resolve(null),
    ]);

    const accepted = extractRows(acceptedRows);
    const mine = extractRows(myAppRows);
    const allApps = extractRows(allAppRows);

    const personIds = [
      ...rows.map((row) => toStr(row.owner_id)),
      ...accepted.map((row) => toStr(row.applicant_id)),
      ...allApps.map((row) => toStr(row.applicant_id)),
    ];
    const cards = await this.getPersonCards(currentUser.tenantId, personIds);

    return rows.map((row) => {
      const id = toStr(row.id);
      const ownerId = toStr(row.owner_id);
      const rolesNeeded = parseStringList(row.roles_needed, MAX_ROLES, 40);
      const maxTeamSize = Math.max(2, toInt(row.max_team_size) || 4);
      const members = accepted.filter((app) => toStr(app.project_id) === id);
      const takenRoles = new Set(members.map((app) => foldText(toStr(app.role_name))));
      const openRoles = rolesNeeded.filter((role) => !takenRoles.has(foldText(role)));
      const teamSize = 1 + members.length;
      const isOwner = ownerId === currentUser.userId;
      const isMember = members.some((app) => toStr(app.applicant_id) === currentUser.userId);
      const ownerCard = cards.get(ownerId) ?? this.fallbackCard(ownerId);
      const myApplicationRow = mine.find((app) => toStr(app.project_id) === id);
      const milestones = parseMilestones(row.milestones_json);

      const match = matchCtx
        ? this.computeMatch(
            matchCtx,
            {
              rolesNeeded,
              projectType: toStr(row.project_type),
              mode: toStr(row.mode),
              city: toStr(row.city),
            },
            ownerCard,
          )
        : { score: 0, reasons: [] as string[] };

      return {
        id,
        ownerId,
        title: toStr(row.title),
        oneLiner: toStr(row.one_liner),
        description: toStr(row.description),
        projectType: toStr(row.project_type),
        stage: toStr(row.stage),
        rolesNeeded,
        openRoles,
        hoursPerWeek: toStr(row.hours_per_week),
        mode: toStr(row.mode),
        city: toStr(row.city),
        maxTeamSize,
        teamSize,
        isFull: teamSize >= maxTeamSize,
        milestones,
        completedMilestones: milestones.filter((m) => m.done).length,
        totalMilestones: milestones.length,
        status: toStr(row.status, "active"),
        reportsCount: isOwner ? toInt(row.reports_count) : 0,
        moderationReason: isOwner ? toNullableStr(row.moderation_reason) : null,
        createdAt: toIso(row.created_at),
        updatedAt: toIso(row.updated_at),
        isOwner,
        isMember,
        owner: ownerCard,
        teamMembers: members.map((app) => ({
          ...(cards.get(toStr(app.applicant_id)) ?? this.fallbackCard(toStr(app.applicant_id))),
          roleName: toStr(app.role_name),
          joinedAt: toIso(app.updated_at),
        })),
        myApplication: myApplicationRow ? this.mapApplication(myApplicationRow) : null,
        matchScore: match.score,
        matchReasons: match.reasons,
        ...(opts.includeApplications
          ? {
              applications: allApps
                .filter((app) => toStr(app.project_id) === id)
                .map((app) =>
                  this.mapApplication(
                    app,
                    cards.get(toStr(app.applicant_id)) ?? this.fallbackCard(toStr(app.applicant_id)),
                  ),
                ),
            }
          : {}),
      };
    });
  }

  private async loadProject(tenantId: string, projectId: string): Promise<Record<string, unknown>> {
    assertUuid(projectId, "projectId");
    const res = await this.dbAdmin.execute(sql`
      SELECT ${PROJECT_COLUMNS}
      FROM cofounder_projects p
      WHERE p.id = ${projectId}::uuid AND p.tenant_id = ${tenantId}::uuid
      LIMIT 1
    `);
    const row = extractRows(res)[0];
    if (!row) throw new NotFoundException("Nie znaleziono projektu.");
    return row;
  }

  private async isAcceptedMember(projectId: string, userId: string): Promise<boolean> {
    const res = await this.dbAdmin.execute(sql`
      SELECT 1 FROM cofounder_applications
      WHERE project_id = ${projectId}::uuid
        AND applicant_id = ${userId}::uuid
        AND status = 'accepted'
      LIMIT 1
    `);
    return extractRows(res).length > 0;
  }

  private async acceptedCount(projectId: string): Promise<number> {
    const res = await this.dbAdmin.execute(sql`
      SELECT COUNT(*)::int AS total FROM cofounder_applications
      WHERE project_id = ${projectId}::uuid AND status = 'accepted'
    `);
    return toInt(extractRows(res)[0]?.total);
  }

  private async requireTeamAccess(
    currentUser: CurrentUserType,
    projectId: string,
  ): Promise<Record<string, unknown>> {
    const project = await this.loadProject(currentUser.tenantId, projectId);
    if (toStr(project.status) === "removed") {
      throw new NotFoundException("Nie znaleziono projektu.");
    }
    const isOwner = toStr(project.owner_id) === currentUser.userId;
    if (!isOwner && !(await this.isAcceptedMember(projectId, currentUser.userId))) {
      throw new ForbiddenException("Dostęp tylko dla członków zespołu projektu.");
    }
    return project;
  }

  private cleanTextField(
    value: unknown,
    label: string,
    min: number,
    max: number,
    projectSafe: boolean,
  ): string {
    const text = toStr(value).replace(/\r\n/g, "\n").trim();
    if (text.length < min) {
      throw new BadRequestException(`Pole „${label}” musi mieć co najmniej ${min} znaków.`);
    }
    if (text.length > max) {
      throw new BadRequestException(`Pole „${label}” może mieć maksymalnie ${max} znaków.`);
    }
    if (projectSafe) assertSafeProjectText(text, label);
    else assertSafeText(text, label);
    return text;
  }

  // ---------------------------------------------------------------------------
  // Catalog
  // ---------------------------------------------------------------------------

  async listProjects(
    currentUser: CurrentUserType,
    query: { role?: string; type?: string; mode?: string; city?: string },
  ) {
    await this.ensureTables();

    const normalize = (value?: string) => {
      const text = (value ?? "").trim();
      return text.length === 0 || text.toLowerCase() === "all" ? null : text.slice(0, 80);
    };
    const role = normalize(query.role);
    const type = normalize(query.type);
    const mode = normalize(query.mode);
    const city = normalize(query.city);

    const roleClause = role
      ? sql`AND EXISTS (
          SELECT 1 FROM jsonb_array_elements_text(p.roles_needed) r WHERE LOWER(r) = LOWER(${role})
        )`
      : sql``;
    const typeClause = type ? sql`AND LOWER(p.project_type) = LOWER(${type})` : sql``;
    const modeClause = mode ? sql`AND LOWER(p.mode) = LOWER(${mode})` : sql``;
    const cityClause = city ? sql`AND LOWER(p.city) = LOWER(${city})` : sql``;

    const res = await this.dbAdmin.execute(sql`
      SELECT ${PROJECT_COLUMNS}
      FROM cofounder_projects p
      WHERE p.tenant_id = ${currentUser.tenantId}::uuid
        AND p.status = 'active'
        AND p.owner_id <> ${currentUser.userId}::uuid
        ${roleClause}
        ${typeClause}
        ${modeClause}
        ${cityClause}
      ORDER BY p.created_at DESC
      LIMIT 100
    `);

    const views = await this.buildProjectViews(currentUser, extractRows(res), { withMatch: true });
    const projects = views
      .filter((project) => !project.isFull || project.isMember)
      .sort(
        (a, b) => b.matchScore - a.matchScore || b.createdAt.localeCompare(a.createdAt),
      );

    return { projects };
  }

  async getMine(currentUser: CurrentUserType) {
    await this.ensureTables();

    const [ownedRes, joinedRes, myAppsRes] = await Promise.all([
      this.dbAdmin.execute(sql`
        SELECT ${PROJECT_COLUMNS}
        FROM cofounder_projects p
        WHERE p.tenant_id = ${currentUser.tenantId}::uuid
          AND p.owner_id = ${currentUser.userId}::uuid
        ORDER BY p.created_at DESC
        LIMIT 50
      `),
      this.dbAdmin.execute(sql`
        SELECT ${PROJECT_COLUMNS}
        FROM cofounder_projects p
        INNER JOIN cofounder_applications a ON a.project_id = p.id
        WHERE p.tenant_id = ${currentUser.tenantId}::uuid
          AND a.applicant_id = ${currentUser.userId}::uuid
          AND a.status = 'accepted'
          AND p.status <> 'removed'
        ORDER BY p.created_at DESC
        LIMIT 50
      `),
      this.dbAdmin.execute(sql`
        SELECT a.id, a.project_id, a.applicant_id, a.role_name, a.pitch_message, a.status,
          a.owner_note, a.created_at, a.updated_at,
          p.title AS project_title, p.one_liner AS project_one_liner, p.status AS project_status
        FROM cofounder_applications a
        INNER JOIN cofounder_projects p ON p.id = a.project_id
        WHERE p.tenant_id = ${currentUser.tenantId}::uuid
          AND a.applicant_id = ${currentUser.userId}::uuid
        ORDER BY a.created_at DESC
        LIMIT 100
      `),
    ]);

    const [ownedProjects, joinedProjects] = await Promise.all([
      this.buildProjectViews(currentUser, extractRows(ownedRes), { includeApplications: true }),
      this.buildProjectViews(currentUser, extractRows(joinedRes)),
    ]);

    const myApplications = extractRows(myAppsRes).map((row) => ({
      ...this.mapApplication(row),
      project: {
        id: toStr(row.project_id),
        title: toStr(row.project_title),
        oneLiner: toStr(row.project_one_liner),
        status: toStr(row.project_status),
      },
    }));

    return { ownedProjects, joinedProjects, myApplications };
  }

  // ---------------------------------------------------------------------------
  // Create / apply / decide / leave
  // ---------------------------------------------------------------------------

  async createProject(currentUser: CurrentUserType, rawBody: unknown) {
    await this.ensureTables();
    if (!isPlainObject(rawBody)) {
      throw new BadRequestException("Nieprawidłowe dane projektu.");
    }
    if (rawBody.acceptedRules !== true) {
      throw new BadRequestException(
        "Musisz potwierdzić, że to bezpłatny projekt edukacyjny/społeczny (nie oferta pracy, krypto ani MLM) i zaakceptować Regulamin.",
      );
    }

    const title = this.cleanTextField(rawBody.title, "Tytuł projektu", 3, 100, true);
    const oneLiner = this.cleanTextField(rawBody.oneLiner, "Pitch w jednym zdaniu", 5, 140, true);
    const description = this.cleanTextField(rawBody.description, "Opis projektu", 20, 2000, true);
    const projectType = this.cleanTextField(rawBody.projectType, "Typ projektu", 2, 40, true);
    const stage = this.cleanTextField(rawBody.stage, "Etap projektu", 2, 40, true);
    const hoursPerWeek = this.cleanTextField(rawBody.hoursPerWeek, "Godziny tygodniowo", 1, 40, true);
    const mode = this.cleanTextField(rawBody.mode, "Tryb pracy", 2, 30, false);
    const city = toStr(rawBody.city).trim().slice(0, 80);
    if (city) assertSafeText(city, "Miasto");

    const rolesRaw = Array.isArray(rawBody.rolesNeeded) ? rawBody.rolesNeeded : [];
    const rolesNeeded = Array.from(
      new Set(
        rolesRaw
          .filter((item): item is string => typeof item === "string")
          .map((item) => singleLine(item).slice(0, 40))
          .filter(Boolean),
      ),
    ).slice(0, MAX_ROLES);
    if (rolesNeeded.length < 1) {
      throw new BadRequestException("Wybierz co najmniej jedną poszukiwaną rolę w zespole.");
    }
    for (const role of rolesNeeded) assertSafeProjectText(role, "Poszukiwana rola");

    const maxTeamSize = Math.min(Math.max(toInt(rawBody.maxTeamSize) || 4, 2), 6);
    const crossPostToFeed = rawBody.crossPostToFeed === true;

    const activeRes = await this.dbAdmin.execute(sql`
      SELECT COUNT(*)::int AS total
      FROM cofounder_projects
      WHERE tenant_id = ${currentUser.tenantId}::uuid
        AND owner_id = ${currentUser.userId}::uuid
        AND status = 'active'
    `);
    if (toInt(extractRows(activeRes)[0]?.total) >= MAX_ACTIVE_PROJECTS_PER_OWNER) {
      throw new BadRequestException(
        `Możesz prowadzić maksymalnie ${MAX_ACTIVE_PROJECTS_PER_OWNER} aktywne projekty jednocześnie. Zakończ lub zarchiwizuj jeden z nich.`,
      );
    }

    const rolesJson = JSON.stringify(rolesNeeded);
    const milestonesJson = JSON.stringify(DEFAULT_MILESTONES);
    const insertRes = await this.dbAdmin.execute(sql`
      INSERT INTO cofounder_projects (
        tenant_id, owner_id, title, one_liner, description, project_type, stage, roles_needed,
        hours_per_week, mode, city, max_team_size, milestones_json, status
      )
      VALUES (
        ${currentUser.tenantId}::uuid,
        ${currentUser.userId}::uuid,
        ${title},
        ${oneLiner},
        ${description},
        ${projectType},
        ${stage},
        ${rolesJson}::jsonb,
        ${hoursPerWeek},
        ${mode},
        ${city},
        ${maxTeamSize},
        ${milestonesJson}::jsonb,
        'active'
      )
      RETURNING ${sql.raw(
        "id, tenant_id, owner_id, title, one_liner, description, project_type, stage, roles_needed, hours_per_week, mode, city, max_team_size, milestones_json, status, reports_count, moderation_reason, created_at, updated_at",
      )}
    `);
    const row = extractRows(insertRes)[0];
    if (!row) {
      throw new InternalServerErrorException("Nie udało się zapisać projektu.");
    }

    let crossPosted = false;
    if (crossPostToFeed) {
      const announcement = [
        `🚀 Szukam ekipy do projektu „${title}” — ${oneLiner}`,
        `Poszukiwane role: ${rolesNeeded.join(", ")}.`,
        "Dołącz w Co-Founder Match (/projekty) — bezpłatny projekt edukacyjny.",
      ]
        .join(" ")
        .slice(0, 1900);
      try {
        await this.dbAdmin.execute(sql`
          INSERT INTO social_posts (tenant_id, author_id, category, content, status)
          VALUES (
            ${currentUser.tenantId}::uuid,
            ${currentUser.userId}::uuid,
            'ekipa',
            ${announcement},
            'published'
          )
        `);
        crossPosted = true;
      } catch (error) {
        this.logger.warn(
          `Project cross-post failed: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }

    const [project] = await this.buildProjectViews(currentUser, [row], {
      includeApplications: true,
    });
    return { project, crossPosted };
  }

  async applyToProject(currentUser: CurrentUserType, projectId: string, rawBody: unknown) {
    await this.ensureTables();
    const project = await this.loadProject(currentUser.tenantId, projectId);
    const body = isPlainObject(rawBody) ? rawBody : {};

    if (toStr(project.status) !== "active") {
      throw new BadRequestException("Ten projekt nie przyjmuje obecnie zgłoszeń.");
    }
    if (toStr(project.owner_id) === currentUser.userId) {
      throw new BadRequestException("Nie możesz aplikować do własnego projektu.");
    }

    const roleName = singleLine(toStr(body.roleName)).slice(0, 40);
    if (!roleName) {
      throw new BadRequestException("Wybierz rolę, na którą aplikujesz.");
    }
    const rolesNeeded = parseStringList(project.roles_needed, MAX_ROLES, 40);
    if (
      rolesNeeded.length > 0 &&
      !rolesNeeded.some((role) => foldText(role) === foldText(roleName))
    ) {
      throw new BadRequestException("Wybrana rola nie jest poszukiwana w tym projekcie.");
    }
    const pitchMessage = this.cleanTextField(body.pitchMessage, "Wiadomość do założyciela", 10, 600, false);

    const maxTeamSize = Math.max(2, toInt(project.max_team_size) || 4);
    if (1 + (await this.acceptedCount(projectId)) >= maxTeamSize) {
      throw new BadRequestException("Zespół tego projektu jest już kompletny.");
    }

    const existingRes = await this.dbAdmin.execute(sql`
      SELECT id, status FROM cofounder_applications
      WHERE project_id = ${projectId}::uuid AND applicant_id = ${currentUser.userId}::uuid
      LIMIT 1
    `);
    const existing = extractRows(existingRes)[0];
    if (existing && toStr(existing.status) !== "left") {
      throw new BadRequestException("Już zgłosiłeś(-aś) chęć dołączenia do tego projektu.");
    }

    const pendingRes = await this.dbAdmin.execute(sql`
      SELECT COUNT(*)::int AS total FROM cofounder_applications a
      INNER JOIN cofounder_projects p ON p.id = a.project_id
      WHERE a.applicant_id = ${currentUser.userId}::uuid
        AND a.status = 'pending'
        AND p.tenant_id = ${currentUser.tenantId}::uuid
    `);
    if (toInt(extractRows(pendingRes)[0]?.total) >= MAX_PENDING_APPLICATIONS_PER_USER) {
      throw new BadRequestException(
        `Masz już ${MAX_PENDING_APPLICATIONS_PER_USER} oczekujących zgłoszeń. Poczekaj na odpowiedzi założycieli.`,
      );
    }

    const res = existing
      ? await this.dbAdmin.execute(sql`
          UPDATE cofounder_applications
          SET role_name = ${roleName}, pitch_message = ${pitchMessage}, status = 'pending',
            owner_note = NULL, updated_at = NOW()
          WHERE id = ${toStr(existing.id)}::uuid
          RETURNING id, project_id, applicant_id, role_name, pitch_message, status, owner_note,
            created_at, updated_at
        `)
      : await this.dbAdmin.execute(sql`
          INSERT INTO cofounder_applications (project_id, applicant_id, role_name, pitch_message)
          VALUES (${projectId}::uuid, ${currentUser.userId}::uuid, ${roleName}, ${pitchMessage})
          ON CONFLICT (project_id, applicant_id) DO NOTHING
          RETURNING id, project_id, applicant_id, role_name, pitch_message, status, owner_note,
            created_at, updated_at
        `);
    const row = extractRows(res)[0];
    if (!row) {
      throw new BadRequestException("Już zgłosiłeś(-aś) chęć dołączenia do tego projektu.");
    }

    return { application: this.mapApplication(row) };
  }

  async decideApplication(
    currentUser: CurrentUserType,
    projectId: string,
    applicationId: string,
    rawBody: unknown,
  ) {
    await this.ensureTables();
    assertUuid(applicationId, "applicationId");
    const project = await this.loadProject(currentUser.tenantId, projectId);
    if (toStr(project.owner_id) !== currentUser.userId) {
      throw new ForbiddenException("Tylko założyciel projektu może decydować o zgłoszeniach.");
    }
    if (toStr(project.status) === "removed") {
      throw new NotFoundException("Nie znaleziono projektu.");
    }

    const body = isPlainObject(rawBody) ? rawBody : {};
    const action = toStr(body.action).trim().toLowerCase();
    if (action !== "accept" && action !== "reject") {
      throw new BadRequestException("Dozwolone akcje to: accept lub reject.");
    }
    const ownerNoteRaw = toStr(body.ownerNote).trim().slice(0, 300);
    if (ownerNoteRaw) assertSafeText(ownerNoteRaw, "Notatka do kandydata");
    const ownerNote = ownerNoteRaw || null;

    const appRes = await this.dbAdmin.execute(sql`
      SELECT id, project_id, applicant_id, role_name, pitch_message, status, owner_note,
        created_at, updated_at
      FROM cofounder_applications
      WHERE id = ${applicationId}::uuid AND project_id = ${projectId}::uuid
      LIMIT 1
    `);
    const appRow = extractRows(appRes)[0];
    if (!appRow) throw new NotFoundException("Nie znaleziono zgłoszenia.");
    if (toStr(appRow.status) !== "pending") {
      throw new BadRequestException("To zgłoszenie zostało już rozpatrzone.");
    }

    if (action === "accept") {
      const maxTeamSize = Math.max(2, toInt(project.max_team_size) || 4);
      if (1 + (await this.acceptedCount(projectId)) >= maxTeamSize) {
        throw new BadRequestException(
          `Zespół osiągnął limit ${maxTeamSize} osób. Nie możesz zaakceptować kolejnego zgłoszenia.`,
        );
      }
    }

    const nextStatus = action === "accept" ? "accepted" : "rejected";
    const updated = await this.dbAdmin.execute(sql`
      UPDATE cofounder_applications
      SET status = ${nextStatus}, owner_note = ${ownerNote}, updated_at = NOW()
      WHERE id = ${applicationId}::uuid AND status = 'pending'
      RETURNING id, project_id, applicant_id, role_name, pitch_message, status, owner_note,
        created_at, updated_at
    `);
    const row = extractRows(updated)[0];
    if (!row) throw new BadRequestException("To zgłoszenie zostało już rozpatrzone.");

    const cards = await this.getPersonCards(currentUser.tenantId, [toStr(row.applicant_id)]);
    return {
      application: this.mapApplication(
        row,
        cards.get(toStr(row.applicant_id)) ?? this.fallbackCard(toStr(row.applicant_id)),
      ),
    };
  }

  async leaveProject(currentUser: CurrentUserType, projectId: string) {
    await this.ensureTables();
    const project = await this.loadProject(currentUser.tenantId, projectId);
    if (toStr(project.owner_id) === currentUser.userId) {
      throw new BadRequestException(
        "Jako założyciel nie możesz opuścić projektu — zarchiwizuj go lub zmień jego status.",
      );
    }

    const res = await this.dbAdmin.execute(sql`
      UPDATE cofounder_applications
      SET status = 'left', updated_at = NOW()
      WHERE project_id = ${projectId}::uuid
        AND applicant_id = ${currentUser.userId}::uuid
        AND status = 'accepted'
      RETURNING id
    `);
    if (extractRows(res).length === 0) {
      throw new BadRequestException("Nie jesteś członkiem zespołu tego projektu.");
    }
    return { left: true };
  }

  // ---------------------------------------------------------------------------
  // Team room: milestones, status, chat
  // ---------------------------------------------------------------------------

  async toggleMilestone(
    currentUser: CurrentUserType,
    projectId: string,
    milestoneId: string,
    rawBody: unknown,
  ) {
    await this.ensureTables();
    const project = await this.requireTeamAccess(currentUser, projectId);
    if (!["active", "completed"].includes(toStr(project.status))) {
      throw new BadRequestException("Kamienie milowe można zmieniać tylko w aktywnym projekcie.");
    }

    const body = isPlainObject(rawBody) ? rawBody : {};
    const milestones = parseMilestones(project.milestones_json);
    const target = milestones.find((item) => item.id === milestoneId);
    if (!target) throw new NotFoundException("Nie znaleziono kamienia milowego.");
    target.done = typeof body.done === "boolean" ? body.done : !target.done;

    const json = JSON.stringify(milestones);
    await this.dbAdmin.execute(sql`
      UPDATE cofounder_projects
      SET milestones_json = ${json}::jsonb, updated_at = NOW()
      WHERE id = ${projectId}::uuid
    `);
    return { milestones };
  }

  async updateStatus(currentUser: CurrentUserType, projectId: string, rawBody: unknown) {
    await this.ensureTables();
    const project = await this.loadProject(currentUser.tenantId, projectId);
    if (toStr(project.owner_id) !== currentUser.userId) {
      throw new ForbiddenException("Tylko założyciel może zmienić status projektu.");
    }
    const currentStatus = toStr(project.status);
    if (currentStatus === "flagged" || currentStatus === "removed") {
      throw new BadRequestException("Status tego projektu jest w trakcie weryfikacji przez moderację.");
    }

    const body = isPlainObject(rawBody) ? rawBody : {};
    const status = toStr(body.status).trim().toLowerCase();
    if (!["active", "completed", "archived"].includes(status)) {
      throw new BadRequestException("Dozwolone statusy to: active, completed, archived.");
    }

    if (status === "active" && currentStatus !== "active") {
      const activeRes = await this.dbAdmin.execute(sql`
        SELECT COUNT(*)::int AS total FROM cofounder_projects
        WHERE tenant_id = ${currentUser.tenantId}::uuid
          AND owner_id = ${currentUser.userId}::uuid
          AND status = 'active'
      `);
      if (toInt(extractRows(activeRes)[0]?.total) >= MAX_ACTIVE_PROJECTS_PER_OWNER) {
        throw new BadRequestException(
          `Możesz prowadzić maksymalnie ${MAX_ACTIVE_PROJECTS_PER_OWNER} aktywne projekty jednocześnie.`,
        );
      }
    }

    await this.dbAdmin.execute(sql`
      UPDATE cofounder_projects SET status = ${status}, updated_at = NOW()
      WHERE id = ${projectId}::uuid
    `);
    return { status };
  }

  async listMessages(currentUser: CurrentUserType, projectId: string) {
    await this.ensureTables();
    await this.requireTeamAccess(currentUser, projectId);

    const res = await this.dbAdmin.execute(sql`
      SELECT * FROM (
        SELECT m.id, m.project_id, m.author_id, m.content, m.created_at,
          u.first_name, u.last_name, u.avatar_reference
        FROM cofounder_room_messages m
        INNER JOIN users u ON u.id = m.author_id
        WHERE m.project_id = ${projectId}::uuid AND m.status = 'published'
        ORDER BY m.created_at DESC
        LIMIT 200
      ) latest
      ORDER BY created_at ASC
    `);

    const messages = await Promise.all(
      extractRows(res).map((row) => this.mapMessage(row, currentUser.userId)),
    );
    return { messages };
  }

  private async mapMessage(row: Record<string, unknown>, viewerId: string) {
    return {
      id: toStr(row.id),
      projectId: toStr(row.project_id),
      authorId: toStr(row.author_id),
      content: toStr(row.content),
      createdAt: toIso(row.created_at),
      isMine: toStr(row.author_id) === viewerId,
      author: {
        id: toStr(row.author_id),
        firstName: toStr(row.first_name),
        lastName: toStr(row.last_name),
        avatarUrl: await this.resolveImageUrl(toNullableStr(row.avatar_reference)),
      },
    };
  }

  async postMessage(currentUser: CurrentUserType, projectId: string, rawBody: unknown) {
    await this.ensureTables();
    const project = await this.requireTeamAccess(currentUser, projectId);
    if (!["active", "completed"].includes(toStr(project.status))) {
      throw new BadRequestException("Czat jest dostępny tylko w aktywnych projektach.");
    }

    const body = isPlainObject(rawBody) ? rawBody : {};
    if (typeof body.content !== "string") {
      throw new BadRequestException("Czat zespołu obsługuje wyłącznie wiadomości tekstowe.");
    }
    const content = body.content.replace(/\r\n/g, "\n").trim();
    if (content.length < 1) {
      throw new BadRequestException("Wiadomość nie może być pusta.");
    }
    if (content.length > 800) {
      throw new BadRequestException("Wiadomość może mieć maksymalnie 800 znaków.");
    }
    assertSafeTeamChatMessage(content);

    const rateRes = await this.dbAdmin.execute(sql`
      SELECT COUNT(*)::int AS total FROM cofounder_room_messages
      WHERE author_id = ${currentUser.userId}::uuid
        AND created_at >= NOW() - INTERVAL '1 minute'
    `);
    if (toInt(extractRows(rateRes)[0]?.total) >= MAX_MESSAGES_PER_MINUTE) {
      throw new BadRequestException("Za dużo wiadomości w krótkim czasie. Zwolnij na chwilę.");
    }

    const insertRes = await this.dbAdmin.execute(sql`
      INSERT INTO cofounder_room_messages (project_id, author_id, content, status)
      VALUES (${projectId}::uuid, ${currentUser.userId}::uuid, ${content}, 'published')
      RETURNING id, project_id, author_id, content, created_at
    `);
    const row = extractRows(insertRes)[0];
    if (!row) {
      throw new InternalServerErrorException("Nie udało się zapisać wiadomości.");
    }
    const userRes = await this.dbAdmin.execute(sql`
      SELECT first_name, last_name, avatar_reference FROM users
      WHERE id = ${currentUser.userId}::uuid LIMIT 1
    `);
    const userRow = extractRows(userRes)[0] ?? {};

    return { message: await this.mapMessage({ ...row, ...userRow }, currentUser.userId) };
  }

  // ---------------------------------------------------------------------------
  // Reporting & moderation (DSA)
  // ---------------------------------------------------------------------------

  async reportProject(currentUser: CurrentUserType, projectId: string, rawBody: unknown) {
    await this.ensureTables();
    const project = await this.loadProject(currentUser.tenantId, projectId);
    if (!["active", "flagged"].includes(toStr(project.status))) {
      throw new NotFoundException("Nie znaleziono projektu.");
    }
    if (toStr(project.owner_id) === currentUser.userId) {
      throw new BadRequestException("Nie możesz zgłosić własnego projektu.");
    }

    const body = isPlainObject(rawBody) ? rawBody : {};
    const reason = toStr(body.reason, "Nieodpowiednia treść").trim().slice(0, 300);
    if (reason.length < 3) {
      throw new BadRequestException("Podaj powód zgłoszenia (minimum 3 znaki).");
    }

    await this.dbAdmin.execute(sql`
      INSERT INTO cofounder_project_reports (project_id, reporter_id, reason)
      VALUES (${projectId}::uuid, ${currentUser.userId}::uuid, ${reason})
      ON CONFLICT (project_id, reporter_id) DO UPDATE SET reason = EXCLUDED.reason
    `);
    const countRes = await this.dbAdmin.execute(sql`
      SELECT COUNT(*)::int AS total FROM cofounder_project_reports
      WHERE project_id = ${projectId}::uuid
    `);
    const reportsCount = toInt(extractRows(countRes)[0]?.total);
    const autoHidden = reportsCount >= AUTO_FLAG_REPORT_THRESHOLD;

    await this.dbAdmin.execute(sql`
      UPDATE cofounder_projects
      SET reports_count = ${reportsCount},
        status = CASE WHEN ${autoHidden} AND status = 'active' THEN 'flagged' ELSE status END,
        updated_at = NOW()
      WHERE id = ${projectId}::uuid
    `);

    return { reported: true, autoHidden };
  }

  async getAdminModerationQueue(currentUser: CurrentUserType) {
    await this.ensureTables();

    const [projectsRes, reportsRes] = await Promise.all([
      this.dbAdmin.execute(sql`
        SELECT ${PROJECT_COLUMNS}, u.first_name AS owner_first_name, u.last_name AS owner_last_name
        FROM cofounder_projects p
        LEFT JOIN users u ON u.id = p.owner_id
        WHERE p.tenant_id = ${currentUser.tenantId}::uuid
          AND p.status <> 'removed'
          AND (p.reports_count > 0 OR p.status = 'flagged')
        ORDER BY p.reports_count DESC, p.created_at DESC
        LIMIT 50
      `),
      this.dbAdmin.execute(sql`
        SELECT r.project_id, r.reporter_id, r.reason, r.created_at
        FROM cofounder_project_reports r
        INNER JOIN cofounder_projects p ON p.id = r.project_id
        WHERE p.tenant_id = ${currentUser.tenantId}::uuid
        ORDER BY r.created_at DESC
        LIMIT 300
      `),
    ]);

    const reportsByProject = new Map<
      string,
      Array<{ reporterId: string; reason: string; createdAt: string }>
    >();
    for (const row of extractRows(reportsRes)) {
      const key = toStr(row.project_id);
      const list = reportsByProject.get(key) ?? [];
      list.push({
        reporterId: toStr(row.reporter_id),
        reason: toStr(row.reason),
        createdAt: toIso(row.created_at),
      });
      reportsByProject.set(key, list);
    }

    const reportedProjects = extractRows(projectsRes).map((row) => {
      const id = toStr(row.id);
      return {
        id,
        ownerId: toStr(row.owner_id),
        title: toStr(row.title),
        oneLiner: toStr(row.one_liner),
        description: toStr(row.description),
        projectType: toStr(row.project_type),
        stage: toStr(row.stage),
        status: toStr(row.status),
        reportsCount: toInt(row.reports_count),
        moderationReason: toNullableStr(row.moderation_reason),
        createdAt: toIso(row.created_at),
        owner: {
          id: toStr(row.owner_id),
          firstName: toStr(row.owner_first_name),
          lastName: toStr(row.owner_last_name),
        },
        reports: reportsByProject.get(id) ?? [],
      };
    });

    return { reportedProjects };
  }

  async resolveReportedProject(currentUser: CurrentUserType, projectId: string, rawBody: unknown) {
    await this.ensureTables();
    await this.loadProject(currentUser.tenantId, projectId);

    const body = isPlainObject(rawBody) ? rawBody : {};
    const action = toStr(body.action).trim().toLowerCase();
    if (action !== "restore" && action !== "remove") {
      throw new BadRequestException("Dozwolone akcje to: restore lub remove.");
    }
    // DSA Art. 17 — statement of reasons for moderation decisions.
    const reason = toStr(body.reason).trim().slice(0, 600) || null;
    if (reason) assertSafeText(reason, "Uzasadnienie moderacji");

    if (action === "restore") {
      await this.dbAdmin.execute(sql`
        DELETE FROM cofounder_project_reports WHERE project_id = ${projectId}::uuid
      `);
      await this.dbAdmin.execute(sql`
        UPDATE cofounder_projects
        SET status = 'active', reports_count = 0, moderation_reason = NULL, updated_at = NOW()
        WHERE id = ${projectId}::uuid
      `);
      return { status: "active" };
    }

    await this.dbAdmin.execute(sql`
      UPDATE cofounder_projects
      SET status = 'removed', moderation_reason = ${reason}, updated_at = NOW()
      WHERE id = ${projectId}::uuid
    `);
    return { status: "removed" };
  }
}
