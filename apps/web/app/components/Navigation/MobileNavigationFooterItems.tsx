import { ChevronDown } from "lucide-react";
import { startTransition } from "react";
import { useTranslation } from "react-i18next";

import { useLogoutUser } from "~/api/mutations";
import { useCurrentUser } from "~/api/queries";
import { cn } from "~/lib/utils";
import { AccessibilitySettingsSheetItem } from "~/modules/Accessibility/AccessibilitySettingsSheetItem";
import { isStaffUser } from "~/utils/isStaffUser";

import { NavigationIcon } from "./NavigationIcon";
import { NavigationMenuItem } from "./NavigationMenuItem";
import {
  navigationItemClassName,
  navigationItemIconClassName,
  navigationSectionLabelClassName,
} from "./navigationStyles";
import { useNavigationStore } from "./stores/navigationStore";

interface MobileNavigationFooterItemsProps {
  setIsMobileNavOpen: React.Dispatch<React.SetStateAction<boolean>>;
  hasConfigurationIssues?: boolean;
}

// Remembered with the sidebar sections, which are keyed by their icon name.
const ACCOUNT_SECTION_KEY = "Account";

/**
 * The drawer's "Account" section on phones (accessibility, provider information for admins,
 * settings and logout), collapsible like the other sidebar sections.
 */
export const MobileNavigationFooterItems = ({
  setIsMobileNavOpen,
  hasConfigurationIssues,
}: MobileNavigationFooterItemsProps) => {
  const { t } = useTranslation();

  const { mutate: logout } = useLogoutUser();
  const { data: user } = useCurrentUser();
  const isStaff = isStaffUser(user?.roleSlugs, user?.permissions);

  const expandedMenus = useNavigationStore((state) => state.expandedMenus);
  const setExpandedMenus = useNavigationStore((state) => state.setExpandedMenus);
  const isExpanded = expandedMenus.includes(ACCOUNT_SECTION_KEY);

  const toggleExpanded = () =>
    setExpandedMenus(
      isExpanded
        ? expandedMenus.filter((menu) => menu !== ACCOUNT_SECTION_KEY)
        : [...expandedMenus, ACCOUNT_SECTION_KEY],
    );

  const itemClassName = cn({ hidden: !isExpanded });

  return (
    <>
      <li>
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={toggleExpanded}
          className={navigationSectionLabelClassName}
        >
          <span className="truncate">{t("navigationSideBar.account")}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-mds-icon-sm shrink-0 transition-transform duration-mds-control ease-mds-out",
              { "-rotate-90": !isExpanded },
            )}
          />
        </button>
      </li>

      <AccessibilitySettingsSheetItem className={itemClassName} />

      {isStaff && (
        <NavigationMenuItem
          className={itemClassName}
          item={{
            iconName: "Info",
            label: t("navigationSideBar.providerInformation"),
            link: "/provider-information",
          }}
          setIsMobileNavOpen={setIsMobileNavOpen}
        />
      )}

      <NavigationMenuItem
        className={itemClassName}
        item={{
          iconName: "Settings",
          label: t("navigationSideBar.settings"),
          link: "/settings",
        }}
        setIsMobileNavOpen={setIsMobileNavOpen}
        showBadge={hasConfigurationIssues}
      />

      <li className={itemClassName}>
        <button
          type="button"
          onClick={() => {
            startTransition(() => {
              logout();
            });
          }}
          className={navigationItemClassName({})}
        >
          <NavigationIcon name="Logout" className={navigationItemIconClassName()} />
          <span className="line-clamp-1 truncate whitespace-nowrap">
            {t("navigationSideBar.logout")}
          </span>
        </button>
      </li>
    </>
  );
};
