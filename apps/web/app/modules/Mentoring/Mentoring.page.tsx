import { Navigate } from "@remix-run/react";

import { setPageTitle } from "~/utils/setPageTitle";

import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.mentoring");

export default function MentoringPage() {
  return <Navigate to="/courses" replace />;
}

export { MentoringPage };
