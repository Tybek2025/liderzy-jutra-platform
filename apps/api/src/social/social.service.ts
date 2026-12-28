import { randomBytes } from "crypto";
import { Readable } from "stream";

import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import {
  DEFAULT_CERTIFICATE_FONT_COLOR,
  LESSON_TYPES,
  PERMISSIONS,
  SUPPORTED_LANGUAGES,
  validateMicroActivityConfig,
} from "@repo/shared";
import { sql } from "drizzle-orm";
import slugify from "slugify";
import { validate as uuidValidate } from "uuid";

import { hasPermission } from "src/common/permissions/permission.utils";
import {
  AUDIO_COMPLETION_TRACKING_ENABLED,
  LESSON_SEQUENCE_ENABLED,
  QUIZ_FEEDBACK_ENABLED,
  VIDEO_COMPLETION_TRACKING_ENABLED,
} from "src/courses/constants";
import { FileService } from "src/file/file.service";
import { SUPER_ADMIN_EMAIL } from "src/platform-roles/platform-roles.service";
import { DB_ADMIN } from "src/storage/db/db.providers";

import { validateAndSanitizePostImage } from "./image-safety.util";
import { assertSafeText } from "./moderation.util";

import type { OnModuleInit } from "@nestjs/common";
import type { DatabasePg } from "src/common";
import type { CurrentUserType } from "src/common/types/current-user.type";

export interface SocialBadge {
  id: string;
  label: string;
  description: string;
}

export interface SocialProfileData {
  userId: string;
  headline: string;
  bio: string;
  skills: string[];
  lookingFor: string;
  city: string;
  school: string;
  updatedAt: string;
}

export interface SocialUserStats {
  postsCount: number;
  commentsCount: number;
  likesGiven: number;
  likesReceived: number;
  completedCoursesCount: number;
  approvedCoursesCount: number;
  trasaBadgesCount: number;
  projectsCount: number;
}

export interface SocialProfileProject {
  id: string;
  title: string;
  oneLiner: string;
  projectType: string;
  stage: string;
  role: string;
  status: string;
  completedMilestones: number;
  totalMilestones: number;
}

export interface TrasaBadgeItem {
  city: string;
  claimedAt: string;
}

export interface SocialAuthorSummary {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  headline: string;
  city: string;
  activityScore: number;
  badges: SocialBadge[];
}

export interface SocialPostItem {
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
}

export interface SocialCommentItem {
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
}

export interface CommunityCourseLessonInput {
  title: string;
  content: string;
  lessonType?: "content" | "micro_activity";
  microActivityConfig?: Record<string, unknown>;
}

export interface CommunityCourseSubmissionItem {
  id: string;
  authorId: string;
  title: string;
  description: string;
  categoryName: string;
  estimatedMinutes: number;
  coverKey: string;
  lessons: CommunityCourseLessonInput[];
  status: string;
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
}

export interface ReportedPostAdminItem {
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
  reports: Array<{
    reporterId: string;
    reason: string;
    createdAt: string;
  }>;
}

const VALID_POST_CATEGORIES = new Set([
  "ogolny",
  "projekt",
  "trasa",
  "ekipa",
  "sukces",
  "wizytowka",
  "pytanie",
  "szukam-zespolu",
]);

const ALLOWED_COURSE_COVERS = new Set([
  "/course-covers/budowanie-modeli-biznesowych.jpg",
  "/course-covers/founders-starter.jpg",
  "/course-covers/pitchowanie-startupu.jpg",
  "/course-covers/wystapienia-ted.jpg",
  "/course-covers/growth-vs-fixed-mindset.jpg",
  "/course-covers/deep-focus-prokrastynacja.jpg",
  "/course-covers/zarzadzanie-stresem.jpg",
]);

const DEFAULT_COVER_KEY = "/course-covers/founders-starter.jpg";
const DEFAULT_CATEGORY_NAME = "Rozwój osobisty i mindset";
const MAX_POSTS_PER_HOUR = 15;
const AUTO_HIDE_REPORT_THRESHOLD = 3;
const SHORT_ID_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";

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

function toInt(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return Math.trunc(value);
  if (typeof value === "string") {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function toStr(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function toNullableStr(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function toIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" && value.trim().length > 0) return value;
  return new Date().toISOString();
}

function parseSkills(raw: unknown): string[] {
  let value: unknown = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 12);
}

function parseLessons(raw: unknown): CommunityCourseLessonInput[] {
  let value: unknown = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) return [];
  const parsed: CommunityCourseLessonInput[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null || Array.isArray(item)) continue;
    const record = item as Record<string, unknown>;
    const title = toStr(record.title).trim();
    const content = toStr(record.content).trim();
    const lessonType = record.lessonType === "micro_activity" ? "micro_activity" : "content";
    const microActivityConfig = isPlainObject(record.microActivityConfig)
      ? record.microActivityConfig
      : undefined;

    if (lessonType === "micro_activity") {
      if (title.length > 0 && microActivityConfig) {
        parsed.push({ title, content, lessonType, microActivityConfig });
      }
    } else if (title.length > 0 && content.length > 0) {
      parsed.push({ title, content, lessonType: "content" });
    }
  }
  return parsed;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatLessonContentToHtml(plainText: string): string {
  const normalized = plainText.replace(/\r\n/g, "\n").trim();
  if (!normalized) return "<p></p>";
  return normalized
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph.trim()).replace(/\n/g, "<br />")}</p>`)
    .join("");
}

function assertUuid(value: string, label: string): void {
  if (!value || !uuidValidate(value)) {
    throw new BadRequestException(`Nieprawidłowy identyfikator (${label}).`);
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPgCode(error: unknown, targetCode: string): boolean {
  const visited = new Set<unknown>();
  let current: unknown = error;
  while (current && typeof current === "object" && !visited.has(current)) {
    visited.add(current);
    const code = (current as { code?: unknown }).code;
    if (code === targetCode) return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}

function isUndefinedTableError(error: unknown): boolean {
  if (isPgCode(error, "42P01")) return true;
  const visited = new Set<unknown>();
  let current: unknown = error;
  while (current && typeof current === "object" && !visited.has(current)) {
    visited.add(current);
    const message = (current as { message?: unknown }).message;
    if (typeof message === "string" && /relation "cofounder_[a-z_]+" does not exist/i.test(message)) {
      return true;
    }
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}

function countMilestones(raw: unknown): { done: number; total: number } {
  let value: unknown = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return { done: 0, total: 0 };
    }
  }
  if (!Array.isArray(value)) return { done: 0, total: 0 };
  const items = value.filter(
    (item): item is Record<string, unknown> => typeof item === "object" && item !== null,
  );
  return { done: items.filter((item) => item.done === true).length, total: items.length };
}

function computeActivityScore(stats: SocialUserStats): number {
  return (
    stats.projectsCount * 15 +
    stats.postsCount * 8 +
    stats.commentsCount * 4 +
    stats.likesReceived * 3 +
    stats.likesGiven +
    stats.completedCoursesCount * 12 +
    stats.approvedCoursesCount * 25 +
    stats.trasaBadgesCount * 10
  );
}

function computeBadges(stats: SocialUserStats, activityScore: number): SocialBadge[] {
  const badges: SocialBadge[] = [];

  if (stats.postsCount >= 1) {
    badges.push({
      id: "first-post",
      label: "Pierwszy głos",
      description: "Opublikowano pierwszy post w społeczności.",
    });
  }
  if (activityScore >= 25) {
    badges.push({
      id: "active-creator",
      label: "Aktywny twórca",
      description: "Co najmniej 25 punktów aktywności w społeczności.",
    });
  }
  if (stats.commentsCount >= 3) {
    badges.push({
      id: "helpful-leader",
      label: "Pomocny lider",
      description: "Minimum 3 wartościowe komentarze pod postami innych.",
    });
  }
  if (stats.likesReceived >= 10) {
    badges.push({
      id: "community-star",
      label: "Głos społeczności",
      description: "Zebrano co najmniej 10 polubień pod swoimi postami.",
    });
  }
  if (stats.approvedCoursesCount >= 1) {
    badges.push({
      id: "peer-mentor",
      label: "Twórca kursów",
      description: "Autorski kurs został zatwierdzony i opublikowany na platformie.",
    });
  }
  if (stats.trasaBadgesCount >= 1) {
    badges.push({
      id: "trasa-participant",
      label: "Trasa 2027",
      description: "Zdobyto odznakę wydarzenia Trasa Liderów Jutra 2027.",
    });
  }
  if (stats.projectsCount >= 1) {
    badges.push({
      id: "co-founder",
      label: "Budowniczy (Co-Founder)",
      description: "Współtworzy projekt edukacyjny z zespołem",
    });
  }

  return badges;
}

function generateShortId(): string {
  const bytes = randomBytes(5);
  let out = "";
  for (let i = 0; i < 5; i += 1) {
    out += SHORT_ID_ALPHABET[bytes[i]! % SHORT_ID_ALPHABET.length];
  }
  return out;
}

function buildCourseSlug(title: string): string {
  const folded = slugify(title, {
    lower: true,
    strict: true,
    locale: "pl",
  });
  return (folded || "kurs-spolecznosci").slice(0, 80);
}

function buildSanitizedMulterFile(sanitized: {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
}): Express.Multer.File {
  return {
    fieldname: "image",
    originalname: sanitized.originalname,
    encoding: "7bit",
    mimetype: sanitized.mimetype,
    size: sanitized.buffer.length,
    buffer: sanitized.buffer,
    stream: Readable.from(sanitized.buffer),
    destination: "",
    filename: sanitized.originalname,
    path: "",
  };
}

@Injectable()
export class SocialService implements OnModuleInit {
  private readonly logger = new Logger(SocialService.name);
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
        `Social tables init deferred: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private async ensureTables(): Promise<void> {
    if (this.tablesReady) return;
    if (this.ensurePromise) return this.ensurePromise;

    this.ensurePromise = (async () => {
      try {
        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS social_profiles (
            user_id UUID PRIMARY KEY,
            tenant_id UUID NOT NULL,
            headline TEXT NOT NULL DEFAULT '',
            bio TEXT NOT NULL DEFAULT '',
            skills JSONB NOT NULL DEFAULT '[]'::jsonb,
            looking_for TEXT NOT NULL DEFAULT '',
            city TEXT NOT NULL DEFAULT '',
            school TEXT NOT NULL DEFAULT '',
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        `);
        await this.dbAdmin.execute(sql`
          CREATE INDEX IF NOT EXISTS idx_social_profiles_tenant ON social_profiles (tenant_id)
        `);

        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS social_posts (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            tenant_id UUID NOT NULL,
            author_id UUID NOT NULL,
            category TEXT NOT NULL DEFAULT 'ogolny',
            content TEXT NOT NULL,
            image_key TEXT,
            wizytowka_city TEXT,
            status TEXT NOT NULL DEFAULT 'published',
            reports_count INT NOT NULL DEFAULT 0,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        `);
        await this.dbAdmin.execute(sql`
          CREATE INDEX IF NOT EXISTS idx_social_posts_tenant_status_created
          ON social_posts (tenant_id, status, created_at DESC)
        `);
        await this.dbAdmin.execute(sql`
          CREATE INDEX IF NOT EXISTS idx_social_posts_author
          ON social_posts (tenant_id, author_id, created_at DESC)
        `);

        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS social_post_likes (
            post_id UUID NOT NULL,
            user_id UUID NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            PRIMARY KEY (post_id, user_id)
          )
        `);

        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS social_post_comments (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            post_id UUID NOT NULL,
            author_id UUID NOT NULL,
            content TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'published',
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        `);
        await this.dbAdmin.execute(sql`
          CREATE INDEX IF NOT EXISTS idx_social_post_comments_post
          ON social_post_comments (post_id, created_at ASC)
        `);

        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS social_post_reports (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            post_id UUID NOT NULL,
            reporter_id UUID NOT NULL,
            reason TEXT NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            UNIQUE (post_id, reporter_id)
          )
        `);

        await this.dbAdmin.execute(sql`
          CREATE TABLE IF NOT EXISTS community_course_submissions (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            tenant_id UUID NOT NULL,
            author_id UUID NOT NULL,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            category_name TEXT NOT NULL DEFAULT 'Rozwój osobisty i mindset',
            estimated_minutes INT NOT NULL DEFAULT 20,
            cover_key TEXT NOT NULL DEFAULT '/course-covers/founders-starter.jpg',
            lessons_json JSONB NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending_review',
            admin_feedback TEXT,
            published_course_id UUID,
            reviewed_by UUID,
            reviewed_at TIMESTAMPTZ,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          )
        `);
        await this.dbAdmin.execute(sql`
          CREATE INDEX IF NOT EXISTS idx_community_course_submissions_tenant_status
          ON community_course_submissions (tenant_id, status, created_at DESC)
        `);

        await this.dbAdmin.execute(sql`
          ALTER TABLE social_posts ADD COLUMN IF NOT EXISTS moderation_reason TEXT
        `);

        this.tablesReady = true;
      } finally {
        this.ensurePromise = null;
      }
    })();

    return this.ensurePromise;
  }

  private async resolveImageUrl(key: string | null): Promise<string | null> {
    if (!key) return null;
    try {
      const url = await this.fileService.getFileUrl(key);
      return url || null;
    } catch {
      return null;
    }
  }

  private async getTrasaBadges(userId: string): Promise<TrasaBadgeItem[]> {
    try {
      const result = await this.dbAdmin.execute(sql`
        SELECT city, claimed_at
        FROM user_trasa_badges
        WHERE user_id = ${userId}::uuid
        ORDER BY claimed_at DESC
      `);
      return extractRows(result).map((row) => ({
        city: toStr(row.city),
        claimedAt: toIso(row.claimed_at),
      }));
    } catch {
      return [];
    }
  }

  private async getProfile(userId: string): Promise<SocialProfileData> {
    const result = await this.dbAdmin.execute(sql`
      SELECT user_id, headline, bio, skills, looking_for, city, school, updated_at
      FROM social_profiles
      WHERE user_id = ${userId}::uuid
      LIMIT 1
    `);
    const row = extractRows(result)[0];
    if (!row) {
      return {
        userId,
        headline: "",
        bio: "",
        skills: [],
        lookingFor: "",
        city: "",
        school: "",
        updatedAt: new Date(0).toISOString(),
      };
    }

    return {
      userId: toStr(row.user_id, userId),
      headline: toStr(row.headline),
      bio: toStr(row.bio),
      skills: parseSkills(row.skills),
      lookingFor: toStr(row.looking_for),
      city: toStr(row.city),
      school: toStr(row.school),
      updatedAt: toIso(row.updated_at),
    };
  }

  private async getCompletedCoursesCount(tenantId: string, userId: string): Promise<number> {
    const result = await this.dbAdmin.execute(sql`
      SELECT COUNT(DISTINCT course_id)::int AS total
      FROM (
        SELECT sc.course_id
        FROM student_courses sc
        WHERE sc.tenant_id = ${tenantId}::uuid
          AND sc.student_id = ${userId}::uuid
          AND sc.status = 'enrolled'
          AND sc.completed_at IS NOT NULL
        UNION
        SELECT c.course_id
        FROM certificates c
        WHERE c.tenant_id = ${tenantId}::uuid
          AND c.user_id = ${userId}::uuid
          AND c.status = 'active'
      ) completed
    `);
    const row = extractRows(result)[0];
    return toInt(row?.total);
  }

  private async getProjectsCount(tenantId: string, userId: string): Promise<number> {
    try {
      const result = await this.dbAdmin.execute(sql`
        SELECT COUNT(*)::int AS total
        FROM cofounder_projects p
        WHERE p.tenant_id = ${tenantId}::uuid
          AND p.status IN ('active', 'completed')
          AND (
            p.owner_id = ${userId}::uuid
            OR EXISTS (
              SELECT 1 FROM cofounder_applications a
              WHERE a.project_id = p.id
                AND a.applicant_id = ${userId}::uuid
                AND a.status = 'accepted'
            )
          )
      `);
      return toInt(extractRows(result)[0]?.total);
    } catch (error) {
      if (isUndefinedTableError(error)) return 0;
      this.logger.warn(
        `Co-founder projects count failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      return 0;
    }
  }

  private async getProfileProjects(
    tenantId: string,
    userId: string,
  ): Promise<SocialProfileProject[]> {
    try {
      const result = await this.dbAdmin.execute(sql`
        SELECT
          p.id, p.title, p.one_liner, p.project_type, p.stage, p.status, p.milestones_json,
          p.owner_id, a.role_name
        FROM cofounder_projects p
        LEFT JOIN cofounder_applications a
          ON a.project_id = p.id
          AND a.applicant_id = ${userId}::uuid
          AND a.status = 'accepted'
        WHERE p.tenant_id = ${tenantId}::uuid
          AND p.status IN ('active', 'completed')
          AND (p.owner_id = ${userId}::uuid OR a.id IS NOT NULL)
        ORDER BY p.created_at DESC
        LIMIT 12
      `);
      return extractRows(result).map((row) => {
        const milestones = countMilestones(row.milestones_json);
        const isOwner = toStr(row.owner_id) === userId;
        return {
          id: toStr(row.id),
          title: toStr(row.title),
          oneLiner: toStr(row.one_liner),
          projectType: toStr(row.project_type),
          stage: toStr(row.stage),
          role: isOwner ? "Założyciel" : toStr(row.role_name, "Członek zespołu"),
          status: toStr(row.status),
          completedMilestones: milestones.done,
          totalMilestones: milestones.total,
        };
      });
    } catch (error) {
      if (isUndefinedTableError(error)) return [];
      this.logger.warn(
        `Co-founder profile projects failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      return [];
    }
  }

  private async getUserStats(tenantId: string, userId: string): Promise<SocialUserStats> {
    const [
      postsRes,
      commentsRes,
      likesGivenRes,
      likesReceivedRes,
      completedCount,
      approvedRes,
      trasaBadges,
      projectsCount,
    ] = await Promise.all([
        this.dbAdmin.execute(sql`
          SELECT COUNT(*)::int AS total
          FROM social_posts
          WHERE tenant_id = ${tenantId}::uuid
            AND author_id = ${userId}::uuid
            AND status = 'published'
        `),
        this.dbAdmin.execute(sql`
          SELECT COUNT(*)::int AS total
          FROM social_post_comments c
          INNER JOIN social_posts p ON p.id = c.post_id
          WHERE p.tenant_id = ${tenantId}::uuid
            AND c.author_id = ${userId}::uuid
            AND c.status = 'published'
        `),
        this.dbAdmin.execute(sql`
          SELECT COUNT(*)::int AS total
          FROM social_post_likes l
          INNER JOIN social_posts p ON p.id = l.post_id
          WHERE p.tenant_id = ${tenantId}::uuid
            AND l.user_id = ${userId}::uuid
        `),
        this.dbAdmin.execute(sql`
          SELECT COUNT(*)::int AS total
          FROM social_post_likes l
          INNER JOIN social_posts p ON p.id = l.post_id
          WHERE p.tenant_id = ${tenantId}::uuid
            AND p.author_id = ${userId}::uuid
            AND p.status = 'published'
        `),
        this.getCompletedCoursesCount(tenantId, userId),
        this.dbAdmin.execute(sql`
          SELECT COUNT(*)::int AS total
          FROM community_course_submissions
          WHERE tenant_id = ${tenantId}::uuid
            AND author_id = ${userId}::uuid
            AND status = 'approved'
        `),
        this.getTrasaBadges(userId),
        this.getProjectsCount(tenantId, userId),
      ]);

    return {
      projectsCount,
      postsCount: toInt(extractRows(postsRes)[0]?.total),
      commentsCount: toInt(extractRows(commentsRes)[0]?.total),
      likesGiven: toInt(extractRows(likesGivenRes)[0]?.total),
      likesReceived: toInt(extractRows(likesReceivedRes)[0]?.total),
      completedCoursesCount: completedCount,
      approvedCoursesCount: toInt(extractRows(approvedRes)[0]?.total),
      trasaBadgesCount: trasaBadges.length,
    };
  }

  private async getBatchAuthorSummaries(
    tenantId: string,
    authorIds: string[],
  ): Promise<Map<string, SocialAuthorSummary>> {
    const map = new Map<string, SocialAuthorSummary>();
    const uniqueIds = Array.from(new Set(authorIds.filter((id) => uuidValidate(id))));
    if (uniqueIds.length === 0) return map;

    const idListSql = sql.join(
      uniqueIds.map((id) => sql`${id}::uuid`),
      sql`, `,
    );

    const [usersRes, profilesRes] = await Promise.all([
      this.dbAdmin.execute(sql`
        SELECT id, first_name, last_name, avatar_reference
        FROM users
        WHERE tenant_id = ${tenantId}::uuid
          AND id IN (${idListSql})
      `),
      this.dbAdmin.execute(sql`
        SELECT user_id, headline, city
        FROM social_profiles
        WHERE tenant_id = ${tenantId}::uuid
          AND user_id IN (${idListSql})
      `),
    ]);

    const profileMap = new Map<string, { headline: string; city: string }>();
    for (const row of extractRows(profilesRes)) {
      profileMap.set(toStr(row.user_id), {
        headline: toStr(row.headline),
        city: toStr(row.city),
      });
    }

    const statsEntries = await Promise.all(
      uniqueIds.map(async (id) => [id, await this.getUserStats(tenantId, id)] as const),
    );
    const statsMap = new Map(statsEntries);

    await Promise.all(
      extractRows(usersRes).map(async (row) => {
        const id = toStr(row.id);
        const profile = profileMap.get(id);
        const stats = statsMap.get(id) ?? {
          postsCount: 0,
          commentsCount: 0,
          likesGiven: 0,
          likesReceived: 0,
          completedCoursesCount: 0,
          approvedCoursesCount: 0,
          trasaBadgesCount: 0,
          projectsCount: 0,
        };
        const activityScore = computeActivityScore(stats);
        const badges = computeBadges(stats, activityScore);
        const avatarUrl = await this.resolveImageUrl(toNullableStr(row.avatar_reference));

        map.set(id, {
          id,
          firstName: toStr(row.first_name),
          lastName: toStr(row.last_name),
          avatarUrl,
          headline: profile?.headline ?? "",
          city: profile?.city ?? "",
          activityScore,
          badges,
        });
      }),
    );

    return map;
  }

  async getMySummary(currentUser: CurrentUserType) {
    await this.ensureTables();
    const [profile, stats, trasaBadges, eligibility] = await Promise.all([
      this.getProfile(currentUser.userId),
      this.getUserStats(currentUser.tenantId, currentUser.userId),
      this.getTrasaBadges(currentUser.userId),
      this.getCourseSubmissionEligibility(currentUser),
    ]);
    const activityScore = computeActivityScore(stats);
    const badges = computeBadges(stats, activityScore);

    return {
      profile,
      activityScore,
      badges,
      stats,
      completedCoursesCount: stats.completedCoursesCount,
      canCreateCourse: eligibility.eligible,
      trasaBadges,
    };
  }

  async updateMyProfile(currentUser: CurrentUserType, rawBody: unknown) {
    await this.ensureTables();
    if (!isPlainObject(rawBody)) {
      throw new BadRequestException("Nieprawidłowe dane profilu.");
    }

    const headline = toStr(rawBody.headline).trim().slice(0, 120);
    const bio = toStr(rawBody.bio).trim().slice(0, 1200);
    const lookingFor = toStr(rawBody.lookingFor).trim().slice(0, 200);
    const city = toStr(rawBody.city).trim().slice(0, 80);
    const school = toStr(rawBody.school).trim().slice(0, 120);

    const skillsRaw = Array.isArray(rawBody.skills)
      ? rawBody.skills
      : typeof rawBody.skills === "string"
        ? rawBody.skills.split(",")
        : [];
    const skills = skillsRaw
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 12);

    assertSafeText(headline, "Nagłówek");
    assertSafeText(bio, "O mnie");
    assertSafeText(lookingFor, "Czego szukam");
    assertSafeText(city, "Miasto");
    assertSafeText(school, "Szkoła / Uczelnia");
    for (const skill of skills) {
      assertSafeText(skill, "Umiejętność");
    }

    const skillsJson = JSON.stringify(skills);
    const result = await this.dbAdmin.execute(sql`
      INSERT INTO social_profiles (user_id, tenant_id, headline, bio, skills, looking_for, city, school, updated_at)
      VALUES (
        ${currentUser.userId}::uuid,
        ${currentUser.tenantId}::uuid,
        ${headline},
        ${bio},
        ${skillsJson}::jsonb,
        ${lookingFor},
        ${city},
        ${school},
        NOW()
      )
      ON CONFLICT (user_id) DO UPDATE SET
        tenant_id = EXCLUDED.tenant_id,
        headline = EXCLUDED.headline,
        bio = EXCLUDED.bio,
        skills = EXCLUDED.skills,
        looking_for = EXCLUDED.looking_for,
        city = EXCLUDED.city,
        school = EXCLUDED.school,
        updated_at = NOW()
      RETURNING user_id, headline, bio, skills, looking_for, city, school, updated_at
    `);
    const row = extractRows(result)[0]!;

    return {
      profile: {
        userId: toStr(row.user_id),
        headline: toStr(row.headline),
        bio: toStr(row.bio),
        skills: parseSkills(row.skills),
        lookingFor: toStr(row.looking_for),
        city: toStr(row.city),
        school: toStr(row.school),
        updatedAt: toIso(row.updated_at),
      },
    };
  }

  async getUserProfile(currentUser: CurrentUserType, targetUserId: string) {
    await this.ensureTables();
    assertUuid(targetUserId, "userId");

    const userRes = await this.dbAdmin.execute(sql`
      SELECT id, first_name, last_name, avatar_reference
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

    const [profile, stats, trasaBadges, avatarUrl, postsResult, coursesRes, projects] =
      await Promise.all([
      this.getProfile(targetUserId),
      this.getUserStats(currentUser.tenantId, targetUserId),
      this.getTrasaBadges(targetUserId),
      this.resolveImageUrl(toNullableStr(userRow.avatar_reference)),
      this.listPosts(currentUser, { authorId: targetUserId, mode: "latest", limit: 10 }),
      this.dbAdmin.execute(sql`
        SELECT id, published_course_id, title, description, category_name, cover_key, reviewed_at
        FROM community_course_submissions
        WHERE tenant_id = ${currentUser.tenantId}::uuid
          AND author_id = ${targetUserId}::uuid
          AND status = 'approved'
        ORDER BY reviewed_at DESC NULLS LAST, created_at DESC
        LIMIT 12
      `),
      this.getProfileProjects(currentUser.tenantId, targetUserId),
    ]);

    const activityScore = computeActivityScore(stats);
    const badges = computeBadges(stats, activityScore);

    const createdCourses = extractRows(coursesRes).map((row) => ({
      submissionId: toStr(row.id),
      courseId: toNullableStr(row.published_course_id),
      title: toStr(row.title),
      description: toStr(row.description),
      categoryName: toStr(row.category_name),
      coverKey: toStr(row.cover_key, DEFAULT_COVER_KEY),
      publishedAt: toIso(row.reviewed_at),
    }));

    return {
      user: {
        id: toStr(userRow.id),
        firstName: toStr(userRow.first_name),
        lastName: toStr(userRow.last_name),
        avatarUrl,
      },
      profile,
      activityScore,
      badges,
      stats,
      trasaBadges,
      recentPosts: postsResult.posts,
      createdCourses,
      projects,
    };
  }

  async listPosts(
    currentUser: CurrentUserType,
    query: { mode?: string; category?: string; authorId?: string; limit?: number },
  ): Promise<{ posts: SocialPostItem[] }> {
    await this.ensureTables();

    const mode = query.mode === "latest" ? "latest" : "for_you";
    const category =
      query.category && query.category !== "all" && VALID_POST_CATEGORIES.has(query.category)
        ? query.category
        : null;
    const authorId = query.authorId && uuidValidate(query.authorId) ? query.authorId : null;
    const limit = Math.min(Math.max(Number(query.limit) || 30, 1), 60);
    const fetchLimit = mode === "for_you" ? Math.min(limit * 3, 120) : limit;

    const categoryClause = category ? sql`AND p.category = ${category}` : sql``;
    const authorClause = authorId ? sql`AND p.author_id = ${authorId}::uuid` : sql``;

    const result = await this.dbAdmin.execute(sql`
      SELECT
        p.id,
        p.author_id,
        p.category,
        p.content,
        p.image_key,
        p.wizytowka_city,
        p.status,
        p.reports_count,
        p.created_at,
        p.updated_at,
        (SELECT COUNT(*)::int FROM social_post_likes l WHERE l.post_id = p.id) AS likes_count,
        (SELECT COUNT(*)::int FROM social_post_comments c WHERE c.post_id = p.id AND c.status = 'published') AS comments_count,
        EXISTS (
          SELECT 1 FROM social_post_likes l
          WHERE l.post_id = p.id AND l.user_id = ${currentUser.userId}::uuid
        ) AS liked_by_me
      FROM social_posts p
      WHERE p.tenant_id = ${currentUser.tenantId}::uuid
        AND p.status = 'published'
        ${categoryClause}
        ${authorClause}
      ORDER BY p.created_at DESC
      LIMIT ${fetchLimit}
    `);

    const rows = extractRows(result);
    if (rows.length === 0) return { posts: [] };

    const authorMap = await this.getBatchAuthorSummaries(
      currentUser.tenantId,
      rows.map((r) => toStr(r.author_id)),
    );

    const nowMs = Date.now();
    const posts: SocialPostItem[] = await Promise.all(
      rows.map(async (row) => {
        const authorIdStr = toStr(row.author_id);
        const author = authorMap.get(authorIdStr) ?? {
          id: authorIdStr,
          firstName: "Użytkownik",
          lastName: "",
          avatarUrl: null,
          headline: "",
          city: "",
          activityScore: 0,
          badges: [],
        };
        const likesCount = toInt(row.likes_count);
        const commentsCount = toInt(row.comments_count);
        const createdAtIso = toIso(row.created_at);
        const ageHours = Math.max(0, (nowMs - new Date(createdAtIso).getTime()) / (1000 * 60 * 60));
        const engagement = likesCount * 3 + commentsCount * 4 + 5;
        const authorBoost = 1 + Math.min(author.activityScore, 150) / 100;
        const score = (engagement * authorBoost) / Math.pow(ageHours + 2, 1.15);

        return {
          id: toStr(row.id),
          authorId: authorIdStr,
          category: toStr(row.category, "ogolny"),
          content: toStr(row.content),
          imageUrl: await this.resolveImageUrl(toNullableStr(row.image_key)),
          wizytowkaCity: toNullableStr(row.wizytowka_city),
          status: toStr(row.status, "published"),
          reportsCount: toInt(row.reports_count),
          likesCount,
          commentsCount,
          likedByMe: Boolean(row.liked_by_me),
          createdAt: createdAtIso,
          updatedAt: toIso(row.updated_at),
          score: Number(score.toFixed(4)),
          author,
        };
      }),
    );

    if (mode === "for_you") {
      posts.sort((a, b) => b.score - a.score || b.createdAt.localeCompare(a.createdAt));
    }

    return { posts: posts.slice(0, limit) };
  }

  async createPost(
    currentUser: CurrentUserType,
    rawBody: unknown,
    image?: Express.Multer.File,
  ): Promise<{ post: SocialPostItem }> {
    await this.ensureTables();

    const body = isPlainObject(rawBody) ? rawBody : {};
    const content = toStr(body.content).trim().slice(0, 2000);
    if (content.length < 3) {
      throw new BadRequestException("Treść posta musi mieć co najmniej 3 znaki.");
    }

    const rawCategory = toStr(body.category, "ogolny").trim().toLowerCase();
    const category = VALID_POST_CATEGORIES.has(rawCategory) ? rawCategory : "ogolny";
    const wizytowkaCityRaw = toStr(body.wizytowkaCity).trim().slice(0, 80);
    const wizytowkaCity = wizytowkaCityRaw.length > 0 ? wizytowkaCityRaw : null;

    assertSafeText(content, "Treść posta");
    if (wizytowkaCity) assertSafeText(wizytowkaCity, "Miasto");

    // Rate limit: max 15 posts in last 60 minutes per user
    const rateRes = await this.dbAdmin.execute(sql`
      SELECT COUNT(*)::int AS recent_count
      FROM social_posts
      WHERE tenant_id = ${currentUser.tenantId}::uuid
        AND author_id = ${currentUser.userId}::uuid
        AND created_at >= NOW() - INTERVAL '60 minutes'
        AND status <> 'deleted'
    `);
    if (toInt(extractRows(rateRes)[0]?.recent_count) >= MAX_POSTS_PER_HOUR) {
      throw new BadRequestException(
        `Osiągnięto limit ${MAX_POSTS_PER_HOUR} postów na godzinę. Spróbuj ponownie później.`,
      );
    }

    let imageKey: string | null = null;
    if (image) {
      const sanitized = await validateAndSanitizePostImage(image);
      const uploaded = await this.fileService.uploadFile(
        buildSanitizedMulterFile(sanitized),
        "social-posts",
        currentUser.tenantId,
      );
      imageKey = uploaded.fileKey;
    }

    const insertRes = await this.dbAdmin.execute(sql`
      INSERT INTO social_posts (tenant_id, author_id, category, content, image_key, wizytowka_city, status)
      VALUES (
        ${currentUser.tenantId}::uuid,
        ${currentUser.userId}::uuid,
        ${category},
        ${content},
        ${imageKey},
        ${wizytowkaCity},
        'published'
      )
      RETURNING id, author_id, category, content, image_key, wizytowka_city, status, reports_count, created_at, updated_at
    `);
    const row = extractRows(insertRes)[0]!;
    const authorMap = await this.getBatchAuthorSummaries(currentUser.tenantId, [
      currentUser.userId,
    ]);
    const author = authorMap.get(currentUser.userId) ?? {
      id: currentUser.userId,
      firstName: "",
      lastName: "",
      avatarUrl: null,
      headline: "",
      city: "",
      activityScore: 0,
      badges: [],
    };

    return {
      post: {
        id: toStr(row.id),
        authorId: toStr(row.author_id),
        category: toStr(row.category),
        content: toStr(row.content),
        imageUrl: await this.resolveImageUrl(toNullableStr(row.image_key)),
        wizytowkaCity: toNullableStr(row.wizytowka_city),
        status: toStr(row.status),
        reportsCount: toInt(row.reports_count),
        likesCount: 0,
        commentsCount: 0,
        likedByMe: false,
        createdAt: toIso(row.created_at),
        updatedAt: toIso(row.updated_at),
        score: 5,
        author,
      },
    };
  }

  async toggleLike(currentUser: CurrentUserType, postId: string) {
    await this.ensureTables();
    assertUuid(postId, "postId");

    const postRes = await this.dbAdmin.execute(sql`
      SELECT id FROM social_posts
      WHERE id = ${postId}::uuid
        AND tenant_id = ${currentUser.tenantId}::uuid
        AND status = 'published'
      LIMIT 1
    `);
    if (extractRows(postRes).length === 0) {
      throw new NotFoundException("Nie znaleziono posta.");
    }

    const existing = await this.dbAdmin.execute(sql`
      SELECT 1 FROM social_post_likes
      WHERE post_id = ${postId}::uuid AND user_id = ${currentUser.userId}::uuid
      LIMIT 1
    `);

    let liked = false;
    if (extractRows(existing).length > 0) {
      await this.dbAdmin.execute(sql`
        DELETE FROM social_post_likes
        WHERE post_id = ${postId}::uuid AND user_id = ${currentUser.userId}::uuid
      `);
      liked = false;
    } else {
      await this.dbAdmin.execute(sql`
        INSERT INTO social_post_likes (post_id, user_id)
        VALUES (${postId}::uuid, ${currentUser.userId}::uuid)
        ON CONFLICT (post_id, user_id) DO NOTHING
      `);
      liked = true;
    }

    const countRes = await this.dbAdmin.execute(sql`
      SELECT COUNT(*)::int AS total FROM social_post_likes WHERE post_id = ${postId}::uuid
    `);

    return {
      liked,
      likesCount: toInt(extractRows(countRes)[0]?.total),
    };
  }

  async listComments(
    currentUser: CurrentUserType,
    postId: string,
  ): Promise<{ comments: SocialCommentItem[] }> {
    await this.ensureTables();
    assertUuid(postId, "postId");

    const postRes = await this.dbAdmin.execute(sql`
      SELECT id FROM social_posts
      WHERE id = ${postId}::uuid
        AND tenant_id = ${currentUser.tenantId}::uuid
        AND status = 'published'
      LIMIT 1
    `);
    if (extractRows(postRes).length === 0) {
      throw new NotFoundException("Nie znaleziono posta.");
    }

    const result = await this.dbAdmin.execute(sql`
      SELECT
        c.id,
        c.post_id,
        c.author_id,
        c.content,
        c.created_at,
        u.first_name,
        u.last_name,
        u.avatar_reference,
        COALESCE(sp.headline, '') AS headline
      FROM social_post_comments c
      INNER JOIN users u ON u.id = c.author_id
      LEFT JOIN social_profiles sp ON sp.user_id = c.author_id
      WHERE c.post_id = ${postId}::uuid
        AND c.status = 'published'
      ORDER BY c.created_at ASC
      LIMIT 200
    `);

    const comments: SocialCommentItem[] = await Promise.all(
      extractRows(result).map(async (row) => ({
        id: toStr(row.id),
        postId: toStr(row.post_id),
        authorId: toStr(row.author_id),
        content: toStr(row.content),
        createdAt: toIso(row.created_at),
        author: {
          id: toStr(row.author_id),
          firstName: toStr(row.first_name),
          lastName: toStr(row.last_name),
          avatarUrl: await this.resolveImageUrl(toNullableStr(row.avatar_reference)),
          headline: toStr(row.headline),
        },
      })),
    );

    return { comments };
  }

  async createComment(
    currentUser: CurrentUserType,
    postId: string,
    rawBody: unknown,
  ): Promise<{ comment: SocialCommentItem }> {
    await this.ensureTables();
    assertUuid(postId, "postId");

    const body = isPlainObject(rawBody) ? rawBody : {};
    const content = toStr(body.content).trim().slice(0, 1000);
    if (content.length < 1) {
      throw new BadRequestException("Komentarz nie może być pusty.");
    }

    assertSafeText(content, "Komentarz");

    const postRes = await this.dbAdmin.execute(sql`
      SELECT id FROM social_posts
      WHERE id = ${postId}::uuid
        AND tenant_id = ${currentUser.tenantId}::uuid
        AND status = 'published'
      LIMIT 1
    `);
    if (extractRows(postRes).length === 0) {
      throw new NotFoundException("Nie znaleziono posta.");
    }

    const insertRes = await this.dbAdmin.execute(sql`
      INSERT INTO social_post_comments (post_id, author_id, content, status)
      VALUES (${postId}::uuid, ${currentUser.userId}::uuid, ${content}, 'published')
      RETURNING id, post_id, author_id, content, created_at
    `);
    const row = extractRows(insertRes)[0]!;

    const userRes = await this.dbAdmin.execute(sql`
      SELECT u.first_name, u.last_name, u.avatar_reference, COALESCE(sp.headline, '') AS headline
      FROM users u
      LEFT JOIN social_profiles sp ON sp.user_id = u.id
      WHERE u.id = ${currentUser.userId}::uuid
      LIMIT 1
    `);
    const userRow = extractRows(userRes)[0];

    return {
      comment: {
        id: toStr(row.id),
        postId: toStr(row.post_id),
        authorId: toStr(row.author_id),
        content: toStr(row.content),
        createdAt: toIso(row.created_at),
        author: {
          id: currentUser.userId,
          firstName: toStr(userRow?.first_name),
          lastName: toStr(userRow?.last_name),
          avatarUrl: await this.resolveImageUrl(toNullableStr(userRow?.avatar_reference)),
          headline: toStr(userRow?.headline),
        },
      },
    };
  }

  async reportPost(currentUser: CurrentUserType, postId: string, rawBody: unknown) {
    await this.ensureTables();
    assertUuid(postId, "postId");

    const body = isPlainObject(rawBody) ? rawBody : {};
    const reason = toStr(body.reason, "Nieodpowiednia treść").trim().slice(0, 300);
    if (reason.length < 3) {
      throw new BadRequestException("Podaj powód zgłoszenia (minimum 3 znaki).");
    }

    const postRes = await this.dbAdmin.execute(sql`
      SELECT id, status FROM social_posts
      WHERE id = ${postId}::uuid
        AND tenant_id = ${currentUser.tenantId}::uuid
        AND status IN ('published', 'hidden')
      LIMIT 1
    `);
    if (extractRows(postRes).length === 0) {
      throw new NotFoundException("Nie znaleziono posta.");
    }

    await this.dbAdmin.execute(sql`
      INSERT INTO social_post_reports (post_id, reporter_id, reason)
      VALUES (${postId}::uuid, ${currentUser.userId}::uuid, ${reason})
      ON CONFLICT (post_id, reporter_id) DO UPDATE SET reason = EXCLUDED.reason
    `);

    const countRes = await this.dbAdmin.execute(sql`
      SELECT COUNT(*)::int AS total FROM social_post_reports WHERE post_id = ${postId}::uuid
    `);
    const reportsCount = toInt(extractRows(countRes)[0]?.total);
    const autoHidden = reportsCount >= AUTO_HIDE_REPORT_THRESHOLD;

    await this.dbAdmin.execute(sql`
      UPDATE social_posts
      SET
        reports_count = ${reportsCount},
        status = CASE WHEN ${autoHidden} AND status = 'published' THEN 'hidden' ELSE status END,
        updated_at = NOW()
      WHERE id = ${postId}::uuid
    `);

    return { reported: true, autoHidden };
  }

  async deletePost(currentUser: CurrentUserType, postId: string) {
    await this.ensureTables();
    assertUuid(postId, "postId");

    const postRes = await this.dbAdmin.execute(sql`
      SELECT id, author_id FROM social_posts
      WHERE id = ${postId}::uuid
        AND tenant_id = ${currentUser.tenantId}::uuid
        AND status <> 'deleted'
      LIMIT 1
    `);
    const postRow = extractRows(postRes)[0];
    if (!postRow) {
      throw new NotFoundException("Nie znaleziono posta.");
    }

    const isOwner = toStr(postRow.author_id) === currentUser.userId;
    const isAdmin = hasPermission(currentUser.permissions, PERMISSIONS.USER_MANAGE);
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException("Nie możesz usunąć tego posta.");
    }

    await this.dbAdmin.execute(sql`
      UPDATE social_posts
      SET status = 'deleted', updated_at = NOW()
      WHERE id = ${postId}::uuid
    `);

    return { deleted: true };
  }

  async getCourseSubmissionEligibility(currentUser: CurrentUserType) {
    await this.ensureTables();
    const { tenantId, userId } = currentUser;

    const [completedCoursesCount, userRes, sysRolesRes] = await Promise.all([
      this.getCompletedCoursesCount(tenantId, userId),
      this.dbAdmin.execute(sql`
        SELECT LOWER(email) AS email
        FROM users
        WHERE id = ${userId}::uuid
          AND deleted_at IS NULL
        LIMIT 1
      `),
      this.dbAdmin.execute(sql`
        SELECT pr.slug
        FROM permission_user_roles pur
        INNER JOIN permission_roles pr ON pr.id = pur.role_id
        WHERE pur.user_id = ${userId}::uuid
          AND pr.tenant_id = ${tenantId}::uuid
      `),
    ]);

    const email = toNullableStr(extractRows(userRes)[0]?.email)?.trim().toLowerCase() ?? "";
    const isSuperAdmin = email === SUPER_ADMIN_EMAIL;
    const sysRoleSlugs = new Set(extractRows(sysRolesRes).map((r) => toStr(r.slug)));
    const isAdmin = sysRoleSlugs.has("admin");
    const isContentCreator = sysRoleSlugs.has("content_creator");

    let isVolunteer = false;
    try {
      const volunteerRes = await this.dbAdmin.execute(sql`
        SELECT 1
        FROM user_platform_roles
        WHERE user_id = ${userId}::uuid
          AND role_slug = 'volunteer'
        UNION
        SELECT 1
        FROM group_users gu
        INNER JOIN groups g ON g.id = gu.group_id
        INNER JOIN group_platform_roles gpr ON gpr.group_id = g.id
        WHERE gu.user_id = ${userId}::uuid
          AND g.tenant_id = ${tenantId}::uuid
          AND gpr.role_slug = 'volunteer'
        LIMIT 1
      `);
      isVolunteer = extractRows(volunteerRes).length > 0;
    } catch (error) {
      if (!isPgCode(error, "42P01")) {
        this.logger.warn(
          `Volunteer role check failed: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }

    let latestApplication: {
      id: string;
      status: string;
      motivation: string;
      courseTopicIdea: string;
      experience: string;
      availability: string;
      adminNote: string | null;
      reviewedAt: string | null;
      createdAt: string;
    } | null = null;
    try {
      const appRes = await this.dbAdmin.execute(sql`
        SELECT id, status, motivation, course_topic_idea, experience, availability, admin_note, reviewed_at, created_at
        FROM volunteer_applications
        WHERE tenant_id = ${tenantId}::uuid
          AND user_id = ${userId}::uuid
        ORDER BY created_at DESC
        LIMIT 1
      `);
      const appRow = extractRows(appRes)[0];
      if (appRow) {
        latestApplication = {
          id: toStr(appRow.id),
          status: toStr(appRow.status, "pending"),
          motivation: toStr(appRow.motivation),
          courseTopicIdea: toStr(appRow.course_topic_idea),
          experience: toStr(appRow.experience),
          availability: toStr(appRow.availability),
          adminNote: toNullableStr(appRow.admin_note),
          reviewedAt: appRow.reviewed_at ? toIso(appRow.reviewed_at) : null,
          createdAt: toIso(appRow.created_at),
        };
      }
    } catch (error) {
      if (!isPgCode(error, "42P01")) {
        this.logger.warn(
          `Volunteer application lookup failed: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }

    const hasPendingApplication = latestApplication?.status === "pending";
    const eligible = isSuperAdmin || isAdmin || isContentCreator || isVolunteer;

    return {
      eligible,
      completedCoursesCount,
      requiredCount: 1,
      isSuperAdmin,
      isAdmin,
      isContentCreator,
      isVolunteer,
      hasPendingApplication,
      latestApplication,
    };
  }

  async getMyCourseSubmissions(
    currentUser: CurrentUserType,
  ): Promise<{ submissions: CommunityCourseSubmissionItem[] }> {
    await this.ensureTables();
    const res = await this.dbAdmin.execute(sql`
      SELECT
        id, author_id, title, description, category_name, estimated_minutes,
        cover_key, lessons_json, status, admin_feedback, published_course_id,
        reviewed_by, reviewed_at, created_at, updated_at
      FROM community_course_submissions
      WHERE tenant_id = ${currentUser.tenantId}::uuid
        AND author_id = ${currentUser.userId}::uuid
      ORDER BY created_at DESC
    `);

    return {
      submissions: extractRows(res).map((row) => ({
        id: toStr(row.id),
        authorId: toStr(row.author_id),
        title: toStr(row.title),
        description: toStr(row.description),
        categoryName: toStr(row.category_name),
        estimatedMinutes: toInt(row.estimated_minutes),
        coverKey: toStr(row.cover_key, DEFAULT_COVER_KEY),
        lessons: parseLessons(row.lessons_json),
        status: toStr(row.status),
        adminFeedback: toNullableStr(row.admin_feedback),
        publishedCourseId: toNullableStr(row.published_course_id),
        reviewedBy: toNullableStr(row.reviewed_by),
        reviewedAt: row.reviewed_at ? toIso(row.reviewed_at) : null,
        createdAt: toIso(row.created_at),
        updatedAt: toIso(row.updated_at),
      })),
    };
  }

  async createCourseSubmission(
    currentUser: CurrentUserType,
    rawBody: unknown,
  ): Promise<{ submission: CommunityCourseSubmissionItem }> {
    await this.ensureTables();

    const eligibility = await this.getCourseSubmissionEligibility(currentUser);
    if (!eligibility.eligible) {
      throw new ForbiddenException(
        "Aby tworzyć własne kursy, wypełnij najpierw ankietę na Wolontariusza i poczekaj na akceptację Super Admina.",
      );
    }

    if (!isPlainObject(rawBody)) {
      throw new BadRequestException("Nieprawidłowe dane zgłoszenia kursu.");
    }

    const title = toStr(rawBody.title).trim().slice(0, 120);
    const description = toStr(rawBody.description).trim().slice(0, 1500);
    const categoryName =
      toStr(rawBody.categoryName, DEFAULT_CATEGORY_NAME).trim().slice(0, 80) ||
      DEFAULT_CATEGORY_NAME;
    const estimatedMinutes = Math.min(Math.max(toInt(rawBody.estimatedMinutes) || 20, 5), 240);
    const requestedCover = toStr(rawBody.coverKey, DEFAULT_COVER_KEY).trim();
    const coverKey = ALLOWED_COURSE_COVERS.has(requestedCover) ? requestedCover : DEFAULT_COVER_KEY;

    if (title.length < 5) {
      throw new BadRequestException("Tytuł kursu musi mieć co najmniej 5 znaków.");
    }
    if (description.length < 20) {
      throw new BadRequestException("Opis kursu musi mieć co najmniej 20 znaków.");
    }

    const lessons = parseLessons(rawBody.lessons).slice(0, 12);
    if (lessons.length < 1) {
      throw new BadRequestException("Kurs musi zawierać co najmniej 1 lekcję (tytuł i treść lub konfigurację mikro-aktywności).");
    }

    assertSafeText(title, "Tytuł kursu");
    assertSafeText(description, "Opis kursu");
    assertSafeText(categoryName, "Kategoria kursu");
    for (const [index, lesson] of lessons.entries()) {
      if (lesson.title.length < 3) {
        throw new BadRequestException(
          `Lekcja ${index + 1} musi mieć tytuł (min. 3 znaki).`,
        );
      }
      assertSafeText(lesson.title, `Tytuł lekcji ${index + 1}`);
      if (lesson.lessonType === "micro_activity") {
        const validation = validateMicroActivityConfig(lesson.microActivityConfig);
        if (!validation.valid) {
          throw new BadRequestException(
            `Mikro-aktywność w lekcji ${index + 1} jest nieprawidłowa: ${validation.errors.join(" ")}`,
          );
        }
        if (lesson.content.length > 0) {
          assertSafeText(lesson.content, `Opis lekcji ${index + 1}`);
        }
      } else {
        if (lesson.content.length < 20) {
          throw new BadRequestException(
            `Lekcja ${index + 1} musi mieć tytuł (min. 3 znaki) i treść (min. 20 znaków).`,
          );
        }
        assertSafeText(lesson.content, `Treść lekcji ${index + 1}`);
      }
    }

    const lessonsJson = JSON.stringify(lessons);
    const res = await this.dbAdmin.execute(sql`
      INSERT INTO community_course_submissions (
        tenant_id, author_id, title, description, category_name, estimated_minutes, cover_key, lessons_json, status
      )
      VALUES (
        ${currentUser.tenantId}::uuid,
        ${currentUser.userId}::uuid,
        ${title},
        ${description},
        ${categoryName},
        ${estimatedMinutes},
        ${coverKey},
        ${lessonsJson}::jsonb,
        'pending_review'
      )
      RETURNING
        id, author_id, title, description, category_name, estimated_minutes,
        cover_key, lessons_json, status, admin_feedback, published_course_id,
        reviewed_by, reviewed_at, created_at, updated_at
    `);
    const row = extractRows(res)[0]!;

    return {
      submission: {
        id: toStr(row.id),
        authorId: toStr(row.author_id),
        title: toStr(row.title),
        description: toStr(row.description),
        categoryName: toStr(row.category_name),
        estimatedMinutes: toInt(row.estimated_minutes),
        coverKey: toStr(row.cover_key, DEFAULT_COVER_KEY),
        lessons: parseLessons(row.lessons_json),
        status: toStr(row.status),
        adminFeedback: toNullableStr(row.admin_feedback),
        publishedCourseId: toNullableStr(row.published_course_id),
        reviewedBy: toNullableStr(row.reviewed_by),
        reviewedAt: row.reviewed_at ? toIso(row.reviewed_at) : null,
        createdAt: toIso(row.created_at),
        updatedAt: toIso(row.updated_at),
      },
    };
  }

  async getAdminModerationQueue(currentUser: CurrentUserType): Promise<{
    reportedPosts: ReportedPostAdminItem[];
    courseSubmissions: CommunityCourseSubmissionItem[];
  }> {
    await this.ensureTables();

    const [postsRes, reportsRes, submissionsRes] = await Promise.all([
      this.dbAdmin.execute(sql`
        SELECT
          p.id, p.author_id, p.category, p.content, p.image_key, p.status, p.reports_count, p.created_at,
          u.first_name, u.last_name
        FROM social_posts p
        INNER JOIN users u ON u.id = p.author_id
        WHERE p.tenant_id = ${currentUser.tenantId}::uuid
          AND p.status <> 'deleted'
          AND (p.reports_count > 0 OR p.status = 'hidden')
        ORDER BY p.reports_count DESC, p.created_at DESC
        LIMIT 50
      `),
      this.dbAdmin.execute(sql`
        SELECT r.post_id, r.reporter_id, r.reason, r.created_at
        FROM social_post_reports r
        INNER JOIN social_posts p ON p.id = r.post_id
        WHERE p.tenant_id = ${currentUser.tenantId}::uuid
        ORDER BY r.created_at DESC
        LIMIT 300
      `),
      this.dbAdmin.execute(sql`
        SELECT
          s.id, s.author_id, s.title, s.description, s.category_name, s.estimated_minutes,
          s.cover_key, s.lessons_json, s.status, s.admin_feedback, s.published_course_id,
          s.reviewed_by, s.reviewed_at, s.created_at, s.updated_at,
          u.first_name, u.last_name, u.avatar_reference
        FROM community_course_submissions s
        INNER JOIN users u ON u.id = s.author_id
        WHERE s.tenant_id = ${currentUser.tenantId}::uuid
        ORDER BY
          CASE WHEN s.status = 'pending_review' THEN 0 ELSE 1 END ASC,
          s.created_at DESC
        LIMIT 100
      `),
    ]);

    const reportsByPost = new Map<
      string,
      Array<{ reporterId: string; reason: string; createdAt: string }>
    >();
    for (const row of extractRows(reportsRes)) {
      const postId = toStr(row.post_id);
      const list = reportsByPost.get(postId) ?? [];
      list.push({
        reporterId: toStr(row.reporter_id),
        reason: toStr(row.reason),
        createdAt: toIso(row.created_at),
      });
      reportsByPost.set(postId, list);
    }

    const reportedPosts: ReportedPostAdminItem[] = await Promise.all(
      extractRows(postsRes).map(async (row) => {
        const id = toStr(row.id);
        return {
          id,
          authorId: toStr(row.author_id),
          category: toStr(row.category),
          content: toStr(row.content),
          imageUrl: await this.resolveImageUrl(toNullableStr(row.image_key)),
          status: toStr(row.status),
          reportsCount: toInt(row.reports_count),
          createdAt: toIso(row.created_at),
          author: {
            id: toStr(row.author_id),
            firstName: toStr(row.first_name),
            lastName: toStr(row.last_name),
          },
          reports: reportsByPost.get(id) ?? [],
        };
      }),
    );

    const courseSubmissions: CommunityCourseSubmissionItem[] = await Promise.all(
      extractRows(submissionsRes).map(async (row) => ({
        id: toStr(row.id),
        authorId: toStr(row.author_id),
        title: toStr(row.title),
        description: toStr(row.description),
        categoryName: toStr(row.category_name),
        estimatedMinutes: toInt(row.estimated_minutes),
        coverKey: toStr(row.cover_key, DEFAULT_COVER_KEY),
        lessons: parseLessons(row.lessons_json),
        status: toStr(row.status),
        adminFeedback: toNullableStr(row.admin_feedback),
        publishedCourseId: toNullableStr(row.published_course_id),
        reviewedBy: toNullableStr(row.reviewed_by),
        reviewedAt: row.reviewed_at ? toIso(row.reviewed_at) : null,
        createdAt: toIso(row.created_at),
        updatedAt: toIso(row.updated_at),
        author: {
          id: toStr(row.author_id),
          firstName: toStr(row.first_name),
          lastName: toStr(row.last_name),
          avatarUrl: await this.resolveImageUrl(toNullableStr(row.avatar_reference)),
        },
      })),
    );

    return { reportedPosts, courseSubmissions };
  }

  async resolveReportedPost(currentUser: CurrentUserType, postId: string, rawBody: unknown) {
    await this.ensureTables();
    assertUuid(postId, "postId");

    const body = isPlainObject(rawBody) ? rawBody : {};
    const action = toStr(body.action).trim().toLowerCase();
    if (!["restore", "hide", "delete"].includes(action)) {
      throw new BadRequestException("Dozwolone akcje to: restore, hide, delete.");
    }
    // DSA Art. 17 - statement of reasons for moderation decisions.
    const reason = toStr(body.reason).trim().slice(0, 600) || null;
    if (reason) assertSafeText(reason, "Uzasadnienie moderacji");

    const postRes = await this.dbAdmin.execute(sql`
      SELECT id FROM social_posts
      WHERE id = ${postId}::uuid AND tenant_id = ${currentUser.tenantId}::uuid
      LIMIT 1
    `);
    if (extractRows(postRes).length === 0) {
      throw new NotFoundException("Nie znaleziono posta.");
    }

    const nextStatus =
      action === "restore" ? "published" : action === "hide" ? "hidden" : "deleted";

    if (action === "restore") {
      await this.dbAdmin.execute(sql`
        DELETE FROM social_post_reports WHERE post_id = ${postId}::uuid
      `);
      await this.dbAdmin.execute(sql`
        UPDATE social_posts
        SET status = 'published', reports_count = 0, moderation_reason = NULL, updated_at = NOW()
        WHERE id = ${postId}::uuid
      `);
    } else {
      await this.dbAdmin.execute(sql`
        UPDATE social_posts
        SET status = ${nextStatus}, moderation_reason = ${reason}, updated_at = NOW()
        WHERE id = ${postId}::uuid
      `);
    }

    return { status: nextStatus, reason };
  }

  private async ensureCategoryId(tenantId: string, categoryName: string): Promise<string> {
    const existingRes = await this.dbAdmin.execute(sql`
      SELECT id
      FROM categories
      WHERE tenant_id = ${tenantId}::uuid
        AND LOWER(COALESCE(title->>base_language, title->>'pl', title->>'en', '')) = LOWER(${categoryName})
      LIMIT 1
    `);
    const existing = extractRows(existingRes)[0];
    if (existing) return toStr(existing.id);

    const titleJson = JSON.stringify({ [SUPPORTED_LANGUAGES.PL]: categoryName });
    const insertedRes = await this.dbAdmin.execute(sql`
      INSERT INTO categories (title, base_language, available_locales, tenant_id)
      VALUES (${titleJson}::jsonb, ${SUPPORTED_LANGUAGES.PL}, ARRAY[${SUPPORTED_LANGUAGES.PL}]::text[], ${tenantId}::uuid)
      ON CONFLICT DO NOTHING
      RETURNING id
    `);
    const inserted = extractRows(insertedRes)[0];
    if (inserted) return toStr(inserted.id);

    const retryRes = await this.dbAdmin.execute(sql`
      SELECT id
      FROM categories
      WHERE tenant_id = ${tenantId}::uuid
        AND LOWER(COALESCE(title->>base_language, title->>'pl', title->>'en', '')) = LOWER(${categoryName})
      LIMIT 1
    `);
    const retry = extractRows(retryRes)[0];
    if (!retry) {
      throw new BadRequestException("Nie udało się utworzyć kategorii dla kursu.");
    }
    return toStr(retry.id);
  }

  private async generateUniqueCourseShortId(): Promise<string> {
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const candidate = generateShortId();
      const existsRes = await this.dbAdmin.execute(sql`
        SELECT 1 FROM courses WHERE short_id = ${candidate} LIMIT 1
      `);
      if (extractRows(existsRes).length === 0) {
        return candidate;
      }
    }
    throw new BadRequestException("Nie udało się wygenerować unikalnego identyfikatora kursu.");
  }

  async reviewCourseSubmission(
    currentUser: CurrentUserType,
    submissionId: string,
    rawBody: unknown,
  ) {
    await this.ensureTables();
    assertUuid(submissionId, "submissionId");

    const body = isPlainObject(rawBody) ? rawBody : {};
    const action = toStr(body.action).trim().toLowerCase();
    const feedback = toStr(body.feedback).trim().slice(0, 600) || null;
    if (action !== "approve" && action !== "reject") {
      throw new BadRequestException("Dozwolone akcje to: approve lub reject.");
    }

    const subRes = await this.dbAdmin.execute(sql`
      SELECT
        id, tenant_id, author_id, title, description, category_name, estimated_minutes,
        cover_key, lessons_json, status, admin_feedback, published_course_id,
        reviewed_by, reviewed_at, created_at, updated_at
      FROM community_course_submissions
      WHERE id = ${submissionId}::uuid
        AND tenant_id = ${currentUser.tenantId}::uuid
      LIMIT 1
    `);
    const subRow = extractRows(subRes)[0];
    if (!subRow) {
      throw new NotFoundException("Nie znaleziono zgłoszenia kursu.");
    }
    if (toStr(subRow.status) !== "pending_review") {
      throw new BadRequestException("To zgłoszenie zostało już rozpatrzone.");
    }

    if (action === "reject") {
      const updatedRes = await this.dbAdmin.execute(sql`
        UPDATE community_course_submissions
        SET
          status = 'rejected',
          admin_feedback = ${feedback},
          reviewed_by = ${currentUser.userId}::uuid,
          reviewed_at = NOW(),
          updated_at = NOW()
        WHERE id = ${submissionId}::uuid
        RETURNING
          id, author_id, title, description, category_name, estimated_minutes,
          cover_key, lessons_json, status, admin_feedback, published_course_id,
          reviewed_by, reviewed_at, created_at, updated_at
      `);
      const updated = extractRows(updatedRes)[0]!;
      return {
        submission: {
          id: toStr(updated.id),
          authorId: toStr(updated.author_id),
          title: toStr(updated.title),
          description: toStr(updated.description),
          categoryName: toStr(updated.category_name),
          estimatedMinutes: toInt(updated.estimated_minutes),
          coverKey: toStr(updated.cover_key, DEFAULT_COVER_KEY),
          lessons: parseLessons(updated.lessons_json),
          status: toStr(updated.status),
          adminFeedback: toNullableStr(updated.admin_feedback),
          publishedCourseId: null,
          reviewedBy: toNullableStr(updated.reviewed_by),
          reviewedAt: updated.reviewed_at ? toIso(updated.reviewed_at) : null,
          createdAt: toIso(updated.created_at),
          updatedAt: toIso(updated.updated_at),
        },
        publishedCourseId: null,
      };
    }

    // Approve & publish as a real course in courses / course_slugs / chapters / lessons
    const tenantId = toStr(subRow.tenant_id);
    const authorId = toStr(subRow.author_id);
    const title = toStr(subRow.title);
    const description = toStr(subRow.description);
    const categoryName = toStr(subRow.category_name, DEFAULT_CATEGORY_NAME);
    const coverKey = toStr(subRow.cover_key, DEFAULT_COVER_KEY);
    const lessons = parseLessons(subRow.lessons_json);

    if (lessons.length === 0) {
      throw new BadRequestException("Zgłoszenie nie zawiera żadnych lekcji.");
    }

    const categoryId = await this.ensureCategoryId(tenantId, categoryName);
    const shortId = await this.generateUniqueCourseShortId();
    const slug = buildCourseSlug(title);

    const lang = SUPPORTED_LANGUAGES.PL;
    const titleJson = JSON.stringify({ [lang]: title });
    const descriptionJson = JSON.stringify({ [lang]: description });
    const settingsJson = JSON.stringify({
      repetitionEnabled: false,
      lessonSequenceEnabled: LESSON_SEQUENCE_ENABLED,
      quizFeedbackEnabled: QUIZ_FEEDBACK_ENABLED,
      videoCompletionTrackingEnabled: VIDEO_COMPLETION_TRACKING_ENABLED,
      audioCompletionTrackingEnabled: AUDIO_COMPLETION_TRACKING_ENABLED,
      certificateSignature: null,
      certificateFontColor: DEFAULT_CERTIFICATE_FONT_COLOR,
      certificateValidity: null,
    });

    const courseRes = await this.dbAdmin.execute(sql`
      INSERT INTO courses (
        short_id,
        title,
        description,
        thumbnail_s3_key,
        thumbnail_position_y,
        status,
        is_archived,
        has_certificate,
        price_in_cents,
        show_author_section,
        currency,
        chapter_count,
        learning_outcomes,
        duration_estimates,
        author_id,
        category_id,
        settings,
        base_language,
        available_locales,
        tenant_id
      )
      VALUES (
        ${shortId},
        ${titleJson}::jsonb,
        ${descriptionJson}::jsonb,
        ${coverKey},
        50,
        'published',
        false,
        true,
        0,
        true,
        'pln',
        1,
        '{}'::jsonb,
        '{}'::jsonb,
        ${authorId}::uuid,
        ${categoryId}::uuid,
        ${settingsJson}::jsonb,
        ${lang},
        ARRAY[${lang}]::text[],
        ${tenantId}::uuid
      )
      RETURNING id
    `);
    const publishedCourseId = toStr(extractRows(courseRes)[0]?.id);

    await this.dbAdmin.execute(sql`
      INSERT INTO course_slugs (slug, course_short_id, lang, tenant_id)
      VALUES (${slug}, ${shortId}, ${lang}, ${tenantId}::uuid)
      ON CONFLICT (course_short_id, lang) DO UPDATE SET slug = EXCLUDED.slug, updated_at = NOW()
    `);

    const chapterTitleJson = JSON.stringify({ [lang]: "Moduł 1: Lekcje" });
    const chapterRes = await this.dbAdmin.execute(sql`
      INSERT INTO chapters (
        title, course_id, author_id, is_freemium, display_order, lesson_count, duration_estimates, tenant_id
      )
      VALUES (
        ${chapterTitleJson}::jsonb,
        ${publishedCourseId}::uuid,
        ${authorId}::uuid,
        false,
        1,
        ${lessons.length},
        '{}'::jsonb,
        ${tenantId}::uuid
      )
      RETURNING id
    `);
    const chapterId = toStr(extractRows(chapterRes)[0]?.id);

    for (const [index, lesson] of lessons.entries()) {
      const lessonTitleJson = JSON.stringify({ [lang]: lesson.title });
      const isMicroActivity =
        lesson.lessonType === "micro_activity" &&
        validateMicroActivityConfig(lesson.microActivityConfig).valid;

      if (isMicroActivity && lesson.microActivityConfig) {
        const configJson = JSON.stringify(lesson.microActivityConfig);
        const lessonDescJson = lesson.content
          ? JSON.stringify({ [lang]: formatLessonContentToHtml(lesson.content) })
          : null;
        await this.dbAdmin.execute(sql`
          INSERT INTO lessons (
            chapter_id, type, title, description, display_order, is_external, duration_estimates, micro_activity_config, tenant_id
          )
          VALUES (
            ${chapterId}::uuid,
            ${LESSON_TYPES.MICRO_ACTIVITY},
            ${lessonTitleJson}::jsonb,
            ${lessonDescJson}::jsonb,
            ${index + 1},
            false,
            '{}'::jsonb,
            ${configJson}::jsonb,
            ${tenantId}::uuid
          )
        `);
      } else {
        const lessonHtmlJson = JSON.stringify({
          [lang]: formatLessonContentToHtml(lesson.content),
        });
        await this.dbAdmin.execute(sql`
          INSERT INTO lessons (
            chapter_id, type, title, description, display_order, is_external, duration_estimates, tenant_id
          )
          VALUES (
            ${chapterId}::uuid,
            ${LESSON_TYPES.CONTENT},
            ${lessonTitleJson}::jsonb,
            ${lessonHtmlJson}::jsonb,
            ${index + 1},
            false,
            '{}'::jsonb,
            ${tenantId}::uuid
          )
        `);
      }
    }

    const updatedRes = await this.dbAdmin.execute(sql`
      UPDATE community_course_submissions
      SET
        status = 'approved',
        admin_feedback = ${feedback},
        published_course_id = ${publishedCourseId}::uuid,
        reviewed_by = ${currentUser.userId}::uuid,
        reviewed_at = NOW(),
        updated_at = NOW()
      WHERE id = ${submissionId}::uuid
      RETURNING
        id, author_id, title, description, category_name, estimated_minutes,
        cover_key, lessons_json, status, admin_feedback, published_course_id,
        reviewed_by, reviewed_at, created_at, updated_at
    `);
    const updated = extractRows(updatedRes)[0]!;

    // Auto-publish celebratory post in the community feed
    const announcement = `🎉 Mój autorski kurs „${title}” właśnie przeszedł weryfikację i jest już dostępny na platformie Liderów Jutra! Sprawdź go w katalogu kursów i daj znać, co myślisz.`;
    await this.dbAdmin.execute(sql`
      INSERT INTO social_posts (tenant_id, author_id, category, content, status)
      VALUES (
        ${tenantId}::uuid,
        ${authorId}::uuid,
        'sukces',
        ${announcement},
        'published'
      )
    `);

    return {
      submission: {
        id: toStr(updated.id),
        authorId: toStr(updated.author_id),
        title: toStr(updated.title),
        description: toStr(updated.description),
        categoryName: toStr(updated.category_name),
        estimatedMinutes: toInt(updated.estimated_minutes),
        coverKey: toStr(updated.cover_key, DEFAULT_COVER_KEY),
        lessons: parseLessons(updated.lessons_json),
        status: toStr(updated.status),
        adminFeedback: toNullableStr(updated.admin_feedback),
        publishedCourseId,
        reviewedBy: toNullableStr(updated.reviewed_by),
        reviewedAt: updated.reviewed_at ? toIso(updated.reviewed_at) : null,
        createdAt: toIso(updated.created_at),
        updatedAt: toIso(updated.updated_at),
      },
      publishedCourseId,
    };
  }
}
