import { type Dispatch, type SetStateAction } from "react";

import { MobileNavigationFooterItems } from "./MobileNavigationFooterItems";

type NavigationFooterProps = {
  setIsMobileNavOpen: Dispatch<SetStateAction<boolean>>;
  hasConfigurationIssues?: boolean;
};

/**
 * The drawer's Account section on phones. From md up the account menu lives in the top bar
 * (TopBar), so nothing here is shown there.
 */
export function NavigationFooter({
  setIsMobileNavOpen,
  hasConfigurationIssues,
}: NavigationFooterProps) {
  return (
    <menu className="flex w-full flex-col gap-y-mds-4 md:hidden">
      <MobileNavigationFooterItems
        setIsMobileNavOpen={setIsMobileNavOpen}
        hasConfigurationIssues={hasConfigurationIssues}
      />
    </menu>
  );
}
