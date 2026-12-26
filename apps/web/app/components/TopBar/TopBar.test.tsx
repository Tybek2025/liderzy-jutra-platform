import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderWith } from "~/utils/testUtils";

import { useNavigationStore } from "../Navigation/stores/navigationStore";

import { useBreadcrumbsStore } from "./breadcrumbsStore";
import { TopBar } from "./TopBar";

const media = vi.hoisted(() => ({ isDesktop: true, isTabletOrWider: true }));
const userState = vi.hoisted(() => ({
  roleSlugs: ["student"] as string[],
  permissions: [] as string[],
}));

vi.mock("~/api/queries", () => ({
  useCurrentUser: () => ({
    data: { id: "u1", roleSlugs: userState.roleSlugs, permissions: userState.permissions },
  }),
}));
vi.mock("~/hooks/useMediaQuery", () => ({
  useMediaQuery: (query: string) =>
    query.includes("1440px") ? media.isDesktop : media.isTabletOrWider,
}));
vi.mock("~/hooks/usePermissions", () => ({
  usePermissions: () => ({ hasAccess: true, permissions: userState.permissions }),
}));
vi.mock("~/components/Navigation/useHasConfigurationIssues", () => ({
  useHasConfigurationIssues: () => false,
}));
vi.mock("~/components/Navigation/NavigationGlobalSearchWrapper", () => ({
  NavigationGlobalSearchWrapper: () => <div data-testid="global-search" />,
}));
vi.mock("~/components/Navigation/AccountMenu", () => ({ AccountMenu: () => null }));
vi.mock("~/modules/Notifications/components", () => ({
  NotificationsBell: () => <div data-testid="notifications-bell" />,
}));

const renderTopBar = () =>
  renderWith().render(
    <MemoryRouter>
      <TopBar />
    </MemoryRouter>,
  );

describe("TopBar", () => {
  afterEach(() => {
    media.isDesktop = true;
    media.isTabletOrWider = true;
    userState.roleSlugs = ["student"];
    userState.permissions = [];
    useNavigationStore.setState({ isMobileNavOpen: false });
    useBreadcrumbsStore.setState({ breadcrumbs: [] });
    document.title = "";
  });

  it("shows the page breadcrumbs when a page sets them", () => {
    useBreadcrumbsStore.setState({
      breadcrumbs: [
        { title: "Users", href: "/admin/users" },
        { title: "User details", href: "/admin/users/1" },
      ],
    });
    renderTopBar();

    expect(screen.getByRole("link", { name: "Users" })).toHaveAttribute("href", "/admin/users");
    expect(screen.getByText("User details")).toHaveAttribute("aria-current", "page");
  });

  it("falls back to the page name from the document title", async () => {
    document.title = "Dashboard – Acme";
    renderTopBar();

    expect(await screen.findByText("Dashboard")).toHaveAttribute("aria-current", "page");
  });

  it("hides search, notifications bell, and help menu for students", () => {
    renderTopBar();

    expect(screen.queryByTestId("global-search")).not.toBeInTheDocument();
    expect(screen.queryByTestId("notifications-bell")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Help" })).not.toBeInTheDocument();
  });

  it("shows search and notifications bell for admins while keeping help menu removed", () => {
    userState.roleSlugs = ["admin"];
    renderTopBar();

    expect(screen.getByTestId("global-search")).toBeInTheDocument();
    expect(screen.getByTestId("notifications-bell")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Help" })).not.toBeInTheDocument();
  });

  it("is the only header below the 2xl breakpoint: it opens the menu drawer", async () => {
    const user = userEvent.setup();
    media.isDesktop = false;
    media.isTabletOrWider = false;
    renderTopBar();

    const menuButton = screen.getByRole("button", { name: "Menu" });

    expect(menuButton).toHaveAttribute("aria-expanded", "false");

    await user.click(menuButton);

    expect(useNavigationStore.getState().isMobileNavOpen).toBe(true);
  });
});
