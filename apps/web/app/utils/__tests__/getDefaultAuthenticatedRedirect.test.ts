import { PERMISSIONS, SYSTEM_ROLE_SLUGS } from "@repo/shared";

import { getDefaultAuthenticatedRedirect } from "../getDefaultAuthenticatedRedirect";

import type { CurrentUserResponse, GetPublicGlobalSettingsResponse } from "~/api/generated-api";

const currentUserWithPermissions = (
  permissions: CurrentUserResponse["data"]["permissions"],
  roleSlugs: string[] = [],
): CurrentUserResponse["data"] =>
  ({
    id: "user-id",
    permissions,
    roleSlugs,
  }) as CurrentUserResponse["data"];

const globalSettings = (
  overrides: Partial<GetPublicGlobalSettingsResponse["data"]> = {},
): GetPublicGlobalSettingsResponse["data"] =>
  ({
    learningPathsEnabled: true,
    ...overrides,
  }) as GetPublicGlobalSettingsResponse["data"];

describe("getDefaultAuthenticatedRedirect", () => {
  it("redirects students directly to courses instead of dashboard", () => {
    const user = currentUserWithPermissions(
      [PERMISSIONS.DASHBOARD_READ, PERMISSIONS.COURSE_READ],
      [SYSTEM_ROLE_SLUGS.STUDENT],
    );

    expect(getDefaultAuthenticatedRedirect(user, globalSettings())).toBe("/courses");
  });

  it("keeps dashboard as the default landing page for admins", () => {
    const user = currentUserWithPermissions(
      [PERMISSIONS.USER_MANAGE, PERMISSIONS.DASHBOARD_READ, PERMISSIONS.COURSE_READ],
      [SYSTEM_ROLE_SLUGS.ADMIN],
    );

    expect(getDefaultAuthenticatedRedirect(user, globalSettings())).toBe("/dashboard");
  });

  it("redirects Group Managers to the regular courses route", () => {
    const user = currentUserWithPermissions([PERMISSIONS.MANAGED_GROUP_RESULTS_READ]);

    expect(getDefaultAuthenticatedRedirect(user, globalSettings())).toBe("/courses");
  });

  it("skips learning paths when the feature is disabled", () => {
    const user = currentUserWithPermissions([PERMISSIONS.LEARNING_PATH_READ]);

    expect(
      getDefaultAuthenticatedRedirect(user, globalSettings({ learningPathsEnabled: false }), {
        exclude: ["/courses"],
      }),
    ).toBe("/settings");
  });

  it("uses learning paths when the feature is enabled and no earlier route is available", () => {
    const user = currentUserWithPermissions([PERMISSIONS.LEARNING_PATH_READ]);

    expect(
      getDefaultAuthenticatedRedirect(user, globalSettings({ learningPathsEnabled: true }), {
        exclude: ["/courses"],
      }),
    ).toBe("/development-paths");
  });

  it("sends reviewers without other destinations to the grading queue", () => {
    const user = currentUserWithPermissions([PERMISSIONS.QUIZ_GRADING_READ]);

    expect(getDefaultAuthenticatedRedirect(user, globalSettings())).toBe("/quiz-grading");
  });

  it("keeps earlier destinations ahead of the grading queue", () => {
    const user = currentUserWithPermissions([
      PERMISSIONS.DASHBOARD_READ,
      PERMISSIONS.QUIZ_GRADING_READ,
    ]);

    expect(getDefaultAuthenticatedRedirect(user, globalSettings())).toBe("/dashboard");
  });
});
