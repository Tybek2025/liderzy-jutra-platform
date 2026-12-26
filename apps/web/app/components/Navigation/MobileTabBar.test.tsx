import { createRemixStub } from "@remix-run/testing";
import { PERMISSIONS } from "@repo/shared";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { NAVIGATION_HANDLES } from "../../../e2e/data/navigation/handles";

import { MobileTabBar } from "./MobileTabBar";

import type { PermissionKey } from "~/common/permissions/permission.utils";

const state = vi.hoisted(() => ({
  permissions: [] as PermissionKey[],
  isSupportMode: false,
}));

vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock("~/api/queries", () => ({
  useCurrentUser: () => ({ data: { id: "user-1", isSupportMode: state.isSupportMode } }),
}));
vi.mock("~/hooks/usePermissions", () => ({
  usePermissions: () => ({ hasAccess: true, permissions: state.permissions }),
}));
vi.mock("~/modules/Admin/Admin.layout", () => ({ shouldHideTopbarAndSidebar: () => false }));

const renderTabBar = (initialPath = "/courses") => {
  const RemixStub = createRemixStub([{ path: initialPath, Component: MobileTabBar }]);

  return render(<RemixStub initialEntries={[initialPath]} />);
};

beforeEach(() => {
  state.permissions = [PERMISSIONS.COURSE_READ];
  state.isSupportMode = false;
});

describe("MobileTabBar", () => {
  it("mirrors the clean 4-item student navigation and marks the active route", async () => {
    renderTabBar("/courses");

    const tabBar = await screen.findByTestId(NAVIGATION_HANDLES.TAB_BAR);
    const labels = Array.from(tabBar.querySelectorAll("a")).map((link) => link.textContent);

    expect(labels).toEqual([
      "navigationSideBar.courses",
      "navigationSideBar.partnerGiftsShort",
      "navigationSideBar.profile",
      "navigationSideBar.settings",
    ]);
    expect(screen.getByTestId(NAVIGATION_HANDLES.TAB_BAR_COURSES_LINK)).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByTestId(NAVIGATION_HANDLES.TAB_BAR_PROFILE_LINK)).toHaveAttribute(
      "href",
      "/profile/user-1",
    );
    expect(screen.getByTestId(NAVIGATION_HANDLES.TAB_BAR_SETTINGS_LINK)).toHaveAttribute(
      "href",
      "/settings",
    );
  });

  it("hides profile in support mode and leaves out courses without permission", async () => {
    state.permissions = [];
    state.isSupportMode = true;

    renderTabBar("/gifty");

    await screen.findByTestId(NAVIGATION_HANDLES.TAB_BAR);

    expect(screen.queryByTestId(NAVIGATION_HANDLES.TAB_BAR_COURSES_LINK)).not.toBeInTheDocument();
    expect(screen.queryByTestId(NAVIGATION_HANDLES.TAB_BAR_PROFILE_LINK)).not.toBeInTheDocument();
    expect(screen.getByTestId(NAVIGATION_HANDLES.PARTNER_GIFTS_LINK)).toBeInTheDocument();
    expect(screen.getByTestId(NAVIGATION_HANDLES.TAB_BAR_SETTINGS_LINK)).toBeInTheDocument();
  });
});
