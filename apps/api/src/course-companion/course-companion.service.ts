import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { sql } from "drizzle-orm";

import { DB_ADMIN } from "src/storage/db/db.providers";

import type { OnModuleInit } from "@nestjs/common";
import type { DatabasePg } from "src/common";

export interface CourseNoteItem {
  lessonKey: string;
  content: string;
  updatedAt: string;
}

export interface GlobalStudentNoteItem {
  courseId: string;
  courseTitle: string;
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

export interface GlobalStudentQuestionItem {
  id: string;
  courseId: string;
  courseTitle: string;
  lessonId: string | null;
  lessonTitle: string | null;
  question: string;
  status: string;
  createdAt: string;
}

export interface StudentFlashcardItem {
  id: string;
  courseId: string | null;
  courseTitle: string | null;
  lessonId: string | null;
  lessonTitle: string | null;
  term: string;
  definition: string;
  sourceQuote: string | null;
  masteryLevel: number;
  createdAt: string;
  updatedAt: string;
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
const MAX_COURSE_TITLE_LENGTH = 200;
const MAX_FLASHCARD_TERM_LENGTH = 240;
const MAX_FLASHCARD_DEFINITION_LENGTH = 1500;
const MAX_FLASHCARD_SOURCE_QUOTE_LENGTH = 600;
const MAX_USER_QUESTIONS_ROWS = 200;
const MAX_USER_FLASHCARDS_ROWS = 500;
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

function parseOptionalText(value: unknown, fieldName: string, maxLength: number): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value !== "string") {
    throw new BadRequestException(`Pole ${fieldName} musi być tekstem.`);
  }

  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLength) : null;
}

function mapFlashcardRow(row: Record<string, unknown>): StudentFlashcardItem {
  const parsedMastery = Number(row.mastery_level);
  const masteryLevel =
    Number.isInteger(parsedMastery) && parsedMastery >= 0 && parsedMastery <= 2
      ? parsedMastery
      : 0;

  return {
    id: typeof row.id === "string" ? row.id : String(row.id ?? ""),
    courseId: typeof row.course_id === "string" ? row.course_id : null,
    courseTitle: typeof row.course_title === "string" ? row.course_title : null,
    lessonId: typeof row.lesson_id === "string" ? row.lesson_id : null,
    lessonTitle: typeof row.lesson_title === "string" ? row.lesson_title : null,
    term: typeof row.term === "string" ? row.term : "",
    definition: typeof row.definition === "string" ? row.definition : "",
    sourceQuote: typeof row.source_quote === "string" ? row.source_quote : null,
    masteryLevel,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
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
      await this.dbAdmin.execute(sql`
        CREATE TABLE IF NOT EXISTS student_course_flashcards (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL,
          course_id UUID,
          course_title TEXT,
          lesson_id UUID,
          lesson_title TEXT,
          term TEXT NOT NULL,
          definition TEXT NOT NULL,
          source_quote TEXT,
          mastery_level INT NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await this.dbAdmin.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_student_course_flashcards_user
        ON student_course_flashcards (user_id, created_at DESC)
      `);
      await this.dbAdmin.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_student_course_flashcards_user_course
        ON student_course_flashcards (user_id, course_id)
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

  async getAllUserNotes(userId: string): Promise<GlobalStudentNoteItem[]> {
    const validUserId = assertValidUuid(userId, "userId");

    await this.ensureTables();

    const result = await this.dbAdmin.execute(sql`
      SELECT
        n.course_id,
        COALESCE(c.title->>c.base_language, c.title->>'pl', c.title->>'en', 'Kurs') AS course_title,
        n.lesson_key,
        n.content,
        n.updated_at
      FROM student_course_notes n
      LEFT JOIN courses c ON c.id = n.course_id
      WHERE n.user_id = ${validUserId}::uuid
      ORDER BY n.updated_at DESC
    `);

    return extractRows(result).map((row) => ({
      courseId: typeof row.course_id === "string" ? row.course_id : "",
      courseTitle: typeof row.course_title === "string" ? row.course_title : "Kurs",
      lessonKey: typeof row.lesson_key === "string" ? row.lesson_key : "course",
      content: typeof row.content === "string" ? row.content : "",
      updatedAt: toIsoString(row.updated_at),
    }));
  }

  async getAllUserQuestions(userId: string): Promise<GlobalStudentQuestionItem[]> {
    const validUserId = assertValidUuid(userId, "userId");

    await this.ensureTables();

    const result = await this.dbAdmin.execute(sql`
      SELECT
        q.id,
        q.course_id,
        COALESCE(c.title->>c.base_language, c.title->>'pl', c.title->>'en', 'Kurs') AS course_title,
        q.lesson_id,
        q.lesson_title,
        q.question,
        q.status,
        q.created_at
      FROM course_creator_questions q
      LEFT JOIN courses c ON c.id = q.course_id
      WHERE q.user_id = ${validUserId}::uuid
      ORDER BY q.created_at DESC
      LIMIT ${MAX_USER_QUESTIONS_ROWS}
    `);

    return extractRows(result).map((row) => ({
      id: typeof row.id === "string" ? row.id : String(row.id ?? ""),
      courseId: typeof row.course_id === "string" ? row.course_id : "",
      courseTitle: typeof row.course_title === "string" ? row.course_title : "Kurs",
      lessonId: typeof row.lesson_id === "string" ? row.lesson_id : null,
      lessonTitle: typeof row.lesson_title === "string" ? row.lesson_title : null,
      question: typeof row.question === "string" ? row.question : "",
      status: typeof row.status === "string" ? row.status : "submitted",
      createdAt: toIsoString(row.created_at),
    }));
  }

  async getUserFlashcards(userId: string, courseId?: string): Promise<StudentFlashcardItem[]> {
    const validUserId = assertValidUuid(userId, "userId");
    const trimmedCourseId = typeof courseId === "string" ? courseId.trim() : "";
    const validCourseId = trimmedCourseId ? assertValidUuid(trimmedCourseId, "courseId") : null;

    await this.ensureTables();

    const result = validCourseId
      ? await this.dbAdmin.execute(sql`
          SELECT
            f.id,
            f.course_id,
            COALESCE(NULLIF(BTRIM(f.course_title), ''), c.title->>c.base_language, c.title->>'pl', c.title->>'en') AS course_title,
            f.lesson_id,
            f.lesson_title,
            f.term,
            f.definition,
            f.source_quote,
            f.mastery_level,
            f.created_at,
            f.updated_at
          FROM student_course_flashcards f
          LEFT JOIN courses c ON c.id = f.course_id
          WHERE f.user_id = ${validUserId}::uuid
            AND f.course_id = ${validCourseId}::uuid
          ORDER BY f.created_at DESC
          LIMIT ${MAX_USER_FLASHCARDS_ROWS}
        `)
      : await this.dbAdmin.execute(sql`
          SELECT
            f.id,
            f.course_id,
            COALESCE(NULLIF(BTRIM(f.course_title), ''), c.title->>c.base_language, c.title->>'pl', c.title->>'en') AS course_title,
            f.lesson_id,
            f.lesson_title,
            f.term,
            f.definition,
            f.source_quote,
            f.mastery_level,
            f.created_at,
            f.updated_at
          FROM student_course_flashcards f
          LEFT JOIN courses c ON c.id = f.course_id
          WHERE f.user_id = ${validUserId}::uuid
          ORDER BY f.created_at DESC
          LIMIT ${MAX_USER_FLASHCARDS_ROWS}
        `);

    return extractRows(result).map((row) => mapFlashcardRow(row));
  }

  async createUserFlashcard(userId: string, payload: unknown): Promise<StudentFlashcardItem> {
    const validUserId = assertValidUuid(userId, "userId");

    if (!isPlainObject(payload)) {
      throw new BadRequestException("Nieprawidłowe dane fiszki.");
    }

    if (typeof payload.term !== "string") {
      throw new BadRequestException("Pojęcie na fiszce jest wymagane.");
    }

    const term = payload.term.trim();
    if (term.length < 1 || term.length > MAX_FLASHCARD_TERM_LENGTH) {
      throw new BadRequestException(
        `Pojęcie musi mieć od 1 do ${MAX_FLASHCARD_TERM_LENGTH} znaków.`,
      );
    }

    if (typeof payload.definition !== "string") {
      throw new BadRequestException("Definicja na fiszce jest wymagana.");
    }

    const definition = payload.definition.trim();
    if (definition.length < 1 || definition.length > MAX_FLASHCARD_DEFINITION_LENGTH) {
      throw new BadRequestException(
        `Definicja musi mieć od 1 do ${MAX_FLASHCARD_DEFINITION_LENGTH} znaków.`,
      );
    }

    const sourceQuote = parseOptionalText(
      payload.sourceQuote,
      "sourceQuote",
      MAX_FLASHCARD_SOURCE_QUOTE_LENGTH,
    );
    const courseId = parseOptionalUuid(payload.courseId, "courseId");
    const courseTitle = parseOptionalText(
      payload.courseTitle,
      "courseTitle",
      MAX_COURSE_TITLE_LENGTH,
    );
    const lessonId = parseOptionalUuid(payload.lessonId, "lessonId");
    const lessonTitle = parseOptionalText(
      payload.lessonTitle,
      "lessonTitle",
      MAX_LESSON_TITLE_LENGTH,
    );

    await this.ensureTables();

    const insertResult = await this.dbAdmin.execute(sql`
      WITH inserted AS (
        INSERT INTO student_course_flashcards (
          user_id,
          course_id,
          course_title,
          lesson_id,
          lesson_title,
          term,
          definition,
          source_quote
        )
        VALUES (
          ${validUserId}::uuid,
          ${courseId}::uuid,
          ${courseTitle},
          ${lessonId}::uuid,
          ${lessonTitle},
          ${term},
          ${definition},
          ${sourceQuote}
        )
        RETURNING
          id,
          course_id,
          course_title,
          lesson_id,
          lesson_title,
          term,
          definition,
          source_quote,
          mastery_level,
          created_at,
          updated_at
      )
      SELECT
        f.id,
        f.course_id,
        COALESCE(NULLIF(BTRIM(f.course_title), ''), c.title->>c.base_language, c.title->>'pl', c.title->>'en') AS course_title,
        f.lesson_id,
        f.lesson_title,
        f.term,
        f.definition,
        f.source_quote,
        f.mastery_level,
        f.created_at,
        f.updated_at
      FROM inserted f
      LEFT JOIN courses c ON c.id = f.course_id
    `);

    const row = extractRows(insertResult)[0];
    if (!row) {
      throw new BadRequestException("Nie udało się zapisać fiszki.");
    }

    return mapFlashcardRow(row);
  }

  async updateUserFlashcard(
    userId: string,
    flashcardId: string,
    payload: unknown,
  ): Promise<StudentFlashcardItem> {
    const validUserId = assertValidUuid(userId, "userId");
    const validFlashcardId = assertValidUuid(flashcardId, "flashcardId");

    if (!isPlainObject(payload)) {
      throw new BadRequestException("Nieprawidłowe dane aktualizacji fiszki.");
    }

    let nextTerm: string | null = null;
    if (payload.term !== undefined) {
      if (typeof payload.term !== "string") {
        throw new BadRequestException("Pojęcie na fiszce musi być tekstem.");
      }

      const trimmedTerm = payload.term.trim();
      if (trimmedTerm.length < 1 || trimmedTerm.length > MAX_FLASHCARD_TERM_LENGTH) {
        throw new BadRequestException(
          `Pojęcie musi mieć od 1 do ${MAX_FLASHCARD_TERM_LENGTH} znaków.`,
        );
      }

      nextTerm = trimmedTerm;
    }

    let nextDefinition: string | null = null;
    if (payload.definition !== undefined) {
      if (typeof payload.definition !== "string") {
        throw new BadRequestException("Definicja na fiszce musi być tekstem.");
      }

      const trimmedDefinition = payload.definition.trim();
      if (
        trimmedDefinition.length < 1 ||
        trimmedDefinition.length > MAX_FLASHCARD_DEFINITION_LENGTH
      ) {
        throw new BadRequestException(
          `Definicja musi mieć od 1 do ${MAX_FLASHCARD_DEFINITION_LENGTH} znaków.`,
        );
      }

      nextDefinition = trimmedDefinition;
    }

    let nextMasteryLevel: number | null = null;
    if (payload.masteryLevel !== undefined) {
      if (
        typeof payload.masteryLevel !== "number" ||
        !Number.isInteger(payload.masteryLevel) ||
        payload.masteryLevel < 0 ||
        payload.masteryLevel > 2
      ) {
        throw new BadRequestException("Poziom opanowania musi być liczbą całkowitą 0, 1 lub 2.");
      }

      nextMasteryLevel = payload.masteryLevel;
    }

    if (nextTerm === null && nextDefinition === null && nextMasteryLevel === null) {
      throw new BadRequestException("Brak pól do aktualizacji fiszki.");
    }

    await this.ensureTables();

    const updateResult = await this.dbAdmin.execute(sql`
      WITH updated AS (
        UPDATE student_course_flashcards
        SET
          term = COALESCE(${nextTerm}::text, term),
          definition = COALESCE(${nextDefinition}::text, definition),
          mastery_level = COALESCE(${nextMasteryLevel}::int, mastery_level),
          updated_at = NOW()
        WHERE id = ${validFlashcardId}::uuid
          AND user_id = ${validUserId}::uuid
        RETURNING
          id,
          course_id,
          course_title,
          lesson_id,
          lesson_title,
          term,
          definition,
          source_quote,
          mastery_level,
          created_at,
          updated_at
      )
      SELECT
        f.id,
        f.course_id,
        COALESCE(NULLIF(BTRIM(f.course_title), ''), c.title->>c.base_language, c.title->>'pl', c.title->>'en') AS course_title,
        f.lesson_id,
        f.lesson_title,
        f.term,
        f.definition,
        f.source_quote,
        f.mastery_level,
        f.created_at,
        f.updated_at
      FROM updated f
      LEFT JOIN courses c ON c.id = f.course_id
    `);

    const row = extractRows(updateResult)[0];
    if (!row) {
      throw new NotFoundException("Nie znaleziono fiszki.");
    }

    return mapFlashcardRow(row);
  }

  async deleteUserFlashcard(userId: string, flashcardId: string): Promise<{ deleted: true }> {
    const validUserId = assertValidUuid(userId, "userId");
    const validFlashcardId = assertValidUuid(flashcardId, "flashcardId");

    await this.ensureTables();

    await this.dbAdmin.execute(sql`
      DELETE FROM student_course_flashcards
      WHERE id = ${validFlashcardId}::uuid
        AND user_id = ${validUserId}::uuid
    `);

    return { deleted: true };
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
