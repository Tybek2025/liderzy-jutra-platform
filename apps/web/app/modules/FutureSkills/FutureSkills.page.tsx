import { Navigate } from "@remix-run/react";

import { setPageTitle } from "~/utils/setPageTitle";

import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.futureSkills");

export default function FutureSkillsPage() {
  return <Navigate to="/courses" replace />;
}
