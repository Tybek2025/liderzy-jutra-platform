import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, Res } from "@nestjs/common";
import { PERMISSIONS } from "@repo/shared";

import { RequirePermission } from "src/common/decorators/require-permission.decorator";
import { CurrentUser } from "src/common/decorators/user.decorator";

import { CourseCompanionService } from "./course-companion.service";

import type {
  AdminCourseCreatorQuestionItem,
  CourseCreatorQuestionItem,
  CourseNoteItem,
  GlobalStudentNoteItem,
  GlobalStudentQuestionItem,
  StudentFlashcardItem,
} from "./course-companion.service";
import type { Response } from "express";
import type { UUIDType } from "src/common";

@Controller("course-companion")
export class CourseCompanionController {
  constructor(private readonly courseCompanionService: CourseCompanionService) {}

  // Keep static admin and my/* routes BEFORE :courseId routes so they are never parsed as :courseId.
  @Get("my/notes")
  async getAllMyNotes(
    @CurrentUser("userId") userId: UUIDType,
  ): Promise<{ data: { notes: GlobalStudentNoteItem[] } }> {
    const notes = await this.courseCompanionService.getAllUserNotes(userId);
    return { data: { notes } };
  }

  @Get("my/questions")
  async getAllMyQuestions(
    @CurrentUser("userId") userId: UUIDType,
  ): Promise<{ data: { questions: GlobalStudentQuestionItem[] } }> {
    const questions = await this.courseCompanionService.getAllUserQuestions(userId);
    return { data: { questions } };
  }

  @Get("my/flashcards")
  async getMyFlashcards(
    @CurrentUser("userId") userId: UUIDType,
    @Query("courseId") courseId?: string,
  ): Promise<{ data: { flashcards: StudentFlashcardItem[] } }> {
    const flashcards = await this.courseCompanionService.getUserFlashcards(userId, courseId);
    return { data: { flashcards } };
  }

  @Post("my/flashcards")
  async createMyFlashcard(
    @CurrentUser("userId") userId: UUIDType,
    @Body() body: unknown,
  ): Promise<{ data: { flashcard: StudentFlashcardItem } }> {
    const flashcard = await this.courseCompanionService.createUserFlashcard(userId, body);
    return { data: { flashcard } };
  }

  @Patch("my/flashcards/:id")
  async updateMyFlashcard(
    @CurrentUser("userId") userId: UUIDType,
    @Param("id") id: string,
    @Body() body: unknown,
  ): Promise<{ data: { flashcard: StudentFlashcardItem } }> {
    const flashcard = await this.courseCompanionService.updateUserFlashcard(userId, id, body);
    return { data: { flashcard } };
  }

  @Delete("my/flashcards/:id")
  async deleteMyFlashcard(
    @CurrentUser("userId") userId: UUIDType,
    @Param("id") id: string,
  ): Promise<{ data: { deleted: true } }> {
    const result = await this.courseCompanionService.deleteUserFlashcard(userId, id);
    return { data: result };
  }

  @Get("admin/questions")
  @RequirePermission(PERMISSIONS.USER_MANAGE)
  async listAdminQuestions(
    @CurrentUser("tenantId") tenantId?: string,
  ): Promise<{ data: { questions: AdminCourseCreatorQuestionItem[] } }> {
    const questions = await this.courseCompanionService.listAdminQuestions(tenantId);
    return { data: { questions } };
  }

  @Get("admin/questions/export")
  @RequirePermission(PERMISSIONS.USER_MANAGE)
  async exportAdminQuestions(
    @CurrentUser("tenantId") tenantId: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    const file = await this.courseCompanionService.exportAdminQuestionsCsv(tenantId);

    res.setHeader("Content-Type", file.contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${file.filename}"`);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.status(200).send(file.body);
  }

  @Get(":courseId/notes")
  async getNotes(
    @CurrentUser("userId") userId: UUIDType,
    @Param("courseId") courseId: string,
  ): Promise<{ data: { notes: CourseNoteItem[] } }> {
    const notes = await this.courseCompanionService.getNotes(userId, courseId);
    return { data: { notes } };
  }

  @Put(":courseId/notes")
  async upsertNote(
    @CurrentUser("userId") userId: UUIDType,
    @Param("courseId") courseId: string,
    @Body() body: unknown,
  ): Promise<{ data: { note: CourseNoteItem } }> {
    const note = await this.courseCompanionService.upsertNote(userId, courseId, body);
    return { data: { note } };
  }

  @Get(":courseId/questions")
  async getQuestions(
    @CurrentUser("userId") userId: UUIDType,
    @Param("courseId") courseId: string,
  ): Promise<{ data: { questions: CourseCreatorQuestionItem[] } }> {
    const questions = await this.courseCompanionService.getQuestions(userId, courseId);
    return { data: { questions } };
  }

  @Post(":courseId/questions")
  async submitQuestion(
    @CurrentUser("userId") userId: UUIDType,
    @Param("courseId") courseId: string,
    @Body() body: unknown,
  ): Promise<{ data: { question: CourseCreatorQuestionItem } }> {
    const question = await this.courseCompanionService.submitQuestion(userId, courseId, body);
    return { data: { question } };
  }
}
