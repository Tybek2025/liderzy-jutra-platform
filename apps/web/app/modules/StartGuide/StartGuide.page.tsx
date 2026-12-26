import { Navigate } from "@remix-run/react";

import { setPageTitle } from "~/utils/setPageTitle";

import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.startGuide");

export function StartGuidePage() {
  return <Navigate to="/courses" replace />;
}

export default StartGuidePage;
