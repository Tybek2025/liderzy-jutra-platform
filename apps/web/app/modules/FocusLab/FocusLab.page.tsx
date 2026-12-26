import { Navigate } from "@remix-run/react";

import { setPageTitle } from "~/utils/setPageTitle";

import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.focusLab");

export default function FocusLabPage() {
  return <Navigate to="/courses" replace />;
}
