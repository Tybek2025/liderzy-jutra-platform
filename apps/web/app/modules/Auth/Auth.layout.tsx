import { Outlet } from "@remix-run/react";

import { useCurrentUserSessionSuspense } from "~/api/queries/useCurrentUserSessionSuspense";
import { MFAGuard } from "~/Guards/MFAGuard";
import { useSyncUserAfterLogin } from "~/modules/Dashboard/hooks/useSyncUserAfterLogin";

export default function AuthLayout() {
  const { data: user } = useCurrentUserSessionSuspense();
  useSyncUserAfterLogin(user);

  return (
    <main className="relative flex min-h-screen w-screen items-center justify-center p-4">
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-20"
        style={{
          background:
            "radial-gradient(circle at 82% 18%, rgba(255, 166, 204, 0.22) 0%, transparent 45%), radial-gradient(circle at 18% 85%, rgba(108, 92, 255, 0.28) 0%, transparent 50%), linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
        }}
      />
      <MFAGuard mode="auth">
        <Outlet />
      </MFAGuard>
    </main>
  );
}
