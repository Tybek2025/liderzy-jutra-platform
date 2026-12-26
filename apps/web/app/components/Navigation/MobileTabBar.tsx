import { NavLink, useLocation } from "@remix-run/react";
import { PERMISSIONS } from "@repo/shared";
import { BookOpen, Gift, Settings, User } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useCurrentUser } from "~/api/queries";
import { matchesRequirement } from "~/common/permissions/permission.utils";
import { usePermissions } from "~/hooks/usePermissions";
import { cn } from "~/lib/utils";
import { shouldHideTopbarAndSidebar } from "~/modules/Admin/Admin.layout";

import { NAVIGATION_HANDLES } from "../../../e2e/data/navigation/handles";

import { NAVIGATION_ICON_STROKE_WIDTH } from "./NavigationIcon";

import type { LucideIcon } from "lucide-react";
import type { PermissionRequirement } from "~/common/permissions/permission.utils";

type TabBarItem = {
  label: string;
  link: string;
  icon: LucideIcon;
  testId: string;
  accessRequirement?: PermissionRequirement;
  isHidden?: boolean;
};

/**
 * Bottom tab bar of the phone layout (below md), mirroring the 4-item student navigation.
 */
export function MobileTabBar() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { data: user } = useCurrentUser();
  const { permissions } = usePermissions({ required: [PERMISSIONS.COURSE_READ] });

  if (!user || shouldHideTopbarAndSidebar(pathname)) return null;

  const items: TabBarItem[] = [
    {
      label: t("navigationSideBar.courses"),
      link: "/courses",
      icon: BookOpen,
      testId: NAVIGATION_HANDLES.TAB_BAR_COURSES_LINK,
      accessRequirement: {
        anyOf: [PERMISSIONS.COURSE_READ, PERMISSIONS.MANAGED_GROUP_RESULTS_READ],
      },
    },
    {
      label: t("navigationSideBar.partnerGiftsShort"),
      link: "/gifty",
      icon: Gift,
      testId: NAVIGATION_HANDLES.PARTNER_GIFTS_LINK,
    },
    {
      label: t("navigationSideBar.profile"),
      link: `/profile/${user.id}`,
      icon: User,
      testId: NAVIGATION_HANDLES.TAB_BAR_PROFILE_LINK,
      isHidden: Boolean(user.isSupportMode),
    },
    {
      label: t("navigationSideBar.settings"),
      link: "/settings",
      icon: Settings,
      testId: NAVIGATION_HANDLES.TAB_BAR_SETTINGS_LINK,
    },
  ];

  const visibleItems = items.filter(
    (item) => !item.isHidden && matchesRequirement(permissions, item.accessRequirement),
  );

  if (!visibleItems.length) return null;

  return (
    <nav
      aria-label={t("navigationSideBar.ariaLabels.tabBar")}
      data-testid={NAVIGATION_HANDLES.TAB_BAR}
      // The open menu drawer makes the bar inert.
      data-mobile-tab-bar
      className={cn(
        "fixed inset-x-mds-8 bottom-[calc(var(--mds-space-8)+env(safe-area-inset-bottom))] z-30 h-mds-64 md:hidden",
        "rounded-2xl border border-mds-border px-mds-4 shadow-md backdrop-blur-mds-hero",
        "bg-[color-mix(in_srgb,var(--mds-color-bg-surface)_92%,transparent)]",
      )}
    >
      <ul className="flex h-full">
        {visibleItems.map(({ label, link, icon: TabIcon, testId }) => (
          <li key={link} className="min-w-0 flex-1">
            <NavLink
              to={link}
              data-testid={testId}
              className={({ isActive }) =>
                cn(
                  "group flex h-full min-w-0 flex-col items-center justify-center gap-y-mds-4 rounded-mds-highlight",
                  "font-mds-text text-mds-button-sm font-semibold leading-tight text-mds-text-muted",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-mds-focus-outline",
                  { "text-mds-text": isActive },
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      "relative grid h-mds-24 w-mds-48 place-items-center rounded-mds-control transition-colors duration-mds-control ease-mds-out",
                      {
                        "bg-primary-100 text-primary-700": isActive,
                      },
                    )}
                  >
                    <TabIcon
                      aria-hidden="true"
                      strokeWidth={NAVIGATION_ICON_STROKE_WIDTH}
                      className="size-mds-icon-md"
                    />
                  </span>
                  <span className="max-w-full truncate">{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
