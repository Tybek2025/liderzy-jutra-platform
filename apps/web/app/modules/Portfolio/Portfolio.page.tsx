import { Navigate } from "@remix-run/react";

import { setPageTitle } from "~/utils/setPageTitle";

import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.portfolio");

export default function PortfolioPage() {
  return <Navigate to="/courses" replace />;
}

export { PortfolioPage };
