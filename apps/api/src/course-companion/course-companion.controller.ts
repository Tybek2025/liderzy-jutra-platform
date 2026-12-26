import { Body, Controller, Get, Param, Post, Put, Res } from "@nestjs/common";
import { PERMISSIONS } from "@repo/shared";

import { RequirePermission } from "src/common/decorators/require-permission.decorator";
import { CurrentUser } from "src/common/decorators/user.decorator";

import { CourseCompanionService } from "./course-companion.service";

import type {
  AdminCourseCreatorQuestionItem,
  CourseCreatorQuestionItem,
  CourseNoteItem,
} from "./course-companion.service";
import type { Response } from "express";
import type { UUIDType } from "src/common";

@Controller("course-companion")
export class CourseCompanionController {
  constructor(private readonly courseCompanionService: CourseCompanionService) {}

  // Keep static admin routes BEFORE :courseId routes so "admin" is never parsed as :courseId.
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
