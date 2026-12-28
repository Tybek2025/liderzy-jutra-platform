import { Body, Controller, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { PERMISSIONS } from "@repo/shared";

import { RequirePermission } from "src/common/decorators/require-permission.decorator";
import { CurrentUser } from "src/common/decorators/user.decorator";
import { CurrentUserType } from "src/common/types/current-user.type";

import { ProjectsService } from "./projects.service";

@Controller("projects")
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  async listProjects(
    @CurrentUser() currentUser: CurrentUserType,
    @Query("role") role?: string,
    @Query("type") type?: string,
    @Query("mode") mode?: string,
    @Query("city") city?: string,
  ) {
    const data = await this.projectsService.listProjects(currentUser, {
      role,
      type,
      mode,
      city,
    });
    return { data };
  }

  // Static routes must stay above `:projectId` routes.
  @Get("mine")
  async getMine(@CurrentUser() currentUser: CurrentUserType) {
    const data = await this.projectsService.getMine(currentUser);
    return { data };
  }

  @Get("admin/moderation")
  @RequirePermission(PERMISSIONS.USER_MANAGE)
  async getAdminModerationQueue(@CurrentUser() currentUser: CurrentUserType) {
    const data = await this.projectsService.getAdminModerationQueue(currentUser);
    return { data };
  }

  @Post("admin/:projectId/resolve")
  @RequirePermission(PERMISSIONS.USER_MANAGE)
  async resolveReportedProject(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("projectId") projectId: string,
    @Body() body: unknown,
  ) {
    const data = await this.projectsService.resolveReportedProject(currentUser, projectId, body);
    return { data };
  }

  @Post()
  async createProject(@CurrentUser() currentUser: CurrentUserType, @Body() body: unknown) {
    const data = await this.projectsService.createProject(currentUser, body);
    return { data };
  }

  @Post(":projectId/apply")
  async applyToProject(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("projectId") projectId: string,
    @Body() body: unknown,
  ) {
    const data = await this.projectsService.applyToProject(currentUser, projectId, body);
    return { data };
  }

  @Post(":projectId/applications/:applicationId/decide")
  async decideApplication(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("projectId") projectId: string,
    @Param("applicationId") applicationId: string,
    @Body() body: unknown,
  ) {
    const data = await this.projectsService.decideApplication(
      currentUser,
      projectId,
      applicationId,
      body,
    );
    return { data };
  }

  @Post(":projectId/leave")
  async leaveProject(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("projectId") projectId: string,
  ) {
    const data = await this.projectsService.leaveProject(currentUser, projectId);
    return { data };
  }

  @Patch(":projectId/milestones/:milestoneId")
  async toggleMilestone(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("projectId") projectId: string,
    @Param("milestoneId") milestoneId: string,
    @Body() body: unknown,
  ) {
    const data = await this.projectsService.toggleMilestone(
      currentUser,
      projectId,
      milestoneId,
      body,
    );
    return { data };
  }

  @Patch(":projectId/status")
  async updateStatus(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("projectId") projectId: string,
    @Body() body: unknown,
  ) {
    const data = await this.projectsService.updateStatus(currentUser, projectId, body);
    return { data };
  }

  @Get(":projectId/messages")
  async listMessages(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("projectId") projectId: string,
  ) {
    const data = await this.projectsService.listMessages(currentUser, projectId);
    return { data };
  }

  @Post(":projectId/messages")
  async postMessage(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("projectId") projectId: string,
    @Body() body: unknown,
  ) {
    const data = await this.projectsService.postMessage(currentUser, projectId, body);
    return { data };
  }

  @Post(":projectId/report")
  async reportProject(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("projectId") projectId: string,
    @Body() body: unknown,
  ) {
    const data = await this.projectsService.reportProject(currentUser, projectId, body);
    return { data };
  }
}
