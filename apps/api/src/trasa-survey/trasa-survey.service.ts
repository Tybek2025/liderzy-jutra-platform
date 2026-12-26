import { createHash, randomBytes, timingSafeEqual } from "crypto";

import { BadRequestException, Inject, Injectable, Logger } from "@nestjs/common";
import { sql } from "drizzle-orm";

import { DB_ADMIN } from "src/storage/db/db.providers";

import type { OnModuleInit } from "@nestjs/common";
import type { DatabasePg } from "src/common";

export interface PlatformPulse {
  onlineNow: number;
  activeToday: number;
  activeLast7Days: number;
  activeLast30Days: number;
  totalUsers: number;
  newUsersLast7Days: number;
  publishedCourses: number;
  totalEnrollments: number;
  completedCourses: number;
  issuedCertificates: number;
  surveyResponsesTotal: number;
  surveyResponsesToday: number;
  surveyCitiesCount: number;
  unlockedBadgesTotal: number;
  updatedAt: string;
}

export interface UserTrasaBadge {
  city: string;
  claimedAt: string;
}

export interface ClaimTrasaBadgeResult {
  badge: UserTrasaBadge;
  allBadges: UserTrasaBadge[];
}

export interface CheckinTrasaBadgeResult {
  badge: UserTrasaBadge;
  allBadges: UserTrasaBadge[];
  newlyUnlocked: boolean;
}

export interface SubmitTrasaSurveyPayload {
  city: string;
  ageGroup?: string | null;
  schoolType?: string | null;
  answers: Record<string, unknown>;
}

export interface SubmitTrasaSurveyResult {
  id: string;
  city: string;
  createdAt: string;
  claimToken: string;
}

export interface SurveyCityCount {
  city: string;
  count: number;
}

export interface SurveyLabelCount {
  label: string;
  count: number;
}

export interface SurveyLikertAverage {
  sum: number;
  count: number;
  avg: number;
}

export interface SurveyOpenAnswerItem {
  city: string;
  createdAt: string;
  q9?: string;
  q10?: string;
  q13?: string;
  q14?: string;
  q15a?: string;
  q15b?: string;
  q15c?: string;
  q26?: string;
}

export interface TrasaSurveySummary {
  totalResponses: number;
  todayResponses: number;
  selectedCity: string;
  byCity: SurveyCityCount[];
  byAgeGroup: SurveyLabelCount[];
  bySchoolType: SurveyLabelCount[];
  optionCounts: Record<string, Record<string, number>>;
  likertAverages: Record<string, SurveyLikertAverage>;
  recentOpenAnswers: SurveyOpenAnswerItem[];
}

export interface ExportedSurveyFile {
  contentType: string;
  filename: string;
  body: string;
}

const MAX_CITY_LENGTH = 80;
const MAX_META_LENGTH = 80;
const MAX_ANSWERS_BYTES = 32 * 1024;
const MAX_EXPORT_ROWS = 10_000;
const OPEN_ANSWER_KEYS = new Set(["q9", "q10", "q13", "q14", "q15a", "q15b", "q15c", "q26"]);
const CSV_FORMULA_PREFIX = /^[=+\-@\t\r]/;
const VALID_TRASA_CITY_SLUGS = new Set([
  "krakow",
  "kielce",
  "lublin",
  "warszawa",
  "olsztyn",
  "trojmiasto",
  "bydgoszcz",
  "torun",
  "poznan",
  "szczecin",
  "kalisz",
  "zielona-gora",
  "wroclaw",
  "opole",
  "katowice",
  "zywiec",
  "tarnow",
  "rzeszow",
  "lodz",
  "bialystok",
]);

function computeCityCheckinCode(citySlug: string): string {
  return createHash("sha256").update(`lj2027-checkin:${citySlug}`).digest("hex").slice(0, 10);
}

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
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.trunc(value);
  }

  if (typeof value === "string") {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function toIsoString(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }

  return new Date().toISOString();
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseAnswersObject(raw: unknown): Record<string, unknown> {
  let current: unknown = raw;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (isPlainObject(current)) {
      return current;
    }

    if (typeof current === "string") {
      try {
        current = JSON.parse(current);
      } catch {
        return {};
      }
      continue;
    }

    return {};
  }

  return isPlainObject(current) ? current : {};
}

function sanitizeOptionalText(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  return trimmed.slice(0, maxLength);
}

function escapeCsvCell(rawValue: unknown): string {
  let str = "";

  if (rawValue === null || rawValue === undefined) {
    str = "";
  } else if (typeof rawValue === "string") {
    str = rawValue;
  } else if (typeof rawValue === "number" || typeof rawValue === "boolean") {
    str = String(rawValue);
  } else {
    str = JSON.stringify(rawValue);
  }

  if (str.length > 0 && CSV_FORMULA_PREFIX.test(str)) {
    str = `'${str}`;
  }

  if (str.includes('"') || str.includes(",") || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

function normalizeCityFilter(city?: string): string | null {
  if (!city) return null;

  const trimmed = city.trim();
  if (!trimmed || trimmed.toLowerCase() === "all") return null;

  return trimmed.slice(0, MAX_CITY_LENGTH);
}

function incrementOptionCount(
  optionCounts: Record<string, Record<string, number>>,
  key: string,
  value: string,
): void {
  const cleanValue = value.trim();
  if (!cleanValue) return;

  if (!optionCounts[key]) {
    optionCounts[key] = {};
  }

  optionCounts[key][cleanValue] = (optionCounts[key][cleanValue] ?? 0) + 1;
}

function addLikertSample(
  likertAverages: Record<string, SurveyLikertAverage>,
  key: string,
  value: number,
): void {
  if (!Number.isFinite(value) || value < 1 || value > 5) return;

  const existing = likertAverages[key] ?? { sum: 0, count: 0, avg: 0 };
  const nextSum = existing.sum + value;
  const nextCount = existing.count + 1;

  likertAverages[key] = {
    sum: nextSum,
    count: nextCount,
    avg: Math.round((nextSum / nextCount) * 100) / 100,
  };
}

function flattenAnswerValueForCsv(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map((item) => String(item)).join("; ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

@Injectable()
export class TrasaSurveyService implements OnModuleInit {
  private readonly logger = new Logger(TrasaSurveyService.name);
  private tableReady = false;

  constructor(@Inject(DB_ADMIN) private readonly dbAdmin: DatabasePg) {}

  async onModuleInit(): Promise<void> {
    await this.ensureTable();
  }

  private async ensureTable(): Promise<boolean> {
    if (this.tableReady) return true;

    try {
      await this.dbAdmin.execute(sql`
        CREATE TABLE IF NOT EXISTS trasa_survey_responses (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          city TEXT NOT NULL,
          age_group TEXT,
          school_type TEXT,
          answers JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await this.dbAdmin.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_trasa_survey_city ON trasa_survey_responses (city)
      `);
      await this.dbAdmin.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_trasa_survey_created_at ON trasa_survey_responses (created_at DESC)
      `);
      await this.dbAdmin.execute(sql`
        CREATE TABLE IF NOT EXISTS trasa_badge_claims (
          token TEXT PRIMARY KEY,
          city TEXT NOT NULL,
          claimed_by_user_id UUID,
          claimed_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await this.dbAdmin.execute(sql`
        CREATE TABLE IF NOT EXISTS user_trasa_badges (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL,
          city TEXT NOT NULL,
          claimed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          UNIQUE (user_id, city)
        )
      `);
      await this.dbAdmin.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_user_trasa_badges_user ON user_trasa_badges (user_id)
      `);
      this.tableReady = true;
      return true;
    } catch (error) {
      this.logger.warn(
        `Could not ensure trasa_survey_responses table yet: ${error instanceof Error ? error.message : String(error)}`,
      );
      return false;
    }
  }

  async getPlatformPulse(): Promise<PlatformPulse> {
    await this.ensureTable();

    let onlineNow = 0;
    let activeToday = 0;
    let activeLast7Days = 0;
    let activeLast30Days = 0;
    let totalUsers = 0;
    let newUsersLast7Days = 0;
    let publishedCourses = 0;
    let totalEnrollments = 0;
    let completedCourses = 0;
    let issuedCertificates = 0;
    let surveyResponsesTotal = 0;
    let surveyResponsesToday = 0;
    let surveyCitiesCount = 0;
    let unlockedBadgesTotal = 0;

    try {
      const activityResult = await this.dbAdmin.execute(sql`
        SELECT
          COUNT(DISTINCT CASE WHEN seen_at >= NOW() - INTERVAL '15 minutes' THEN uid END)::int AS online_now,
          COUNT(DISTINCT CASE WHEN seen_at >= NOW() - INTERVAL '24 hours' THEN uid END)::int AS active_today,
          COUNT(DISTINCT CASE WHEN seen_at >= NOW() - INTERVAL '7 days' THEN uid END)::int AS active_last_7_days,
          COUNT(DISTINCT CASE WHEN seen_at >= NOW() - INTERVAL '30 days' THEN uid END)::int AS active_last_30_days
        FROM (
          SELECT actor_id AS uid, created_at AS seen_at
          FROM activity_logs
          WHERE created_at >= NOW() - INTERVAL '30 days'
          UNION ALL
          SELECT student_id AS uid, last_opened_at AS seen_at
          FROM student_courses
          WHERE last_opened_at >= NOW() - INTERVAL '30 days'
          UNION ALL
          SELECT student_id AS uid, updated_at AS seen_at
          FROM student_lesson_progress
          WHERE updated_at >= NOW() - INTERVAL '30 days'
          UNION ALL
          SELECT user_id AS uid, last_activity_date AS seen_at
          FROM user_statistics
          WHERE last_activity_date >= NOW() - INTERVAL '30 days'
        ) activity
      `);
      const row = extractRows(activityResult)[0];
      if (row) {
        onlineNow = toInt(row.online_now);
        activeToday = toInt(row.active_today);
        activeLast7Days = toInt(row.active_last_7_days);
        activeLast30Days = toInt(row.active_last_30_days);
      }
    } catch (error) {
      this.logger.warn(
        `Platform pulse activity query failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    try {
      const usersResult = await this.dbAdmin.execute(sql`
        SELECT
          COUNT(*)::int AS total_users,
          COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS new_users_last_7_days
        FROM users
        WHERE archived = false AND deleted_at IS NULL
      `);
      const row = extractRows(usersResult)[0];
      if (row) {
        totalUsers = toInt(row.total_users);
        newUsersLast7Days = toInt(row.new_users_last_7_days);
      }
    } catch (error) {
      this.logger.warn(
        `Platform pulse users query failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    try {
      const coursesResult = await this.dbAdmin.execute(sql`
        SELECT COUNT(*)::int AS published_courses
        FROM courses
        WHERE status = 'published' AND is_archived = false
      `);
      const row = extractRows(coursesResult)[0];
      if (row) {
        publishedCourses = toInt(row.published_courses);
      }
    } catch (error) {
      this.logger.warn(
        `Platform pulse courses query failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    try {
      const enrollmentsResult = await this.dbAdmin.execute(sql`
        SELECT
          COUNT(*)::int AS total_enrollments,
          COUNT(*) FILTER (WHERE completed_at IS NOT NULL)::int AS completed_courses
        FROM student_courses
        WHERE status = 'enrolled'
      `);
      const row = extractRows(enrollmentsResult)[0];
      if (row) {
        totalEnrollments = toInt(row.total_enrollments);
        completedCourses = toInt(row.completed_courses);
      }
    } catch (error) {
      this.logger.warn(
        `Platform pulse enrollments query failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    try {
      const certResult = await this.dbAdmin.execute(sql`
        SELECT COUNT(*)::int AS issued_certificates
        FROM certificates
        WHERE status = 'active'
      `);
      const row = extractRows(certResult)[0];
      if (row) {
        issuedCertificates = toInt(row.issued_certificates);
      }
    } catch (error) {
      this.logger.warn(
        `Platform pulse certificates query failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    try {
      const surveyResult = await this.dbAdmin.execute(sql`
        SELECT
          COUNT(*)::int AS total_responses,
          COUNT(*) FILTER (WHERE created_at >= date_trunc('day', NOW()))::int AS today_responses,
          COUNT(DISTINCT city)::int AS cities_count
        FROM trasa_survey_responses
      `);
      const row = extractRows(surveyResult)[0];
      if (row) {
        surveyResponsesTotal = toInt(row.total_responses);
        surveyResponsesToday = toInt(row.today_responses);
        surveyCitiesCount = toInt(row.cities_count);
      }
      const badgeResult = await this.dbAdmin.execute(sql`
        SELECT COUNT(*)::int AS total_badges FROM user_trasa_badges
      `);
      const badgeRow = extractRows(badgeResult)[0];
      if (badgeRow) {
        unlockedBadgesTotal = toInt(badgeRow.total_badges);
      }
    } catch (error) {
      this.logger.warn(
        `Platform pulse survey query failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    return {
      onlineNow,
      activeToday,
      activeLast7Days,
      activeLast30Days,
      totalUsers,
      newUsersLast7Days,
      publishedCourses,
      totalEnrollments,
      completedCourses,
      issuedCertificates,
      surveyResponsesTotal,
      surveyResponsesToday,
      surveyCitiesCount,
      unlockedBadgesTotal,
      updatedAt: new Date().toISOString(),
    };
  }

  async submitResponse(payload: unknown): Promise<SubmitTrasaSurveyResult> {
    if (!isPlainObject(payload)) {
      throw new BadRequestException("Invalid survey payload.");
    }

    const rawCity = payload.city;
    if (typeof rawCity !== "string") {
      throw new BadRequestException("City is required.");
    }

    const city = rawCity.trim();
    if (city.length === 0 || city.length > MAX_CITY_LENGTH) {
      throw new BadRequestException(`City must be between 1 and ${MAX_CITY_LENGTH} characters.`);
    }

    const answers = payload.answers;
    if (!isPlainObject(answers)) {
      throw new BadRequestException("Answers must be a JSON object.");
    }

    const serializedAnswers = JSON.stringify(answers);
    if (Buffer.byteLength(serializedAnswers, "utf8") > MAX_ANSWERS_BYTES) {
      throw new BadRequestException("Answers payload exceeds 32 KB limit.");
    }

    const ageGroup = sanitizeOptionalText(payload.ageGroup, MAX_META_LENGTH);
    const schoolType = sanitizeOptionalText(payload.schoolType, MAX_META_LENGTH);

    await this.ensureTable();

    const insertResult = await this.dbAdmin.execute(sql`
      INSERT INTO trasa_survey_responses (city, age_group, school_type, answers)
      VALUES (${city}, ${ageGroup}, ${schoolType}, CAST(${serializedAnswers} AS text)::jsonb)
      RETURNING id, city, created_at
    `);

    const row = extractRows(insertResult)[0];
    if (!row) {
      throw new BadRequestException("Could not save survey response.");
    }

    const savedCity = typeof row.city === "string" ? row.city : city;
    // Generate an anonymous single-use claim token completely unlinked from trasa_survey_responses (Art. 25 RODO).
    const claimToken = randomBytes(16).toString("hex");
    await this.dbAdmin.execute(sql`
      INSERT INTO trasa_badge_claims (token, city)
      VALUES (${claimToken}, ${savedCity})
    `);

    return {
      id: typeof row.id === "string" ? row.id : String(row.id ?? ""),
      city: savedCity,
      createdAt: toIsoString(row.created_at),
      claimToken,
    };
  }

  async claimBadge(userId: string, payload: unknown): Promise<ClaimTrasaBadgeResult> {
    if (!isPlainObject(payload) || typeof payload.token !== "string") {
      throw new BadRequestException("Claim token is required.");
    }

    const token = payload.token.trim();
    if (token.length < 16 || token.length > 128) {
      throw new BadRequestException("Invalid claim token.");
    }

    await this.ensureTable();

    const claimLookup = await this.dbAdmin.execute(sql`
      SELECT token, city, claimed_by_user_id, claimed_at
      FROM trasa_badge_claims
      WHERE token = ${token}
      LIMIT 1
    `);

    const claimRow = extractRows(claimLookup)[0];
    if (!claimRow) {
      throw new BadRequestException("Nieprawidłowy lub wygasły kod odznaki.");
    }

    const existingOwner =
      typeof claimRow.claimed_by_user_id === "string" ? claimRow.claimed_by_user_id : null;
    if (existingOwner && existingOwner !== userId) {
      throw new BadRequestException("Ten kod odznaki został już wykorzystany przez inne konto.");
    }

    const city = typeof claimRow.city === "string" ? claimRow.city : "cala-polska";

    await this.dbAdmin.execute(sql`
      UPDATE trasa_badge_claims
      SET claimed_by_user_id = ${userId}::uuid, claimed_at = COALESCE(claimed_at, NOW())
      WHERE token = ${token}
    `);

    const badgeUpsert = await this.dbAdmin.execute(sql`
      INSERT INTO user_trasa_badges (user_id, city)
      VALUES (${userId}::uuid, ${city})
      ON CONFLICT (user_id, city)
      DO UPDATE SET claimed_at = user_trasa_badges.claimed_at
      RETURNING city, claimed_at
    `);

    const badgeRow = extractRows(badgeUpsert)[0];
    const badge: UserTrasaBadge = {
      city: typeof badgeRow?.city === "string" ? badgeRow.city : city,
      claimedAt: toIsoString(badgeRow?.claimed_at),
    };

    const allBadges = await this.getUserBadges(userId);
    return { badge, allBadges };
  }

  async checkinCityBadge(userId: string, payload: unknown): Promise<CheckinTrasaBadgeResult> {
    if (
      !isPlainObject(payload) ||
      typeof payload.city !== "string" ||
      typeof payload.code !== "string"
    ) {
      throw new BadRequestException("Miasto i kod QR wydarzenia są wymagane.");
    }

    const city = payload.city.trim().toLowerCase();
    const code = payload.code.trim().toLowerCase();

    if (!VALID_TRASA_CITY_SLUGS.has(city)) {
      throw new BadRequestException("Nieprawidłowe miasto Trasy.");
    }

    const expectedCode = computeCityCheckinCode(city);
    const providedBuf = Buffer.from(code, "utf8");
    const expectedBuf = Buffer.from(expectedCode, "utf8");
    if (providedBuf.length !== expectedBuf.length || !timingSafeEqual(providedBuf, expectedBuf)) {
      throw new BadRequestException("Nieprawidłowy kod QR wydarzenia dla tego miasta.");
    }

    await this.ensureTable();

    const existingResult = await this.dbAdmin.execute(sql`
      SELECT city, claimed_at
      FROM user_trasa_badges
      WHERE user_id = ${userId}::uuid AND city = ${city}
      LIMIT 1
    `);

    const existingRow = extractRows(existingResult)[0];
    let badge: UserTrasaBadge;
    let newlyUnlocked: boolean;

    if (existingRow) {
      newlyUnlocked = false;
      badge = {
        city: typeof existingRow.city === "string" ? existingRow.city : city,
        claimedAt: toIsoString(existingRow.claimed_at),
      };
    } else {
      newlyUnlocked = true;
      const badgeUpsert = await this.dbAdmin.execute(sql`
        INSERT INTO user_trasa_badges (user_id, city)
        VALUES (${userId}::uuid, ${city})
        ON CONFLICT (user_id, city)
        DO UPDATE SET claimed_at = user_trasa_badges.claimed_at
        RETURNING city, claimed_at
      `);

      const badgeRow = extractRows(badgeUpsert)[0];
      badge = {
        city: typeof badgeRow?.city === "string" ? badgeRow.city : city,
        claimedAt: toIsoString(badgeRow?.claimed_at),
      };
    }

    const allBadges = await this.getUserBadges(userId);
    return { badge, allBadges, newlyUnlocked };
  }

  async getUserBadges(userId: string): Promise<UserTrasaBadge[]> {
    await this.ensureTable();

    const result = await this.dbAdmin.execute(sql`
      SELECT city, claimed_at
      FROM user_trasa_badges
      WHERE user_id = ${userId}::uuid
      ORDER BY claimed_at DESC
    `);

    return extractRows(result).map((row) => ({
      city: typeof row.city === "string" ? row.city : "cala-polska",
      claimedAt: toIsoString(row.claimed_at),
    }));
  }

  async getSummary(city?: string): Promise<TrasaSurveySummary> {
    await this.ensureTable();

    const cityFilter = normalizeCityFilter(city);

    const byCityResult = await this.dbAdmin.execute(sql`
      SELECT city, COUNT(*)::int AS count
      FROM trasa_survey_responses
      GROUP BY city
      ORDER BY count DESC, city ASC
    `);

    const byCity: SurveyCityCount[] = extractRows(byCityResult).map((row) => ({
      city: typeof row.city === "string" ? row.city : "unknown",
      count: toInt(row.count),
    }));

    const rowsResult = cityFilter
      ? await this.dbAdmin.execute(sql`
          SELECT city, age_group, school_type, answers, created_at
          FROM trasa_survey_responses
          WHERE city = ${cityFilter}
          ORDER BY created_at DESC
        `)
      : await this.dbAdmin.execute(sql`
          SELECT city, age_group, school_type, answers, created_at
          FROM trasa_survey_responses
          ORDER BY created_at DESC
        `);

    const rows = extractRows(rowsResult);
    const startOfTodayMs = new Date().setUTCHours(0, 0, 0, 0);

    let todayResponses = 0;
    const ageMap = new Map<string, number>();
    const schoolMap = new Map<string, number>();
    const optionCounts: Record<string, Record<string, number>> = {};
    const likertAverages: Record<string, SurveyLikertAverage> = {};
    const recentOpenAnswers: SurveyOpenAnswerItem[] = [];

    for (const row of rows) {
      const createdAt = toIsoString(row.created_at);
      if (Date.parse(createdAt) >= startOfTodayMs) {
        todayResponses += 1;
      }

      if (typeof row.age_group === "string" && row.age_group.trim().length > 0) {
        const label = row.age_group.trim();
        ageMap.set(label, (ageMap.get(label) ?? 0) + 1);
      }

      if (typeof row.school_type === "string" && row.school_type.trim().length > 0) {
        const label = row.school_type.trim();
        schoolMap.set(label, (schoolMap.get(label) ?? 0) + 1);
      }

      const answers = parseAnswersObject(row.answers);
      const openItem: SurveyOpenAnswerItem = {
        city: typeof row.city === "string" ? row.city : "unknown",
        createdAt,
      };
      let hasOpenContent = false;

      for (const [key, value] of Object.entries(answers)) {
        if (OPEN_ANSWER_KEYS.has(key)) {
          if (typeof value === "string" && value.trim().length > 0) {
            openItem[key as "q9" | "q10" | "q13" | "q14" | "q15a" | "q15b" | "q15c" | "q26"] =
              value.trim();
            hasOpenContent = true;
          }
          continue;
        }

        if (key === "q15" && isPlainObject(value)) {
          for (const sub of ["a", "b", "c"] as const) {
            const subVal = value[sub];
            if (typeof subVal === "string" && subVal.trim().length > 0) {
              openItem[`q15${sub}`] = subVal.trim();
              hasOpenContent = true;
            }
          }
          continue;
        }

        if (typeof value === "number") {
          addLikertSample(likertAverages, key, value);
          continue;
        }

        if (typeof value === "string") {
          incrementOptionCount(optionCounts, key, value);
          continue;
        }

        if (Array.isArray(value)) {
          for (const item of value) {
            if (typeof item === "string") {
              incrementOptionCount(optionCounts, key, item);
            }
          }
          continue;
        }

        if (isPlainObject(value)) {
          for (const [subKey, subVal] of Object.entries(value)) {
            if (typeof subVal === "number") {
              addLikertSample(likertAverages, `${key}.${subKey}`, subVal);
            } else if (typeof subVal === "string" && subVal.trim().length > 0) {
              incrementOptionCount(optionCounts, `${key}.${subKey}`, subVal);
            }
          }
        }
      }

      if (hasOpenContent && recentOpenAnswers.length < 25) {
        recentOpenAnswers.push(openItem);
      }
    }

    const byAgeGroup: SurveyLabelCount[] = Array.from(ageMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);

    const bySchoolType: SurveyLabelCount[] = Array.from(schoolMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);

    return {
      totalResponses: rows.length,
      todayResponses,
      selectedCity: cityFilter ?? "all",
      byCity,
      byAgeGroup,
      bySchoolType,
      optionCounts,
      likertAverages,
      recentOpenAnswers,
    };
  }

  async exportResponses(format: "csv" | "json", city?: string): Promise<ExportedSurveyFile> {
    await this.ensureTable();

    const cityFilter = normalizeCityFilter(city);
    const rowsResult = cityFilter
      ? await this.dbAdmin.execute(sql`
          SELECT id, city, age_group, school_type, answers, created_at
          FROM trasa_survey_responses
          WHERE city = ${cityFilter}
          ORDER BY created_at DESC
          LIMIT ${MAX_EXPORT_ROWS}
        `)
      : await this.dbAdmin.execute(sql`
          SELECT id, city, age_group, school_type, answers, created_at
          FROM trasa_survey_responses
          ORDER BY created_at DESC
          LIMIT ${MAX_EXPORT_ROWS}
        `);

    const rows = extractRows(rowsResult);
    const slug = cityFilter ? cityFilter.replace(/[^a-zA-Z0-9_-]/g, "_") : "all";

    if (format === "json") {
      const jsonRows = rows.map((row) => ({
        id: typeof row.id === "string" ? row.id : String(row.id ?? ""),
        city: typeof row.city === "string" ? row.city : "",
        ageGroup: typeof row.age_group === "string" ? row.age_group : null,
        schoolType: typeof row.school_type === "string" ? row.school_type : null,
        answers: parseAnswersObject(row.answers),
        createdAt: toIsoString(row.created_at),
      }));

      return {
        contentType: "application/json; charset=utf-8",
        filename: `liderzy-jutra-badanie-${slug}.json`,
        body: JSON.stringify(jsonRows, null, 2),
      };
    }

    const answerKeysSet = new Set<string>();
    for (const row of rows) {
      const answers = parseAnswersObject(row.answers);
      for (const key of Object.keys(answers)) {
        answerKeysSet.add(key);
      }
    }

    const sortedAnswerKeys = Array.from(answerKeysSet).sort((a, b) =>
      a.localeCompare(b, "en", { numeric: true }),
    );
    const headers = ["id", "created_at", "city", "age_group", "school_type", ...sortedAnswerKeys];
    const lines: string[] = [headers.map((header) => escapeCsvCell(header)).join(",")];

    for (const row of rows) {
      const answers = parseAnswersObject(row.answers);
      const cells = [
        escapeCsvCell(row.id),
        escapeCsvCell(toIsoString(row.created_at)),
        escapeCsvCell(row.city),
        escapeCsvCell(row.age_group),
        escapeCsvCell(row.school_type),
        ...sortedAnswerKeys.map((key) => escapeCsvCell(flattenAnswerValueForCsv(answers[key]))),
      ];
      lines.push(cells.join(","));
    }

    return {
      contentType: "text/csv; charset=utf-8",
      filename: `liderzy-jutra-badanie-${slug}.csv`,
      body: `\uFEFF${lines.join("\r\n")}`,
    };
  }
}
