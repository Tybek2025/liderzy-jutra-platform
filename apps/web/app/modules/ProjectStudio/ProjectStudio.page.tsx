import { Navigate } from "@remix-run/react";

import { setPageTitle } from "~/utils/setPageTitle";

import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.projects");

export default function ProjectStudioPage() {
  return <Navigate to="/courses" replace />;
}

export { ProjectStudioPage };
