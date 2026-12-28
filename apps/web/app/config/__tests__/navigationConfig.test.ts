import { matchesRequirement, PERMISSIONS, SYSTEM_ROLE_SLUGS } from "@repo/shared";

import { findMatchingRoute, getNavigationConfig, mapNavigationItems } from "../navigationConfig";

import type { NavigationGroups, NavigationItem } from "../navigationConfig";
import type { TFunction } from "i18next";

describe("findMatchingRoute", () => {
  it("should find exact matches", () => {
    const requirement = findMatchingRoute("admin/courses");
    expect(requirement).toEqual({
      anyOf: [PERMISSIONS.COURSE_UPDATE, PERMISSIONS.COURSE_UPDATE_OWN],
    });
  });

  it("should handle wildcard patterns", () => {
    const requirement = findMatchingRoute("admin/users/123");
    expect(requirement).toEqual({
      allOf: [PERMISSIONS.USER_MANAGE],
    });
  });

  it("should handle parameter routes for profile", () => {
    expect(findMatchingRoute("profile/user-123")).toEqual({});
  });

  it("should return undefined for non-existing routes", () => {
    const requirement = findMatchingRoute("non/existing/route");
    expect(requirement).toBeUndefined();
  });

  it("should find learning path routes", () => {
    expect(findMatchingRoute("development-paths")).toEqual({
      anyOf: [PERMISSIONS.LEARNING_PATH_READ, PERMISSIONS.MANAGED_GROUP_RESULTS_READ],
    });
  });

  it("should find calendar routes", () => {
    expect(findMatchingRoute("calendar")).toEqual({
      anyOf: [PERMISSIONS.CALENDAR_READ],
    });
  });

  it("should find admin learning path routes", () => {
    expect(findMatchingRoute("admin/development-paths/new")).toEqual({
      allOf: [PERMISSIONS.LEARNING_PATH_CREATE],
    });
  });
});

describe("mapNavigationItems", () => {
  it("should correctly map navigation items with access requirements", () => {
    const items: NavigationItem[] = [
      {
        label: "courses",
        path: "admin/courses",
        iconName: "Course",
      },
    ];

    const groups: NavigationGroups[] = [{ title: "test", items }];
    const mapped = mapNavigationItems(groups)[0].items;

    expect(mapped[0]).toEqual({
      label: "courses",
      path: "admin/courses",
      iconName: "Course",
      link: "/admin/courses",
      accessRequirement: {
        anyOf: [PERMISSIONS.COURSE_UPDATE, PERMISSIONS.COURSE_UPDATE_OWN],
      },
    });
  });

  it("should handle items with wildcard routes", () => {
    const items: NavigationItem[] = [
      {
        label: "users",
        path: "admin/users",
        iconName: "User",
      },
    ];

    const groups: NavigationGroups[] = [{ title: "test", items }];
    const mapped = mapNavigationItems(groups)[0].items;

    expect(mapped[0].accessRequirement).toEqual({
      allOf: [PERMISSIONS.USER_MANAGE],
    });
  });

  it("should preserve all original item properties", () => {
    const items: NavigationItem[] = [
      {
        label: "dashboard",
        path: "",
        iconName: "Dashboard",
      },
    ];

    const groups: NavigationGroups[] = [{ title: "test", items }];
    const mapped = mapNavigationItems(groups)[0].items;

    expect(mapped[0]).toMatchObject({
      label: "dashboard",
      path: "",
      iconName: "Dashboard",
      link: "/",
      accessRequirement: expect.any(Object),
    });
  });

  it("should prefer explicit item access requirements over route requirements", () => {
    const items: NavigationItem[] = [
      {
        label: "courses",
        path: "courses",
        iconName: "Course",
        accessRequirement: {
          anyOf: [PERMISSIONS.COURSE_READ],
        },
      },
    ];

    const groups: NavigationGroups[] = [{ title: "test", items }];
    const mapped = mapNavigationItems(groups)[0].items;

    expect(mapped[0].accessRequirement).toEqual({
      anyOf: [PERMISSIONS.COURSE_READ],
    });
  });

  it("should handle items without matching routes", () => {
    const items: NavigationItem[] = [
      {
        label: "invalid",
        path: "non/existing/route",
        iconName: "Course",
      },
    ];

    const groups: NavigationGroups[] = [{ title: "test", items }];
    const mapped = mapNavigationItems(groups)[0].items;

    expect(mapped[0].accessRequirement).toBeUndefined();
  });
});

describe("getNavigationConfig", () => {
  const t = ((key: string) => key) as TFunction;

  it("returns one flat 7-item navigation list for students without fake modules", () => {
    const groups = mapNavigationItems(
      getNavigationConfig(
        t,
        true,
        true,
        true,
        false,
        true,
        true,
        false,
        [SYSTEM_ROLE_SLUGS.STUDENT],
        true,
        true,
        true,
        true,
        false,
        "student-1",
      ),
    );

    const primary = groups[0];
    expect(primary.isExpandable).toBe(false);
    expect(primary.items.map((item) => item.path)).toEqual([
      "dashboard",
      "courses",
      "spolecznosc",
      "notatki",
      "profile/student-1",
      "gifty",
      "discord",
    ]);

    const visibleForStudent = groups
      .filter((group) =>
        matchesRequirement(
          [PERMISSIONS.DASHBOARD_READ, PERMISSIONS.COURSE_READ],
          group.restrictedAccessRequirement,
        ),
      )
      .flatMap((group) =>
        group.items.filter((item) =>
          matchesRequirement(
            [PERMISSIONS.DASHBOARD_READ, PERMISSIONS.COURSE_READ],
            item.accessRequirement,
          ),
        ),
      );

    expect(visibleForStudent.map((item) => item.path)).toEqual([
      "dashboard",
      "courses",
      "spolecznosc",
      "notatki",
      "profile/student-1",
      "gifty",
      "discord",
    ]);
  });

  const getManageSection = (canManageTenants = false) =>
    getNavigationConfig(
      t,
      false,
      false,
      false,
      true,
      false,
      false,
      false,
      [SYSTEM_ROLE_SLUGS.ADMIN],
      false,
      false,
      true,
      false,
      canManageTenants,
    ).find((group) => group.title === "navigationSideBar.manage");

  it("ends the Manage section with organizations", () => {
    const paths = getManageSection(true)?.items.map((item) => item.path);

    expect(paths?.at(-1)).toBe("super-admin/tenants");
  });

  it("groups quiz grading, gamification and activity logs under Oversight", () => {
    const oversight = getNavigationConfig(
      t,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      [SYSTEM_ROLE_SLUGS.ADMIN],
      false,
      false,
      true,
    ).find((group) => group.title === "navigationSideBar.oversight");

    expect(oversight?.isExpandable).toBe(true);
    expect(oversight?.items.map((item) => item.path)).toEqual([
      "quiz-grading",
      "admin/gamification",
      "admin/activity-logs",
    ]);
    for (const item of oversight?.items ?? []) {
      expect(item.accessRequirement).toEqual(findMatchingRoute(item.path));
    }
  });

  it("lists organizations only for admins of the managing tenant", () => {
    const paths = getManageSection(false)?.items.map((item) => item.path);

    expect(paths).not.toContain("super-admin/tenants");
  });

  it("gates every Manage item by the requirement of its own route", () => {
    const section = getManageSection(true);

    expect(section?.restrictedAccessRequirement).toBeUndefined();
    for (const item of section?.items ?? []) {
      expect(item.accessRequirement).toBeDefined();
      expect(item.accessRequirement).toEqual(findMatchingRoute(item.path));
    }
  });

  it("gates activity logs in the navigation by the activity log permission", () => {
    const groups = getNavigationConfig(t);
    const activityLogs = groups
      .flatMap((group) => group.items)
      .find((item) => item.path === "admin/activity-logs");

    expect(activityLogs?.accessRequirement).toEqual({ allOf: [PERMISSIONS.ACTIVITY_LOG_READ] });
    expect(findMatchingRoute("admin/activity-logs")).toEqual({
      allOf: [PERMISSIONS.ACTIVITY_LOG_READ],
    });
  });

  it("should hide phishing until the tenant capability is enabled", () => {
    const groups = getNavigationConfig(t);

    expect(groups.flatMap((group) => group.items).some((item) => item.path === "phishing")).toBe(
      false,
    );
  });

  it("should show enabled phishing with its permission requirements", () => {
    const groups = getNavigationConfig(t, false, false, false, false, false, false, true);
    const phishing = groups.find((group) => group.items.some((item) => item.path === "phishing"));

    expect(phishing?.restrictedAccessRequirement).toEqual({
      anyOf: [PERMISSIONS.PHISHING_MANAGE, PERMISSIONS.PHISHING_REPORT_READ],
    });
    expect(phishing?.items[0].accessRequirement).toEqual(phishing?.restrictedAccessRequirement);
  });

  it("shows leaderboards only when enabled for staff and gates them by the leaderboard permission", () => {
    const leaderboardsItem = (isLeaderboardsEnabled: boolean) =>
      mapNavigationItems(
        getNavigationConfig(
          t,
          false,
          false,
          false,
          false,
          false,
          false,
          false,
          [SYSTEM_ROLE_SLUGS.ADMIN],
          false,
          isLeaderboardsEnabled,
        ),
      )
        .flatMap((group) => group.items)
        .find((item) => item.path === "leaderboards");

    expect(leaderboardsItem(false)).toBeUndefined();
    expect(leaderboardsItem(true)?.accessRequirement).toEqual({
      allOf: [PERMISSIONS.GAMIFICATION_LEADERBOARD_READ],
    });
  });

  it("shows the forum only when it is enabled for staff and gates it by the forum read permission", () => {
    const forumItem = (isForumEnabled: boolean) =>
      mapNavigationItems(
        getNavigationConfig(
          t,
          false,
          false,
          false,
          false,
          false,
          false,
          false,
          [SYSTEM_ROLE_SLUGS.ADMIN],
          false,
          false,
          false,
          isForumEnabled,
        ),
      )
        .flatMap((group) => group.items)
        .find((item) => item.path === "forum");

    expect(forumItem(false)).toBeUndefined();
    expect(forumItem(true)?.accessRequirement).toEqual({ allOf: [PERMISSIONS.FORUM_READ] });
    expect(findMatchingRoute("forum/topics/topic-id")).toEqual({
      allOf: [PERMISSIONS.FORUM_READ],
    });
  });

  const getStaffCourseItems = (isLearningPathsEnabled: boolean, shouldShowLearningPaths: boolean) =>
    getNavigationConfig(
      t,
      false,
      false,
      false,
      false,
      isLearningPathsEnabled,
      shouldShowLearningPaths,
      false,
      [SYSTEM_ROLE_SLUGS.ADMIN],
    )[0].items;

  it("should hide learning paths when the feature is disabled", () => {
    const items = getStaffCourseItems(false, true);

    expect(items.some((item) => item.path === "development-paths")).toBe(false);
  });

  it("should hide learning paths when no paths are available", () => {
    const items = getStaffCourseItems(true, false);

    expect(items.some((item) => item.path === "development-paths")).toBe(false);
  });

  it("should show learning paths when enabled and available for staff", () => {
    const items = getStaffCourseItems(true, true);

    expect(items.some((item) => item.path === "development-paths")).toBe(true);
  });

  it("should link Group Managers to the regular courses route", () => {
    const items = getNavigationConfig(
      t,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      [SYSTEM_ROLE_SLUGS.GROUP_MANAGER],
    )[0].items;
    const coursesItem = items.find((item) => item.path === "courses");

    expect(coursesItem?.accessRequirement).toEqual({
      anyOf: [PERMISSIONS.COURSE_READ, PERMISSIONS.MANAGED_GROUP_RESULTS_READ],
    });
    expect(items.some((item) => item.path === "admin/courses")).toBe(false);
  });
});
