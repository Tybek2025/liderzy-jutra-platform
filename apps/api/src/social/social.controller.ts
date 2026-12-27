import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express/multer/interceptors/file.interceptor";
import { PERMISSIONS } from "@repo/shared";
import { memoryStorage } from "multer";

import { RequirePermission } from "src/common/decorators/require-permission.decorator";
import { CurrentUser } from "src/common/decorators/user.decorator";
import { CurrentUserType } from "src/common/types/current-user.type";

import { MAX_POST_IMAGE_BYTES } from "./image-safety.util";
import { SocialService } from "./social.service";

@Controller("social")
export class SocialController {
  constructor(private readonly socialService: SocialService) {}

  @Get("me/summary")
  async getMySummary(@CurrentUser() currentUser: CurrentUserType) {
    const data = await this.socialService.getMySummary(currentUser);
    return { data };
  }

  @Put("me/profile")
  async updateMyProfile(@CurrentUser() currentUser: CurrentUserType, @Body() body: unknown) {
    const data = await this.socialService.updateMyProfile(currentUser, body);
    return { data };
  }

  @Get("profiles/:userId")
  async getUserProfile(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("userId") userId: string,
  ) {
    const data = await this.socialService.getUserProfile(currentUser, userId);
    return { data };
  }

  @Get("posts")
  async listPosts(
    @CurrentUser() currentUser: CurrentUserType,
    @Query("mode") mode?: string,
    @Query("category") category?: string,
    @Query("authorId") authorId?: string,
    @Query("limit") limit?: string,
  ) {
    const parsedLimit = limit ? Number.parseInt(limit, 10) : undefined;
    const data = await this.socialService.listPosts(currentUser, {
      mode,
      category,
      authorId,
      limit: Number.isFinite(parsedLimit) ? parsedLimit : undefined,
    });
    return { data };
  }

  @Post("posts")
  @UseInterceptors(
    FileInterceptor("image", {
      storage: memoryStorage(),
      limits: { fileSize: MAX_POST_IMAGE_BYTES },
    }),
  )
  async createPost(
    @CurrentUser() currentUser: CurrentUserType,
    @Body() body: unknown,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    const data = await this.socialService.createPost(currentUser, body, image);
    return { data };
  }

  @Post("posts/:postId/like")
  async toggleLike(@CurrentUser() currentUser: CurrentUserType, @Param("postId") postId: string) {
    const data = await this.socialService.toggleLike(currentUser, postId);
    return { data };
  }

  @Get("posts/:postId/comments")
  async listComments(@CurrentUser() currentUser: CurrentUserType, @Param("postId") postId: string) {
    const data = await this.socialService.listComments(currentUser, postId);
    return { data };
  }

  @Post("posts/:postId/comments")
  async createComment(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("postId") postId: string,
    @Body() body: unknown,
  ) {
    const data = await this.socialService.createComment(currentUser, postId, body);
    return { data };
  }

  @Post("posts/:postId/report")
  async reportPost(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("postId") postId: string,
    @Body() body: unknown,
  ) {
    const data = await this.socialService.reportPost(currentUser, postId, body);
    return { data };
  }

  @Delete("posts/:postId")
  async deletePost(@CurrentUser() currentUser: CurrentUserType, @Param("postId") postId: string) {
    const data = await this.socialService.deletePost(currentUser, postId);
    return { data };
  }

  @Get("course-submissions/eligibility")
  async getCourseSubmissionEligibility(@CurrentUser() currentUser: CurrentUserType) {
    const data = await this.socialService.getCourseSubmissionEligibility(currentUser);
    return { data };
  }

  @Get("course-submissions/mine")
  async getMyCourseSubmissions(@CurrentUser() currentUser: CurrentUserType) {
    const data = await this.socialService.getMyCourseSubmissions(currentUser);
    return { data };
  }

  @Post("course-submissions")
  async createCourseSubmission(
    @CurrentUser() currentUser: CurrentUserType,
    @Body() body: unknown,
  ) {
    const data = await this.socialService.createCourseSubmission(currentUser, body);
    return { data };
  }

  @Get("admin/moderation")
  @RequirePermission(PERMISSIONS.USER_MANAGE)
  async getAdminModerationQueue(@CurrentUser() currentUser: CurrentUserType) {
    const data = await this.socialService.getAdminModerationQueue(currentUser);
    return { data };
  }

  @Post("admin/posts/:postId/resolve")
  @RequirePermission(PERMISSIONS.USER_MANAGE)
  async resolveReportedPost(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("postId") postId: string,
    @Body() body: unknown,
  ) {
    const data = await this.socialService.resolveReportedPost(currentUser, postId, body);
    return { data };
  }

  @Post("admin/course-submissions/:id/review")
  @RequirePermission(PERMISSIONS.USER_MANAGE)
  async reviewCourseSubmission(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    const data = await this.socialService.reviewCourseSubmission(currentUser, id, body);
    return { data };
  }
}
