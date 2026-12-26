import { PERMISSIONS, SYSTEM_ROLE_SLUGS } from "@repo/shared";

const STAFF_ROLE_SLUGS: ReadonlySet<string> = new Set([
  SYSTEM_ROLE_SLUGS.ADMIN,
  SYSTEM_ROLE_SLUGS.CONTENT_CREATOR,
  SYSTEM_ROLE_SLUGS.TRAINER,
  SYSTEM_ROLE_SLUGS.GROUP_MANAGER,
  SYSTEM_ROLE_SLUGS.REVIEWER,
]);

const STAFF_PERMISSIONS: ReadonlySet<string> = new Set([
  PERMISSIONS.USER_MANAGE,
  PERMISSIONS.SETTINGS_MANAGE,
  PERMISSIONS.COURSE_CREATE,
  PERMISSIONS.COURSE_UPDATE,
  PERMISSIONS.COURSE_UPDATE_OWN,
  PERMISSIONS.LEARNING_PATH_CREATE,
  PERMISSIONS.GROUP_MANAGE,
  PERMISSIONS.CATEGORY_MANAGE,
  PERMISSIONS.QUIZ_GRADING_READ,
  PERMISSIONS.ACTIVITY_LOG_READ,
  PERMISSIONS.ENV_MANAGE,
  PERMISSIONS.TENANT_MANAGE,
]);

/**
 * Returns true for admins, content creators, trainers, group managers, and reviewers.
 * Regular learners (students) return false.
 */
export function isStaffUser(
  roleSlugs?: readonly string[] | null,
  permissions?: readonly string[] | null,
): boolean {
  if (roleSlugs?.some((slug) => STAFF_ROLE_SLUGS.has(slug))) {
    return true;
  }

  return Boolean(permissions?.some((permission) => STAFF_PERMISSIONS.has(permission)));
}
