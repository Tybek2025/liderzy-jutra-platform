import { BadRequestException, Inject, Injectable, Logger } from "@nestjs/common";
import { sql } from "drizzle-orm";

import { DB_ADMIN } from "src/storage/db/db.providers";

import type { OnModuleInit } from "@nestjs/common";
import type { DatabasePg } from "src/common";

export interface CourseNoteItem {
  lessonKey: string;
  content: string;
  updatedAt: string;
}

export interface CourseCreatorQuestionItem {
  id: string;
  courseId: string;
  lessonId: string | null;
  lessonTitle: string | null;
  question: string;
  status: string;
  createdAt: string;
}

export interface AdminCourseCreatorQuestionItem {
  id: string;
  courseId: string;
  courseTitle: string;
  lessonTitle: string | null;
  question: string;
  status: string;
  createdAt: string;
  authorName: string;
}

export interface ExportedQuestionsFile {
  contentType: string;
  filename: string;
  body: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_LESSON_KEY_LENGTH = 80;
const MAX_NOTE_CONTENT_LENGTH = 16_000;
const MIN_QUESTION_LENGTH = 5;
const MAX_QUESTION_LENGTH = 1500;
const MAX_LESSON_TITLE_LENGTH = 200;
const MAX_ADMIN_LIST_ROWS = 200;
const MAX_EXPORT_ROWS = 5000;
const CSV_FORMULA_PREFIX = /^[=+\-@\t\r]/;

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

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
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

function assertValidUuid(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || !UUID_REGEX.test(value.trim())) {
    throw new BadRequestException(`Nieprawidłowy identyfikator ${fieldName}.`);
  }

  return value.trim().toLowerCase();
}

function parseOptionalUuid(value: unknown, fieldName: string): string | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  return assertValidUuid(value, fieldName);
}

function formatAuthorName(firstName: unknown, lastName: unknown): string {
  const first = typeof firstName === "string" ? firstName.trim() : "";
  const last = typeof lastName === "string" ? lastName.trim() : "";

  if (!first && !last) {
    return "Uczestnik";
  }

  if (!last) {
    return first;
  }

  const initial = `${last.charAt(0).toUpperCase()}.`;
  return first ? `${first} ${initial}` : initial;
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

@Injectable()
export class CourseCompanionService implements OnModuleInit {
  private readonly logger = new Logger(CourseCompanionService.name);
  private tablesReady = false;

  constructor(@Inject(DB_ADMIN) private readonly dbAdmin: DatabasePg) {}

  async onModuleInit(): Promise<void> {
    await this.ensureTables();
  }

  private async ensureTables(): Promise<boolean> {
    if (this.tablesReady) return true;

    try {
      await this.dbAdmin.execute(sql`
        CREATE TABLE IF NOT EXISTS student_course_notes (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL,
          course_id UUID NOT NULL,
          lesson_key TEXT NOT NULL DEFAULT 'course',
          content TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          UNIQUE (user_id, course_id, lesson_key)
        )
      `);
      await this.dbAdmin.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_student_course_notes_user_course
        ON student_course_notes (user_id, course_id)
      `);
      await this.dbAdmin.execute(sql`
        CREATE TABLE IF NOT EXISTS course_creator_questions (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL,
          course_id UUID NOT NULL,
          lesson_id UUID,
          lesson_title TEXT,
          question TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'submitted',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await this.dbAdmin.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_course_creator_questions_course_created
        ON course_creator_questions (course_id, created_at DESC)
      `);
      await this.dbAdmin.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_course_creator_questions_user_course
        ON course_creator_questions (user_id, course_id)
      `);

      this.tablesReady = true;
      return true;
    } catch (error) {
      this.logger.warn(
        `Could not ensure course companion tables yet: ${error instanceof Error ? error.message : String(error)}`,
      );
      return false;
    }
  }

  async getNotes(userId: string, courseId: string): Promise<CourseNoteItem[]> {
    const validUserId = assertValidUuid(userId, "userId");
    const validCourseId = assertValidUuid(courseId, "courseId");

    await this.ensureTables();

    const result = await this.dbAdmin.execute(sql`
      SELECT lesson_key, content, updated_at
      FROM student_course_notes
      WHERE user_id = ${validUserId}::uuid AND course_id = ${validCourseId}::uuid
      ORDER BY updated_at DESC
    `);

    return extractRows(result).map((row) => ({
      lessonKey: typeof row.lesson_key === "string" ? row.lesson_key : "course",
      content: typeof row.content === "string" ? row.content : "",
      updatedAt: toIsoString(row.updated_at),
    }));
  }

  async upsertNote(userId: string, courseId: string, payload: unknown): Promise<CourseNoteItem> {
    const validUserId = assertValidUuid(userId, "userId");
    const validCourseId = assertValidUuid(courseId, "courseId");

    if (!isPlainObject(payload)) {
      throw new BadRequestException("Nieprawidłowe dane notatki.");
    }

    const rawLessonKey = typeof payload.lessonKey === "string" ? payload.lessonKey.trim() : "";
    const lessonKey = (rawLessonKey || "course").slice(0, MAX_LESSON_KEY_LENGTH);

    if (typeof payload.content !== "string") {
      throw new BadRequestException("Treść notatki musi być tekstem.");
    }

    if (payload.content.length > MAX_NOTE_CONTENT_LENGTH) {
      throw new BadRequestException(
        `Notatka nie może przekroczyć ${MAX_NOTE_CONTENT_LENGTH} znaków.`,
      );
    }

    await this.ensureTables();

    if (payload.content.trim().length === 0) {
      await this.dbAdmin.execute(sql`
        DELETE FROM student_course_notes
        WHERE user_id = ${validUserId}::uuid
          AND course_id = ${validCourseId}::uuid
          AND lesson_key = ${lessonKey}
      `);

      return {
        lessonKey,
        content: "",
        updatedAt: new Date().toISOString(),
      };
    }

    const upsertResult = await this.dbAdmin.execute(sql`
      INSERT INTO student_course_notes (user_id, course_id, lesson_key, content, updated_at)
      VALUES (${validUserId}::uuid, ${validCourseId}::uuid, ${lessonKey}, ${payload.content}, NOW())
      ON CONFLICT (user_id, course_id, lesson_key)
      DO UPDATE SET content = EXCLUDED.content, updated_at = NOW()
      RETURNING lesson_key, content, updated_at
    `);

    const row = extractRows(upsertResult)[0];
    return {
      lessonKey: typeof row?.lesson_key === "string" ? row.lesson_key : lessonKey,
      content: typeof row?.content === "string" ? row.content : payload.content,
      updatedAt: toIsoString(row?.updated_at),
    };
  }

  async getQuestions(userId: string, courseId: string): Promise<CourseCreatorQuestionItem[]> {
    const validUserId = assertValidUuid(userId, "userId");
    const validCourseId = assertValidUuid(courseId, "courseId");

    await this.ensureTables();

    const result = await this.dbAdmin.execute(sql`
      SELECT id, course_id, lesson_id, lesson_title, question, status, created_at
      FROM course_creator_questions
      WHERE user_id = ${validUserId}::uuid AND course_id = ${validCourseId}::uuid
      ORDER BY created_at DESC
    `);

    return extractRows(result).map((row) => ({
      id: typeof row.id === "string" ? row.id : String(row.id ?? ""),
      courseId: typeof row.course_id === "string" ? row.course_id : validCourseId,
      lessonId: typeof row.lesson_id === "string" ? row.lesson_id : null,
      lessonTitle: typeof row.lesson_title === "string" ? row.lesson_title : null,
      question: typeof row.question === "string" ? row.question : "",
      status: typeof row.status === "string" ? row.status : "submitted",
      createdAt: toIsoString(row.created_at),
    }));
  }

  async submitQuestion(
    userId: string,
    courseId: string,
    payload: unknown,
  ): Promise<CourseCreatorQuestionItem> {
    const validUserId = assertValidUuid(userId, "userId");
    const validCourseId = assertValidUuid(courseId, "courseId");

    if (!isPlainObject(payload)) {
      throw new BadRequestException("Nieprawidłowe dane pytania.");
    }

    if (typeof payload.question !== "string") {
      throw new BadRequestException("Treść pytania jest wymagana.");
    }

    const question = payload.question.trim();
    if (question.length < MIN_QUESTION_LENGTH || question.length > MAX_QUESTION_LENGTH) {
      throw new BadRequestException(
        `Pytanie musi mieć od ${MIN_QUESTION_LENGTH} do ${MAX_QUESTION_LENGTH} znaków.`,
      );
    }

    const lessonId = parseOptionalUuid(payload.lessonId, "lessonId");
    const rawLessonTitle = typeof payload.lessonTitle === "string" ? payload.lessonTitle.trim() : "";
    const lessonTitle = rawLessonTitle ? rawLessonTitle.slice(0, MAX_LESSON_TITLE_LENGTH) : null;

    await this.ensureTables();

    const insertResult = await this.dbAdmin.execute(sql`
      INSERT INTO course_creator_questions (user_id, course_id, lesson_id, lesson_title, question)
      VALUES (${validUserId}::uuid, ${validCourseId}::uuid, ${lessonId}::uuid, ${lessonTitle}, ${question})
      RETURNING id, course_id, lesson_id, lesson_title, question, status, created_at
    `);

    const row = extractRows(insertResult)[0];
    if (!row) {
      throw new BadRequestException("Nie udało się zapisać pytania.");
    }

    return {
      id: typeof row.id === "string" ? row.id : String(row.id ?? ""),
      courseId: typeof row.course_id === "string" ? row.course_id : validCourseId,
      lessonId: typeof row.lesson_id === "string" ? row.lesson_id : null,
      lessonTitle: typeof row.lesson_title === "string" ? row.lesson_title : null,
      question: typeof row.question === "string" ? row.question : question,
      status: typeof row.status === "string" ? row.status : "submitted",
      createdAt: toIsoString(row.created_at),
    };
  }

  private async queryAdminQuestions(
    tenantId: string | undefined,
    limit: number,
  ): Promise<AdminCourseCreatorQuestionItem[]> {
    await this.ensureTables();

    const validTenantId =
      typeof tenantId === "string" && UUID_REGEX.test(tenantId.trim())
        ? tenantId.trim().toLowerCase()
        : null;

    const result = validTenantId
      ? await this.dbAdmin.execute(sql`
          SELECT
            q.id,
            q.course_id,
            COALESCE(c.title->>c.base_language, c.title->>'pl', c.title->>'en', 'Kurs') AS course_title,
            q.lesson_title,
            q.question,
            q.status,
            q.created_at,
            u.first_name,
            u.last_name
          FROM course_creator_questions q
          LEFT JOIN courses c ON c.id = q.course_id
          LEFT JOIN users u ON u.id = q.user_id
          WHERE c.tenant_id = ${validTenantId}::uuid OR u.tenant_id = ${validTenantId}::uuid
          ORDER BY q.created_at DESC
          LIMIT ${limit}
        `)
      : await this.dbAdmin.execute(sql`
          SELECT
            q.id,
            q.course_id,
            COALESCE(c.title->>c.base_language, c.title->>'pl', c.title->>'en', 'Kurs') AS course_title,
            q.lesson_title,
            q.question,
            q.status,
            q.created_at,
            u.first_name,
            u.last_name
          FROM course_creator_questions q
          LEFT JOIN courses c ON c.id = q.course_id
          LEFT JOIN users u ON u.id = q.user_id
          ORDER BY q.created_at DESC
          LIMIT ${limit}
        `);

    return extractRows(result).map((row) => ({
      id: typeof row.id === "string" ? row.id : String(row.id ?? ""),
      courseId: typeof row.course_id === "string" ? row.course_id : "",
      courseTitle: typeof row.course_title === "string" ? row.course_title : "Kurs",
      lessonTitle: typeof row.lesson_title === "string" ? row.lesson_title : null,
      question: typeof row.question === "string" ? row.question : "",
      status: typeof row.status === "string" ? row.status : "submitted",
      createdAt: toIsoString(row.created_at),
      authorName: formatAuthorName(row.first_name, row.last_name),
    }));
  }

  async listAdminQuestions(tenantId?: string): Promise<AdminCourseCreatorQuestionItem[]> {
    return this.queryAdminQuestions(tenantId, MAX_ADMIN_LIST_ROWS);
  }

  async exportAdminQuestionsCsv(tenantId?: string): Promise<ExportedQuestionsFile> {
    const rows = await this.queryAdminQuestions(tenantId, MAX_EXPORT_ROWS);

    const headers = [
      "id",
      "created_at",
      "course_id",
      "course_title",
      "lesson_title",
      "author",
      "status",
      "question",
    ];
    const lines: string[] = [headers.map((header) => escapeCsvCell(header)).join(",")];

    for (const row of rows) {
      lines.push(
        [
          escapeCsvCell(row.id),
          escapeCsvCell(row.createdAt),
          escapeCsvCell(row.courseId),
          escapeCsvCell(row.courseTitle),
          escapeCsvCell(row.lessonTitle ?? ""),
          escapeCsvCell(row.authorName),
          escapeCsvCell(row.status),
          escapeCsvCell(row.question),
        ].join(","),
      );
    }

    return {
      contentType: "text/csv; charset=utf-8",
      filename: "liderzy-jutra-pytania-do-tworcow.csv",
      body: `\uFEFF${lines.join("\r\n")}`,
    };
  }
}
