import { PERMISSIONS } from "@repo/shared";

import { useCurrentUser } from "~/api/queries";
import { AccountMenu } from "~/components/Navigation/AccountMenu";
import { MobileMenuToggle } from "~/components/Navigation/MobileMenuToggle";
import { NavigationGlobalSearchWrapper } from "~/components/Navigation/NavigationGlobalSearchWrapper";
import { useHasConfigurationIssues } from "~/components/Navigation/useHasConfigurationIssues";
import ThemeToggle from "~/components/ThemeToggle/ThemeToggle";
import { useDocumentTitle } from "~/hooks/useDocumentTitle";
import { useMediaQuery } from "~/hooks/useMediaQuery";
import { usePermissions } from "~/hooks/usePermissions";
import { cn } from "~/lib/utils";
import { NotificationsBell } from "~/modules/Notifications/components";
import { isStaffUser } from "~/utils/isStaffUser";
import { getPageNameFromTitle } from "~/utils/setPageTitle";

import { useBreadcrumbsStore } from "./breadcrumbsStore";
import { TopBarBreadcrumbs } from "./TopBarBreadcrumbs";

import type { TopBarBreadcrumb } from "./TopBar.types";

// Matches the sidebar breakpoint: below it the bar is the app's only header and holds the menu
// toggle; the search shrinks to a button.
const DESKTOP_MEDIA_QUERY = "(min-width: 1440px)";
// Phones (below md) reach the account from the bottom tab bar and drawer,
// so the bar keeps notifications and the account menu only from md up.
const TABLET_MEDIA_QUERY = "(min-width: 768px)";

/**
 * Sticky bar at the top of every logged-in page: breadcrumbs on the left; admin search,
 * notifications and the account menu on the right.
 */
export function TopBar() {
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY);
  const isTabletOrWider = useMediaQuery(TABLET_MEDIA_QUERY);

  const pageBreadcrumbs = useBreadcrumbsStore((state) => state.breadcrumbs);
  const documentTitle = useDocumentTitle();
  const hasConfigurationIssues = useHasConfigurationIssues();
  const { data: currentUser } = useCurrentUser();
  const { hasAccess: canViewAnnouncements } = usePermissions({
    required: [PERMISSIONS.ANNOUNCEMENT_READ],
  });

  const isStaff = isStaffUser(currentUser?.roleSlugs, currentUser?.permissions);

  const pageName = getPageNameFromTitle(documentTitle);
  const fallbackBreadcrumbs: TopBarBreadcrumb[] = pageName ? [{ title: pageName, href: "" }] : [];
  const breadcrumbs = pageBreadcrumbs.length ? pageBreadcrumbs : fallbackBreadcrumbs;

  // z-40 keeps the bar above page sections that use z-30 (e.g. the courses hero); dialogs and
  // popovers (z-50) still open above it. Height is --top-bar-height (index.css).
  return (
    <header className="lj-topbar sticky top-0 z-40 flex h-[var(--top-bar-height)] shrink-0 items-center justify-between gap-mds-16 border-b border-mds-border bg-[color-mix(in_srgb,var(--primary-50)_85%,transparent)] px-mds-16 backdrop-blur-mds-pill md:px-mds-24 2xl:px-mds-32">
      <div className="flex min-w-0 items-center gap-mds-12">
        {!isDesktop && <MobileMenuToggle hasConfigurationIssues={hasConfigurationIssues} />}
        <TopBarBreadcrumbs breadcrumbs={breadcrumbs} />
      </div>

      <div className="flex shrink-0 items-center gap-mds-8">
        {isStaff && (
          <NavigationGlobalSearchWrapper containerClassName={cn("shrink-0", { "w-80": isDesktop })} />
        )}

        <ThemeToggle />

        {isTabletOrWider && (
          <>
            {isStaff && canViewAnnouncements && <NotificationsBell />}

            <AccountMenu hasConfigurationIssues={hasConfigurationIssues} />
          </>
        )}
      </div>
    </header>
  );
}
