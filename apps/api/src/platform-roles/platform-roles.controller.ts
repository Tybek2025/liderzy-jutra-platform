import { Body, Controller, Delete, Get, Param, Post, Put } from "@nestjs/common";

import { Public } from "src/common/decorators/public.decorator";
import { CurrentUser } from "src/common/decorators/user.decorator";
import { CurrentUserType } from "src/common/types/current-user.type";

import { PlatformRolesService } from "./platform-roles.service";

@Controller("platform-roles")
export class PlatformRolesController {
  constructor(private readonly platformRolesService: PlatformRolesService) {}

  @Public()
  @Get("public-personas")
  async getPublicPersonas() {
    const data = await this.platformRolesService.getPublicPersonas();
    return { data };
  }

  @Get("me")
  async getMe(@CurrentUser() currentUser: CurrentUserType) {
    const data = await this.platformRolesService.getMe(currentUser);
    return { data };
  }

  @Put("me/persona")
  async updateMyPersona(@CurrentUser() currentUser: CurrentUserType, @Body() body: unknown) {
    const data = await this.platformRolesService.updateMyPersona(currentUser, body);
    return { data };
  }

  @Get("course-tags")
  async getCourseTags(@CurrentUser() currentUser: CurrentUserType) {
    const data = await this.platformRolesService.getCourseTags(currentUser);
    return { data };
  }

  @Post("volunteer-applications")
  async createVolunteerApplication(
    @CurrentUser() currentUser: CurrentUserType,
    @Body() body: unknown,
  ) {
    const data = await this.platformRolesService.createVolunteerApplication(currentUser, body);
    return { data };
  }

  @Get("volunteer-applications/mine")
  async getMyVolunteerApplication(@CurrentUser() currentUser: CurrentUserType) {
    const data = await this.platformRolesService.getMyVolunteerApplication(currentUser);
    return { data };
  }

  @Get("super-admin/overview")
  async getSuperAdminOverview(@CurrentUser() currentUser: CurrentUserType) {
    const data = await this.platformRolesService.getSuperAdminOverview(currentUser);
    return { data };
  }

  @Post("super-admin/roles")
  async createCustomRole(@CurrentUser() currentUser: CurrentUserType, @Body() body: unknown) {
    const data = await this.platformRolesService.createCustomRole(currentUser, body);
    return { data };
  }

  @Delete("super-admin/roles/:slug")
  async deleteCustomRole(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("slug") slug: string,
  ) {
    const data = await this.platformRolesService.deleteCustomRole(currentUser, slug);
    return { data };
  }

  @Post("super-admin/groups")
  async createGroup(@CurrentUser() currentUser: CurrentUserType, @Body() body: unknown) {
    const data = await this.platformRolesService.createGroup(currentUser, body);
    return { data };
  }

  @Put("super-admin/groups/:groupId/roles")
  async updateGroupRoles(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("groupId") groupId: string,
    @Body() body: unknown,
  ) {
    const data = await this.platformRolesService.updateGroupRoles(currentUser, groupId, body);
    return { data };
  }

  @Put("super-admin/users/:userId/roles")
  async updateUserRoles(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("userId") userId: string,
    @Body() body: unknown,
  ) {
    const data = await this.platformRolesService.updateUserRoles(currentUser, userId, body);
    return { data };
  }

  @Put("super-admin/courses/:courseId/target-roles")
  async updateCourseTargetRoles(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("courseId") courseId: string,
    @Body() body: unknown,
  ) {
    const data = await this.platformRolesService.updateCourseTargetRoles(
      currentUser,
      courseId,
      body,
    );
    return { data };
  }

  @Post("super-admin/volunteer-applications/:id/review")
  async reviewVolunteerApplication(
    @CurrentUser() currentUser: CurrentUserType,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    const data = await this.platformRolesService.reviewVolunteerApplication(currentUser, id, body);
    return { data };
  }
}
