import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { sql } from "drizzle-orm";
import slugify from "slugify";
import { validate as uuidValidate } from "uuid";

import { assertSafeText } from "src/social/moderation.util";
import { DB_ADMIN } from "src/storage/db/db.providers";

import type { OnModuleInit } from "@nestjs/common";
import type { DatabasePg } from "src/common";
import type { CurrentUserType } from "src/common/types/current-user.type";

export const SUPER_ADMIN_EMAIL = "tyberiusz.wylon@gmail.com";

export type SelectablePersonaSlug = "uczen" | "nauczyciel" | "rodzic";

export interface PlatformRoleRecord {
  slug: string;
  tenantId: string;
  name: string;
  description: string;
  colorHex: string;
  isSystem: boolean;
  isSelectableAtAuth: boolean;
  createdAt: string;
}

export interface VolunteerApplicationRecord {
  id: string;
  tenantId: string;
  userId: string;
  persona: string;
  motivation: string;
  courseTopicIdea: string;
  experience: string;
  availability: string;
  status: string;
  adminNote: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  applicant?: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface PlatformRolesMeResponse {
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isContentCreator: boolean;
  isVolunteer: boolean;
  systemRoleSlugs: string[];
  primaryPersona: string | null;
  canChangePersona: boolean;
  directRoleSlugs: string[];
  groupRoleSlugs: string[];
  effectiveRoleSlugs: string[];
  roles: PlatformRoleRecord[];
  volunteerApplication: VolunteerApplicationRecord | null;
}

interface SystemRoleSeed {
  slug: string;
  name: string;
  description: string;
  colorHex: string;
  isSelectableAtAuth: boolean;
}

const SYSTEM_ROLES_SEED: SystemRoleSeed[] = [
  {
    slug: "uczen",
    name: "Uczeń",
    description: "Uczestnik platformy, uczy się z kursów, bierze udział w społeczności i projektach.",
    colorHex: "#6C5CFF",
    isSelectableAtAuth: true,
  },
  {
    slug: "nauczyciel",
    name: "Nauczyciel",
    description: "Prowadzi zajęcia, korzysta ze scenariuszy i wspiera rozwój uczniów.",
    colorHex: "#0EA5E9",
    isSelectableAtAuth: true,
  },
  {
    slug: "rodzic",
    name: "Rodzic",
    description: "Wspiera młodzież w rozwoju kompetencji przyszłości i dobrostanu cyfrowego.",
    colorHex: "#10B981",
    isSelectableAtAuth: true,
  },
  {
    slug: "volunteer",
    name: "Volunteer",
    description: "Zatwierdzony wolontariusz z uprawnieniem do tworzenia kursów i mikro-aktywności.",
    colorHex: "#F59E0B",
    isSelectableAtAuth: false,
  },
];

const ALLOWED_SYSTEM_ROLES = new Set(["student", "content_creator", "admin"]);
const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

function extractRows(result: unknown): Record<string, unknown>[] {
  if (Array.isArray(result)) {
    return result.filter(
      (item): item is Record<string, unknown> => typeof item === "object" && item !== null,
    );
  }
  if (typeof result === "object" && result !== null && "rows" in result) {
    const rows = (result as { rows: unknown }).rows;
    if (Array.isArray(rows)) {
      return rows.filter(
        (item): item is Record<string, unknown> => typeof item === "object" && item !== null,
      );
    }
  }
  return [];
}

function toStr(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function toNullableStr(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function toInt(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return Math.trunc(value);
  if (typeof value === "string") {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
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

function normalizeRoleSlug(raw: string): string {
  const normalized = slugify(raw, {
    lower: true,
    strict: true,
    locale: "pl",
  })
    .replace(/-/g, "_")
    .slice(0, 48);
  return normalized;
}

function parseStringArray(raw: unknown, label: string): string[] {
  if (!Array.isArray(raw)) {
    throw new BadRequestException(`Pole ${label} musi być tablicą.`);
  }
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

function extractLocalizedTitle(raw: unknown): string {
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw) as unknown;
      return extractLocalizedTitle(parsed);
    } catch {
      return raw;
    }
  }
  if (isPlainObject(raw)) {
    const pl = raw.pl;
    if (typeof pl === "string" && pl.trim().length > 0) return pl.trim();
    const en = raw.en;
    if (typeof en === "string" && en.trim().length > 0) return en.trim();
    for (const val of Object.values(raw)) {
      if (typeof val === "string" && val.trim().length > 0) return val.trim();
    }
  }
  return "";
}

function mapRoleRow(row: Record<string, unknown>): PlatformRoleRecord {
  return {
    slug: toStr(row.slug),
    tenantId: toStr(row.tenant_id),
    name: toStr(row.name),
    description: toStr(row.description),
    colorHex: toStr(row.color_hex, "#6C5CFF"),
    isSystem: Boolean(row.is_system),
    isSelectableAtAuth: Boolean(row.is_selectable_at_auth),
    createdAt: toIso(row.created_at),
  };
}

function mapVolunteerApplicationRow(
  row: Record<string, unknown>,
  includeApplicant = false,
): VolunteerApplicationRecord {
  const base: VolunteerApplicationRecord = {
    id: toStr(row.id),
    tenantId: toStr(row.tenant_id),
    userId: toStr(row.user_id),
    persona: toStr(row.persona, "uczen"),
    motivation: toStr(row.motivation),
    courseTopicIdea: toStr(row.course_topic_idea),
    experience: toStr(row.experience),
    availability: toStr(row.availability),
    status: toStr(row.status, "pending"),
    adminNote: toNullableStr(row.admin_note),
    reviewedBy: toNullableStr(row.reviewed_by),
    reviewedAt: row.reviewed_at ? toIso(row.reviewed_at) : null,
    createdAt: toIso(row.created_at),
  };

  if (includeApplicant) {
    base.applicant = {
      firstName: toStr(row.first_name),
      lastName: toStr(row.last_name),
      email: toStr(row.email),
    };
  }

  return base;
}

@Injectable()
export class PlatformRolesService implements OnModuleInit {
  private readonly logger = new Logger(PlatformRolesService.name);
  private tablesReady = false;
  private ensurePromise: Promise<void> | null = null;

  constructor(@Inject(DB_ADMIN) private readonly dbAdmin: DatabasePg) {}

  async onModuleInit(): Promise<void> {
    try {
      await this.ensureTables();
    } catch (error) {
      this.logger.warn(
        `PlatformRoles tables init deferred: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async ensureTables(): Promise<void> {
    if (this.tablesReady) return;
    if (this.ensurePromise) return this.ensurePromise;

    this.ensurePromise = (async () => {
      try {
        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS platform_custom_roles (
            slug TEXT PRIMARY KEY,
            tenant_id UUID NOT NULL,
            name TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            color_hex TEXT NOT NULL DEFAULT '#6C5CFF',
            is_system BOOLEAN NOT NULL DEFAULT false,
            is_selectable_at_auth BOOLEAN NOT NULL DEFAULT false,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        `);

        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS user_platform_roles (
            user_id UUID NOT NULL,
            role_slug TEXT NOT NULL,
            granted_by UUID,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            PRIMARY KEY (user_id, role_slug)
          )
        `);

        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS group_platform_roles (
            group_id UUID NOT NULL,
            role_slug TEXT NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            PRIMARY KEY (group_id, role_slug)
          )
        `);

        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS course_target_roles (
            course_id UUID NOT NULL,
            role_slug TEXT NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            PRIMARY KEY (course_id, role_slug)
          )
        `);

        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS volunteer_applications (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            tenant_id UUID NOT NULL,
            user_id UUID NOT NULL,
            persona TEXT NOT NULL DEFAULT 'uczen',
            motivation TEXT NOT NULL,
            course_topic_idea TEXT NOT NULL,
            experience TEXT NOT NULL,
            availability TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            admin_note TEXT,
            reviewed_by UUID,
            reviewed_at TIMESTAMPTZ,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        `);

        await this.dbAdmin.execute(sql`
          CREATE INDEX IF NOT EXISTS idx_volunteer_applications_tenant_status
          ON volunteer_applications (tenant_id, status, created_at DESC)
        `);

        const tenantsRes = await this.dbAdmin.execute(sql`
          SELECT id FROM tenants ORDER BY created_at ASC LIMIT 20
        `);
        const firstTenantId = toNullableStr(extractRows(tenantsRes)[0]?.id);
        if (firstTenantId) {
          await this.seedSystemRolesForTenant(firstTenantId);
        }

        this.tablesReady = true;
      } finally {
        this.ensurePromise = null;
      }
    })();

    return this.ensurePromise;
  }

  private async seedSystemRolesForTenant(tenantId: string): Promise<void> {
    for (const role of SYSTEM_ROLES_SEED) {
      await this.dbAdmin.execute(sql`
        INSERT INTO platform_custom_roles (
          slug, tenant_id, name, description, color_hex, is_system, is_selectable_at_auth
        )
        VALUES (
          ${role.slug},
          ${tenantId}::uuid,
          ${role.name},
          ${role.description},
          ${role.colorHex},
          true,
          ${role.isSelectableAtAuth}
        )
        ON CONFLICT (slug) DO NOTHING
      `);
    }
  }

  async assertSuperAdmin(userId: string): Promise<void> {
    const res = await this.dbAdmin.execute(sql`
      SELECT LOWER(email) AS email
      FROM users
      WHERE id = ${userId}::uuid
        AND deleted_at IS NULL
      LIMIT 1
    `);
    const email = toNullableStr(extractRows(res)[0]?.email)?.trim().toLowerCase();
    if (email !== SUPER_ADMIN_EMAIL) {
      throw new ForbiddenException("Ta akcja jest dostępna wyłącznie dla Super Admina.");
    }
  }

  private async getUserEmail(userId: string): Promise<string | null> {
    const res = await this.dbAdmin.execute(sql`
      SELECT LOWER(email) AS email
      FROM users
      WHERE id = ${userId}::uuid
        AND deleted_at IS NULL
      LIMIT 1
    `);
    return toNullableStr(extractRows(res)[0]?.email)?.trim().toLowerCase() ?? null;
  }

  private async getTenantRoles(tenantId: string): Promise<PlatformRoleRecord[]> {
    await this.seedSystemRolesForTenant(tenantId);
    const res = await this.dbAdmin.execute(sql`
      SELECT slug, tenant_id, name, description, color_hex, is_system, is_selectable_at_auth, created_at
      FROM platform_custom_roles
      WHERE is_system = true OR tenant_id = ${tenantId}::uuid
      ORDER BY is_system DESC, is_selectable_at_auth DESC, created_at ASC, slug ASC
    `);
    return extractRows(res).map(mapRoleRow);
  }

  private async assertValidRoleSlugs(tenantId: string, roleSlugs: string[]): Promise<void> {
    if (roleSlugs.length === 0) return;
    const roles = await this.getTenantRoles(tenantId);
    const validSlugs = new Set(roles.map((r) => r.slug));
    const unknown = roleSlugs.filter((slug) => !validSlugs.has(slug));
    if (unknown.length > 0) {
      throw new BadRequestException(`Nieznane role: ${unknown.join(", ")}.`);
    }
  }

  private async getUserRoleContext(tenantId: string, userId: string) {
    const [email, sysRolesRes, directRolesRes, groupRolesRes, roles, appRes] = await Promise.all([
      this.getUserEmail(userId),
      this.dbAdmin.execute(sql`
        SELECT pr.slug
        FROM permission_user_roles pur
        INNER JOIN permission_roles pr ON pr.id = pur.role_id
        WHERE pur.user_id = ${userId}::uuid
          AND pr.tenant_id = ${tenantId}::uuid
      `),
      this.dbAdmin.execute(sql`
        SELECT upr.role_slug
        FROM user_platform_roles upr
        WHERE upr.user_id = ${userId}::uuid
      `),
      this.dbAdmin.execute(sql`
        SELECT DISTINCT gpr.role_slug
        FROM group_users gu
        INNER JOIN groups g ON g.id = gu.group_id
        INNER JOIN group_platform_roles gpr ON gpr.group_id = g.id
        WHERE gu.user_id = ${userId}::uuid
          AND g.tenant_id = ${tenantId}::uuid
      `),
      this.getTenantRoles(tenantId),
      this.dbAdmin.execute(sql`
        SELECT id, tenant_id, user_id, persona, motivation, course_topic_idea, experience, availability,
               status, admin_note, reviewed_by, reviewed_at, created_at
        FROM volunteer_applications
        WHERE tenant_id = ${tenantId}::uuid
          AND user_id = ${userId}::uuid
        ORDER BY created_at DESC
        LIMIT 1
      `),
    ]);

    const roleMap = new Map(roles.map((r) => [r.slug, r]));
    const systemRoleSlugs = Array.from(new Set(extractRows(sysRolesRes).map((r) => toStr(r.slug)).filter(Boolean)));
    const directRoleSlugs = Array.from(
      new Set(extractRows(directRolesRes).map((r) => toStr(r.role_slug)).filter((s) => roleMap.has(s))),
    );
    const groupRoleSlugs = Array.from(
      new Set(extractRows(groupRolesRes).map((r) => toStr(r.role_slug)).filter((s) => roleMap.has(s))),
    );
    const effectiveRoleSlugs = Array.from(new Set([...directRoleSlugs, ...groupRoleSlugs]));
    const primaryPersona =
      directRoleSlugs.find((slug) => roleMap.get(slug)?.isSelectableAtAuth === true) ?? null;

    const latestAppRow = extractRows(appRes)[0];
    const volunteerApplication = latestAppRow ? mapVolunteerApplicationRow(latestAppRow) : null;

    const isSuperAdmin = email === SUPER_ADMIN_EMAIL;
    const isAdmin = systemRoleSlugs.includes("admin");
    const isContentCreator = systemRoleSlugs.includes("content_creator");
    const isVolunteer = effectiveRoleSlugs.includes("volunteer");

    return {
      isSuperAdmin,
      isAdmin,
      isContentCreator,
      isVolunteer,
      systemRoleSlugs,
      primaryPersona,
      canChangePersona: !primaryPersona || isSuperAdmin,
      directRoleSlugs,
      groupRoleSlugs,
      effectiveRoleSlugs,
      roles,
      volunteerApplication,
    };
  }

  async getPublicPersonas() {
    await this.ensureTables();
    const res = await this.dbAdmin.execute(sql`
      SELECT slug, name, description, color_hex
      FROM platform_custom_roles
      WHERE is_selectable_at_auth = true
      ORDER BY
        CASE slug
          WHEN 'uczen' THEN 0
          WHEN 'nauczyciel' THEN 1
          WHEN 'rodzic' THEN 2
          ELSE 3
        END ASC,
        created_at ASC
    `);

    const rows = extractRows(res);
    if (rows.length === 0) {
      return {
        personas: SYSTEM_ROLES_SEED.filter((r) => r.isSelectableAtAuth).map((r) => ({
          slug: r.slug,
          name: r.name,
          description: r.description,
          colorHex: r.colorHex,
        })),
      };
    }

    return {
      personas: rows.map((row) => ({
        slug: toStr(row.slug),
        name: toStr(row.name),
        description: toStr(row.description),
        colorHex: toStr(row.color_hex, "#6C5CFF"),
      })),
    };
  }

  async getMe(currentUser: CurrentUserType): Promise<PlatformRolesMeResponse> {
    await this.ensureTables();
    return this.getUserRoleContext(currentUser.tenantId, currentUser.userId);
  }

  async updateMyPersona(currentUser: CurrentUserType, rawBody: unknown) {
    await this.ensureTables();
    if (!isPlainObject(rawBody)) {
      throw new BadRequestException("Nieprawidłowe dane persony.");
    }
    const persona = toStr(rawBody.persona).trim().toLowerCase();
    if (!persona) {
      throw new BadRequestException("Wybierz rolę początkową.");
    }

    const selectableRes = await this.dbAdmin.execute(sql`
      SELECT slug
      FROM platform_custom_roles
      WHERE slug = ${persona}
        AND is_selectable_at_auth = true
      LIMIT 1
    `);
    if (extractRows(selectableRes).length === 0) {
      throw new BadRequestException("Dozwolone role początkowe to: uczen, nauczyciel lub rodzic.");
    }

    const existingPersonaRes = await this.dbAdmin.execute(sql`
      SELECT upr.role_slug
      FROM user_platform_roles upr
      INNER JOIN platform_custom_roles pcr ON pcr.slug = upr.role_slug
      WHERE upr.user_id = ${currentUser.userId}::uuid
        AND pcr.is_selectable_at_auth = true
      ORDER BY upr.created_at ASC
      LIMIT 1
    `);
    const existingPersona = toNullableStr(extractRows(existingPersonaRes)[0]?.role_slug);

    if (existingPersona) {
      if (existingPersona === persona) {
        return { primaryPersona: existingPersona };
      }
      const email = await this.getUserEmail(currentUser.userId);
      if (email !== SUPER_ADMIN_EMAIL) {
        throw new ForbiddenException(
          "Rola została już wybrana przy logowaniu. Zmianę roli może wykonać wyłącznie Super Admin.",
        );
      }
    }

    await this.dbAdmin.execute(sql`
      DELETE FROM user_platform_roles
      WHERE user_id = ${currentUser.userId}::uuid
        AND role_slug IN (
          SELECT slug FROM platform_custom_roles WHERE is_selectable_at_auth = true
        )
    `);

    await this.dbAdmin.execute(sql`
      INSERT INTO user_platform_roles (user_id, role_slug, granted_by)
      VALUES (${currentUser.userId}::uuid, ${persona}, ${currentUser.userId}::uuid)
      ON CONFLICT (user_id, role_slug) DO NOTHING
    `);

    return { primaryPersona: persona };
  }

  async getCourseTags(currentUser: CurrentUserType) {
    await this.ensureTables();
    await this.seedSystemRolesForTenant(currentUser.tenantId);

    const res = await this.dbAdmin.execute(sql`
      SELECT ctr.course_id, r.slug, r.name, r.color_hex
      FROM course_target_roles ctr
      INNER JOIN courses c ON c.id = ctr.course_id
      INNER JOIN platform_custom_roles r ON r.slug = ctr.role_slug
      WHERE c.tenant_id = ${currentUser.tenantId}::uuid
        AND c.is_archived = false
      ORDER BY r.is_system DESC, r.name ASC
    `);

    const courseTags: Record<string, Array<{ slug: string; name: string; colorHex: string }>> = {};
    for (const row of extractRows(res)) {
      const courseId = toStr(row.course_id);
      const list = courseTags[courseId] ?? [];
      list.push({
        slug: toStr(row.slug),
        name: toStr(row.name),
        colorHex: toStr(row.color_hex, "#6C5CFF"),
      });
      courseTags[courseId] = list;
    }

    return { courseTags };
  }

  async createVolunteerApplication(currentUser: CurrentUserType, rawBody: unknown) {
    await this.ensureTables();
    if (!isPlainObject(rawBody)) {
      throw new BadRequestException("Nieprawidłowe dane ankiety wolontariusza.");
    }

    const motivation = toStr(rawBody.motivation).trim().slice(0, 1500);
    const courseTopicIdea = toStr(rawBody.courseTopicIdea).trim().slice(0, 1000);
    const experience = toStr(rawBody.experience).trim().slice(0, 1500);
    const availability = toStr(rawBody.availability).trim().slice(0, 500);

    if (motivation.length < 10) {
      throw new BadRequestException("Opisz swoją motywację (minimum 10 znaków).");
    }
    if (courseTopicIdea.length < 5) {
      throw new BadRequestException("Podaj pomysł na kurs lub lekcję (minimum 5 znaków).");
    }
    if (experience.length < 5) {
      throw new BadRequestException("Opisz swoje doświadczenie (minimum 5 znaków).");
    }
    if (availability.length < 3) {
      throw new BadRequestException("Podaj swoją dostępność czasową (minimum 3 znaki).");
    }

    assertSafeText(motivation, "Motywacja");
    assertSafeText(courseTopicIdea, "Pomysł na kurs");
    assertSafeText(experience, "Doświadczenie");
    assertSafeText(availability, "Dostępność");

    const ctx = await this.getUserRoleContext(currentUser.tenantId, currentUser.userId);
    if (ctx.isVolunteer) {
      throw new BadRequestException("Masz już nadaną rolę Volunteer.");
    }

    const pendingRes = await this.dbAdmin.execute(sql`
      SELECT id
      FROM volunteer_applications
      WHERE tenant_id = ${currentUser.tenantId}::uuid
        AND user_id = ${currentUser.userId}::uuid
        AND status = 'pending'
      LIMIT 1
    `);
    if (extractRows(pendingRes).length > 0) {
      throw new ConflictException("Masz już oczekujące zgłoszenie na Wolontariusza.");
    }

    const persona = ctx.primaryPersona ?? "uczen";
    const insertRes = await this.dbAdmin.execute(sql`
      INSERT INTO volunteer_applications (
        tenant_id, user_id, persona, motivation, course_topic_idea, experience, availability, status
      )
      VALUES (
        ${currentUser.tenantId}::uuid,
        ${currentUser.userId}::uuid,
        ${persona},
        ${motivation},
        ${courseTopicIdea},
        ${experience},
        ${availability},
        'pending'
      )
      RETURNING id, tenant_id, user_id, persona, motivation, course_topic_idea, experience, availability,
                status, admin_note, reviewed_by, reviewed_at, created_at
    `);
    const row = extractRows(insertRes)[0];
    if (!row) {
      throw new BadRequestException("Nie udało się zapisać ankiety wolontariusza.");
    }

    return { application: mapVolunteerApplicationRow(row) };
  }

  async getMyVolunteerApplication(currentUser: CurrentUserType) {
    await this.ensureTables();
    const res = await this.dbAdmin.execute(sql`
      SELECT id, tenant_id, user_id, persona, motivation, course_topic_idea, experience, availability,
             status, admin_note, reviewed_by, reviewed_at, created_at
      FROM volunteer_applications
      WHERE tenant_id = ${currentUser.tenantId}::uuid
        AND user_id = ${currentUser.userId}::uuid
      ORDER BY created_at DESC
      LIMIT 1
    `);
    const row = extractRows(res)[0];
    return { application: row ? mapVolunteerApplicationRow(row) : null };
  }

  async getSuperAdminOverview(currentUser: CurrentUserType) {
    await this.ensureTables();
    await this.assertSuperAdmin(currentUser.userId);

    const tenantId = currentUser.tenantId;
    const [
      roles,
      groupsRes,
      groupRolesRes,
      coursesRes,
      courseRolesRes,
      usersRes,
      userSysRolesRes,
      userPlatformRolesRes,
      groupUsersRes,
      volunteerAppsRes,
    ] = await Promise.all([
      this.getTenantRoles(tenantId),
      this.dbAdmin.execute(sql`
        SELECT
          g.id,
          g.name,
          g.base_language,
          g.created_at,
          (SELECT COUNT(*)::int FROM group_users gu WHERE gu.group_id = g.id AND gu.tenant_id = ${tenantId}::uuid) AS member_count
        FROM groups g
        WHERE g.tenant_id = ${tenantId}::uuid
        ORDER BY g.created_at ASC
      `),
      this.dbAdmin.execute(sql`
        SELECT gpr.group_id, gpr.role_slug
        FROM group_platform_roles gpr
        INNER JOIN groups g ON g.id = gpr.group_id
        WHERE g.tenant_id = ${tenantId}::uuid
      `),
      this.dbAdmin.execute(sql`
        SELECT id, title, status, base_language, created_at
        FROM courses
        WHERE tenant_id = ${tenantId}::uuid
          AND is_archived = false
        ORDER BY created_at DESC
      `),
      this.dbAdmin.execute(sql`
        SELECT ctr.course_id, ctr.role_slug
        FROM course_target_roles ctr
        INNER JOIN courses c ON c.id = ctr.course_id
        WHERE c.tenant_id = ${tenantId}::uuid
          AND c.is_archived = false
      `),
      this.dbAdmin.execute(sql`
        SELECT id, first_name, last_name, email
        FROM users
        WHERE tenant_id = ${tenantId}::uuid
          AND deleted_at IS NULL
          AND archived = false
        ORDER BY first_name ASC, last_name ASC, email ASC
      `),
      this.dbAdmin.execute(sql`
        SELECT pur.user_id, pr.slug
        FROM permission_user_roles pur
        INNER JOIN permission_roles pr ON pr.id = pur.role_id
        WHERE pr.tenant_id = ${tenantId}::uuid
      `),
      this.dbAdmin.execute(sql`
        SELECT upr.user_id, upr.role_slug
        FROM user_platform_roles upr
        INNER JOIN users u ON u.id = upr.user_id
        WHERE u.tenant_id = ${tenantId}::uuid
          AND u.deleted_at IS NULL
      `),
      this.dbAdmin.execute(sql`
        SELECT gu.user_id, gu.group_id
        FROM group_users gu
        INNER JOIN groups g ON g.id = gu.group_id
        WHERE g.tenant_id = ${tenantId}::uuid
      `),
      this.dbAdmin.execute(sql`
        SELECT
          va.id, va.tenant_id, va.user_id, va.persona, va.motivation, va.course_topic_idea,
          va.experience, va.availability, va.status, va.admin_note, va.reviewed_by, va.reviewed_at,
          va.created_at, u.first_name, u.last_name, u.email
        FROM volunteer_applications va
        INNER JOIN users u ON u.id = va.user_id
        WHERE va.tenant_id = ${tenantId}::uuid
        ORDER BY
          CASE WHEN va.status = 'pending' THEN 0 ELSE 1 END ASC,
          va.created_at DESC
      `),
    ]);

    const groupRolesMap = new Map<string, string[]>();
    for (const row of extractRows(groupRolesRes)) {
      const gid = toStr(row.group_id);
      const list = groupRolesMap.get(gid) ?? [];
      list.push(toStr(row.role_slug));
      groupRolesMap.set(gid, list);
    }

    const courseRolesMap = new Map<string, string[]>();
    for (const row of extractRows(courseRolesRes)) {
      const cid = toStr(row.course_id);
      const list = courseRolesMap.get(cid) ?? [];
      list.push(toStr(row.role_slug));
      courseRolesMap.set(cid, list);
    }

    const userSysRolesMap = new Map<string, string[]>();
    for (const row of extractRows(userSysRolesRes)) {
      const uid = toStr(row.user_id);
      const list = userSysRolesMap.get(uid) ?? [];
      list.push(toStr(row.slug));
      userSysRolesMap.set(uid, list);
    }

    const userPlatformRolesMap = new Map<string, string[]>();
    for (const row of extractRows(userPlatformRolesRes)) {
      const uid = toStr(row.user_id);
      const list = userPlatformRolesMap.get(uid) ?? [];
      list.push(toStr(row.role_slug));
      userPlatformRolesMap.set(uid, list);
    }

    const userGroupIdsMap = new Map<string, string[]>();
    for (const row of extractRows(groupUsersRes)) {
      const uid = toStr(row.user_id);
      const list = userGroupIdsMap.get(uid) ?? [];
      list.push(toStr(row.group_id));
      userGroupIdsMap.set(uid, list);
    }

    const groups = extractRows(groupsRes).map((row) => {
      const id = toStr(row.id);
      return {
        id,
        name: extractLocalizedTitle(row.name) || "Grupa bez nazwy",
        memberCount: toInt(row.member_count),
        roleSlugs: Array.from(new Set(groupRolesMap.get(id) ?? [])),
        createdAt: toIso(row.created_at),
      };
    });

    const courses = extractRows(coursesRes).map((row) => {
      const id = toStr(row.id);
      return {
        id,
        title: extractLocalizedTitle(row.title) || "Kurs bez nazwy",
        status: toStr(row.status),
        targetRoleSlugs: Array.from(new Set(courseRolesMap.get(id) ?? [])),
      };
    });

    const users = extractRows(usersRes).map((row) => {
      const id = toStr(row.id);
      const email = toStr(row.email);
      return {
        id,
        firstName: toStr(row.first_name),
        lastName: toStr(row.last_name),
        email,
        isSuperAdmin: email.trim().toLowerCase() === SUPER_ADMIN_EMAIL,
        systemRoleSlugs: Array.from(new Set(userSysRolesMap.get(id) ?? [])),
        platformRoleSlugs: Array.from(new Set(userPlatformRolesMap.get(id) ?? [])),
        groupIds: Array.from(new Set(userGroupIdsMap.get(id) ?? [])),
      };
    });

    const volunteerApplications = extractRows(volunteerAppsRes).map((row) =>
      mapVolunteerApplicationRow(row, true),
    );

    return {
      roles,
      groups,
      courses,
      users,
      volunteerApplications,
    };
  }

  async createCustomRole(currentUser: CurrentUserType, rawBody: unknown) {
    await this.ensureTables();
    await this.assertSuperAdmin(currentUser.userId);

    if (!isPlainObject(rawBody)) {
      throw new BadRequestException("Nieprawidłowe dane roli.");
    }

    const name = toStr(rawBody.name).trim().slice(0, 60);
    if (name.length < 2) {
      throw new BadRequestException("Nazwa roli musi mieć co najmniej 2 znaki.");
    }
    const description = toStr(rawBody.description).trim().slice(0, 300);
    const rawSlug = toStr(rawBody.slug).trim() || name;
    const slug = normalizeRoleSlug(rawSlug);
    if (slug.length < 2) {
      throw new BadRequestException("Nieprawidłowy identyfikator (slug) roli.");
    }

    const requestedColor = toStr(rawBody.colorHex, "#6C5CFF").trim();
    const colorHex = HEX_COLOR_PATTERN.test(requestedColor) ? requestedColor : "#6C5CFF";

    assertSafeText(name, "Nazwa roli");
    if (description) assertSafeText(description, "Opis roli");

    const existingRes = await this.dbAdmin.execute(sql`
      SELECT slug FROM platform_custom_roles WHERE slug = ${slug} LIMIT 1
    `);
    if (extractRows(existingRes).length > 0) {
      throw new ConflictException(`Rola o identyfikatorze "${slug}" już istnieje.`);
    }

    const insertRes = await this.dbAdmin.execute(sql`
      INSERT INTO platform_custom_roles (
        slug, tenant_id, name, description, color_hex, is_system, is_selectable_at_auth
      )
      VALUES (
        ${slug},
        ${currentUser.tenantId}::uuid,
        ${name},
        ${description},
        ${colorHex},
        false,
        false
      )
      RETURNING slug, tenant_id, name, description, color_hex, is_system, is_selectable_at_auth, created_at
    `);
    const row = extractRows(insertRes)[0];
    if (!row) {
      throw new BadRequestException("Nie udało się utworzyć roli.");
    }

    return { role: mapRoleRow(row) };
  }

  async deleteCustomRole(currentUser: CurrentUserType, slug: string) {
    await this.ensureTables();
    await this.assertSuperAdmin(currentUser.userId);

    const normalized = slug.trim().toLowerCase();
    const res = await this.dbAdmin.execute(sql`
      SELECT slug, is_system, tenant_id
      FROM platform_custom_roles
      WHERE slug = ${normalized}
      LIMIT 1
    `);
    const row = extractRows(res)[0];
    if (!row) {
      throw new NotFoundException("Nie znaleziono roli.");
    }
    if (Boolean(row.is_system)) {
      throw new BadRequestException("Nie można usunąć roli systemowej.");
    }
    if (toStr(row.tenant_id) !== currentUser.tenantId) {
      throw new ForbiddenException("Brak dostępu do tej roli.");
    }

    await this.dbAdmin.execute(sql`DELETE FROM user_platform_roles WHERE role_slug = ${normalized}`);
    await this.dbAdmin.execute(sql`DELETE FROM group_platform_roles WHERE role_slug = ${normalized}`);
    await this.dbAdmin.execute(sql`DELETE FROM course_target_roles WHERE role_slug = ${normalized}`);
    await this.dbAdmin.execute(sql`DELETE FROM platform_custom_roles WHERE slug = ${normalized}`);

    return { deleted: true, slug: normalized };
  }

  async createGroup(currentUser: CurrentUserType, rawBody: unknown) {
    await this.ensureTables();
    await this.assertSuperAdmin(currentUser.userId);

    if (!isPlainObject(rawBody)) {
      throw new BadRequestException("Nieprawidłowe dane grupy.");
    }

    const name = toStr(rawBody.name).trim().slice(0, 80);
    if (name.length < 2) {
      throw new BadRequestException("Nazwa grupy musi mieć co najmniej 2 znaki.");
    }
    assertSafeText(name, "Nazwa grupy");

    const roleSlugs =
      rawBody.roleSlugs !== undefined ? parseStringArray(rawBody.roleSlugs, "roleSlugs") : [];
    await this.assertValidRoleSlugs(currentUser.tenantId, roleSlugs);

    const nameJson = JSON.stringify({ pl: name });
    const insertRes = await this.dbAdmin.execute(sql`
      INSERT INTO groups (name, base_language, available_locales, tenant_id)
      VALUES (${nameJson}::jsonb, 'pl', ARRAY['pl']::text[], ${currentUser.tenantId}::uuid)
      RETURNING id, name, created_at
    `);
    const groupRow = extractRows(insertRes)[0];
    if (!groupRow) {
      throw new BadRequestException("Nie udało się utworzyć grupy.");
    }
    const groupId = toStr(groupRow.id);

    for (const roleSlug of roleSlugs) {
      await this.dbAdmin.execute(sql`
        INSERT INTO group_platform_roles (group_id, role_slug)
        VALUES (${groupId}::uuid, ${roleSlug})
        ON CONFLICT (group_id, role_slug) DO NOTHING
      `);
    }

    return {
      group: {
        id: groupId,
        name: extractLocalizedTitle(groupRow.name) || name,
        memberCount: 0,
        roleSlugs,
        createdAt: toIso(groupRow.created_at),
      },
    };
  }

  async updateGroupRoles(currentUser: CurrentUserType, groupId: string, rawBody: unknown) {
    await this.ensureTables();
    await this.assertSuperAdmin(currentUser.userId);
    assertUuid(groupId, "groupId");

    if (!isPlainObject(rawBody)) {
      throw new BadRequestException("Nieprawidłowe dane ról grupy.");
    }
    const roleSlugs = parseStringArray(rawBody.roleSlugs, "roleSlugs");

    const groupRes = await this.dbAdmin.execute(sql`
      SELECT id FROM groups WHERE id = ${groupId}::uuid AND tenant_id = ${currentUser.tenantId}::uuid LIMIT 1
    `);
    if (extractRows(groupRes).length === 0) {
      throw new NotFoundException("Nie znaleziono grupy.");
    }

    await this.assertValidRoleSlugs(currentUser.tenantId, roleSlugs);

    await this.dbAdmin.execute(sql`DELETE FROM group_platform_roles WHERE group_id = ${groupId}::uuid`);
    for (const roleSlug of roleSlugs) {
      await this.dbAdmin.execute(sql`
        INSERT INTO group_platform_roles (group_id, role_slug)
        VALUES (${groupId}::uuid, ${roleSlug})
        ON CONFLICT (group_id, role_slug) DO NOTHING
      `);
    }

    return { groupId, roleSlugs };
  }

  async updateUserRoles(currentUser: CurrentUserType, targetUserId: string, rawBody: unknown) {
    await this.ensureTables();
    await this.assertSuperAdmin(currentUser.userId);
    assertUuid(targetUserId, "userId");

    if (!isPlainObject(rawBody)) {
      throw new BadRequestException("Nieprawidłowe dane ról użytkownika.");
    }

    const userRes = await this.dbAdmin.execute(sql`
      SELECT id, LOWER(email) AS email
      FROM users
      WHERE id = ${targetUserId}::uuid
        AND tenant_id = ${currentUser.tenantId}::uuid
        AND deleted_at IS NULL
      LIMIT 1
    `);
    const userRow = extractRows(userRes)[0];
    if (!userRow) {
      throw new NotFoundException("Nie znaleziono użytkownika.");
    }
    const targetEmail = toStr(userRow.email).trim().toLowerCase();

    if (rawBody.systemRole !== undefined) {
      const systemRole = toStr(rawBody.systemRole).trim().toLowerCase();
      if (!ALLOWED_SYSTEM_ROLES.has(systemRole)) {
        throw new BadRequestException("Dozwolone role systemowe to: student, content_creator lub admin.");
      }
      if (targetEmail === SUPER_ADMIN_EMAIL && systemRole !== "admin") {
        throw new BadRequestException("Nie można odebrać roli admin głównemu Super Adminowi.");
      }

      const roleRes = await this.dbAdmin.execute(sql`
        SELECT id
        FROM permission_roles
        WHERE tenant_id = ${currentUser.tenantId}::uuid
          AND slug = ${systemRole}
        LIMIT 1
      `);
      const roleId = toNullableStr(extractRows(roleRes)[0]?.id);
      if (!roleId) {
        throw new NotFoundException(`Nie znaleziono roli systemowej "${systemRole}".`);
      }

      await this.dbAdmin.execute(sql`
        DELETE FROM permission_user_roles
        WHERE user_id = ${targetUserId}::uuid
          AND role_id IN (
            SELECT id FROM permission_roles
            WHERE tenant_id = ${currentUser.tenantId}::uuid
              AND slug IN ('student', 'content_creator', 'admin')
          )
      `);

      await this.dbAdmin.execute(sql`
        INSERT INTO permission_user_roles (user_id, role_id, tenant_id)
        VALUES (${targetUserId}::uuid, ${roleId}::uuid, ${currentUser.tenantId}::uuid)
        ON CONFLICT (user_id, role_id) DO NOTHING
      `);
    }

    if (rawBody.platformRoleSlugs !== undefined) {
      const platformRoleSlugs = parseStringArray(rawBody.platformRoleSlugs, "platformRoleSlugs");
      await this.assertValidRoleSlugs(currentUser.tenantId, platformRoleSlugs);

      await this.dbAdmin.execute(sql`
        DELETE FROM user_platform_roles WHERE user_id = ${targetUserId}::uuid
      `);
      for (const roleSlug of platformRoleSlugs) {
        await this.dbAdmin.execute(sql`
          INSERT INTO user_platform_roles (user_id, role_slug, granted_by)
          VALUES (${targetUserId}::uuid, ${roleSlug}, ${currentUser.userId}::uuid)
          ON CONFLICT (user_id, role_slug) DO NOTHING
        `);
      }
    }

    if (rawBody.groupIds !== undefined) {
      const groupIds = parseStringArray(rawBody.groupIds, "groupIds");
      for (const groupId of groupIds) {
        assertUuid(groupId, "groupId");
      }

      if (groupIds.length > 0) {
        const idListSql = sql.join(
          groupIds.map((id) => sql`${id}::uuid`),
          sql`, `,
        );
        const validGroupsRes = await this.dbAdmin.execute(sql`
          SELECT id
          FROM groups
          WHERE tenant_id = ${currentUser.tenantId}::uuid
            AND id IN (${idListSql})
        `);
        if (extractRows(validGroupsRes).length !== groupIds.length) {
          throw new BadRequestException("Jedna lub więcej wskazanych grup nie istnieje.");
        }
      }

      await this.dbAdmin.execute(sql`
        DELETE FROM group_users
        WHERE user_id = ${targetUserId}::uuid
          AND tenant_id = ${currentUser.tenantId}::uuid
      `);
      for (const groupId of groupIds) {
        await this.dbAdmin.execute(sql`
          INSERT INTO group_users (user_id, group_id, tenant_id)
          VALUES (${targetUserId}::uuid, ${groupId}::uuid, ${currentUser.tenantId}::uuid)
          ON CONFLICT (user_id, group_id) DO NOTHING
        `);
      }
    }

    const updated = await this.getUserRoleContext(currentUser.tenantId, targetUserId);
    const groupUsersRes = await this.dbAdmin.execute(sql`
      SELECT group_id FROM group_users
      WHERE user_id = ${targetUserId}::uuid
        AND tenant_id = ${currentUser.tenantId}::uuid
    `);

    return {
      userId: targetUserId,
      systemRoleSlugs: updated.systemRoleSlugs,
      platformRoleSlugs: updated.directRoleSlugs,
      groupIds: Array.from(new Set(extractRows(groupUsersRes).map((r) => toStr(r.group_id)))),
    };
  }

  async updateCourseTargetRoles(currentUser: CurrentUserType, courseId: string, rawBody: unknown) {
    await this.ensureTables();
    await this.assertSuperAdmin(currentUser.userId);
    assertUuid(courseId, "courseId");

    if (!isPlainObject(rawBody)) {
      throw new BadRequestException("Nieprawidłowe dane etykiet kursu.");
    }
    const roleSlugs = parseStringArray(rawBody.roleSlugs, "roleSlugs");

    const courseRes = await this.dbAdmin.execute(sql`
      SELECT id FROM courses
      WHERE id = ${courseId}::uuid
        AND tenant_id = ${currentUser.tenantId}::uuid
        AND is_archived = false
      LIMIT 1
    `);
    if (extractRows(courseRes).length === 0) {
      throw new NotFoundException("Nie znaleziono kursu.");
    }

    await this.assertValidRoleSlugs(currentUser.tenantId, roleSlugs);

    await this.dbAdmin.execute(sql`DELETE FROM course_target_roles WHERE course_id = ${courseId}::uuid`);
    for (const roleSlug of roleSlugs) {
      await this.dbAdmin.execute(sql`
        INSERT INTO course_target_roles (course_id, role_slug)
        VALUES (${courseId}::uuid, ${roleSlug})
        ON CONFLICT (course_id, role_slug) DO NOTHING
      `);
    }

    return { courseId, targetRoleSlugs: roleSlugs };
  }

  async reviewVolunteerApplication(currentUser: CurrentUserType, id: string, rawBody: unknown) {
    await this.ensureTables();
    await this.assertSuperAdmin(currentUser.userId);
    assertUuid(id, "applicationId");

    if (!isPlainObject(rawBody)) {
      throw new BadRequestException("Nieprawidłowe dane decyzji.");
    }
    const action = toStr(rawBody.action).trim().toLowerCase();
    if (action !== "approve" && action !== "reject") {
      throw new BadRequestException("Dozwolone akcje to: approve lub reject.");
    }
    const note = toStr(rawBody.note).trim().slice(0, 600) || null;
    if (note) assertSafeText(note, "Notatka");

    const existingRes = await this.dbAdmin.execute(sql`
      SELECT id, tenant_id, user_id, status
      FROM volunteer_applications
      WHERE id = ${id}::uuid
        AND tenant_id = ${currentUser.tenantId}::uuid
      LIMIT 1
    `);
    const existing = extractRows(existingRes)[0];
    if (!existing) {
      throw new NotFoundException("Nie znaleziono zgłoszenia wolontariusza.");
    }
    if (toStr(existing.status) !== "pending") {
      throw new BadRequestException("To zgłoszenie zostało już rozpatrzone.");
    }

    const nextStatus = action === "approve" ? "approved" : "rejected";
    const updatedRes = await this.dbAdmin.execute(sql`
      UPDATE volunteer_applications
      SET
        status = ${nextStatus},
        admin_note = ${note},
        reviewed_by = ${currentUser.userId}::uuid,
        reviewed_at = NOW()
      WHERE id = ${id}::uuid
      RETURNING id, tenant_id, user_id, persona, motivation, course_topic_idea, experience, availability,
                status, admin_note, reviewed_by, reviewed_at, created_at
    `);
    const updated = extractRows(updatedRes)[0];
    if (!updated) {
      throw new BadRequestException("Nie udało się zaktualizować zgłoszenia.");
    }

    if (action === "approve") {
      const applicantUserId = toStr(existing.user_id);
      await this.seedSystemRolesForTenant(currentUser.tenantId);
      await this.dbAdmin.execute(sql`
        INSERT INTO user_platform_roles (user_id, role_slug, granted_by)
        VALUES (${applicantUserId}::uuid, 'volunteer', ${currentUser.userId}::uuid)
        ON CONFLICT (user_id, role_slug) DO NOTHING
      `);
    }

    return { application: mapVolunteerApplicationRow(updated) };
  }
}
