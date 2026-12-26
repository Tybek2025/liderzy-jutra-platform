import { PERMISSIONS } from "@repo/shared";
import { fireEvent, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { renderWith } from "~/utils/testUtils";

import NavigationWrapper from "./NavigationWrapper";

import type { ReactElement } from "react";

const state = vi.hoisted(() => ({
  user: { id: "actor", permissions: [] as string[] } as {
    id: string;
    permissions: string[];
  } | null,
  renderedPaths: [] as string[],
}));

vi.mock("~/api/queries", () => ({ useCurrentUser: () => ({ data: state.user }) }));
vi.mock("~/api/queries/useCurrentUserSessionSuspense", () => ({
  useCurrentUserSessionSuspense: () => ({ data: state.user }),
}));
vi.mock("~/components/Navigation/Navigation", () => ({ Navigation: () => <nav>Navigation</nav> }));
vi.mock("~/components/Navigation/MobileTabBar", () => ({ MobileTabBar: () => null }));
vi.mock("~/modules/SupportMode/SupportModeBanner", () => ({ SupportModeBanner: () => null }));
vi.mock("~/Guards/MFAGuard", () => ({
  MFAGuard: ({ children }: { children: ReactElement }) => children,
}));

function NavigationLinks() {
  const navigate = useNavigate();
  return (
    <>
      {["/courses", "/settings", "/admin/users", "/course/course/lesson/lesson"].map((path) => (
        <button key={path} onClick={() => navigate(path)}>
          {path}
        </button>
      ))}
    </>
  );
}

function PageContent() {
  const { pathname } = useLocation();
  state.renderedPaths.push(pathname);
  return <div>Page content: {pathname}</div>;
}

const pendingPage = new Promise<never>(() => {});

function SuspendingPage(): ReactElement {
  throw pendingPage;
}

function renderLayout(path = "/courses") {
  return renderWith().render(
    <MemoryRouter initialEntries={[path]}>
      <NavigationLinks />
      <Routes>
        <Route element={<NavigationWrapper />}>
          <Route path="/course/:courseId" element={<SuspendingPage />} />
          <Route path="*" element={<PageContent />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  state.user = { id: "actor", permissions: Object.values(PERMISSIONS) };
  state.renderedPaths = [];
});

describe("NavigationWrapper", () => {
  it("retains the route guard before mounting a protected page", () => {
    state.user = { id: "actor", permissions: [] };
    renderLayout("/admin/users");
    expect(state.renderedPaths).not.toContain("/admin/users");
    expect(screen.queryByText("Page content: /admin/users")).not.toBeInTheDocument();
    expect(screen.getByText("Page content: /")).toBeVisible();
  });

  it("keeps the sidebar mounted while a page suspends", () => {
    renderLayout("/course/course-id");
    expect(screen.getByRole("navigation")).toBeVisible();
    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
  });

  it("renders public pages for anonymous visitors without sidebar", () => {
    state.user = null;
    renderLayout();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.getByText("Page content: /courses")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "/courses" }));
    expect(screen.getByText("Page content: /courses")).toBeVisible();
  });
});
