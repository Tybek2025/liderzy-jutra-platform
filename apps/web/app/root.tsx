import { Links, Meta, Outlet, Scripts, ScrollRestoration, useRouteError } from "@remix-run/react";
import { Suspense } from "react";

import { version } from "~/../version.json";

import { PlatformFavicon } from "./components/PlatformFavicon";
import { Toaster } from "./components/ui/toaster";
import { useNavigationTracker } from "./hooks/useNavigationTracker";
import css from "./index.css?url";
import { AccessibilityMotionConfig } from "./modules/Accessibility/AccessibilityMotionConfig";
import { ACCESSIBILITY_SETTINGS_PRE_PAINT_SCRIPT } from "./modules/Accessibility/applyAccessibilitySettings";
import { useApplyAccessibilitySettings } from "./modules/Accessibility/useApplyAccessibilitySettings";
import CustomErrorBoundary from "./modules/common/ErrorBoundary/ErrorBoundary";
import Loader from "./modules/common/Loader/Loader";
import { Providers } from "./modules/Global/Providers";
import { ThemeWrapper } from "./modules/Global/ThemeWrapper";
import { CookieConsentBanner } from "./modules/Legal";

import type { LinksFunction } from "@remix-run/node";

export const links: LinksFunction = () => {
  return [
    { rel: "icon", href: "/app-signet.svg", type: "image/svg+xml" },
    { rel: "shortcut icon", href: "/app-signet.svg", type: "image/svg+xml" },
    { rel: "apple-touch-icon", href: "/app-signet.svg" },
    { rel: "manifest", href: "/api/settings/manifest.webmanifest" },
    { rel: "stylesheet", href: css },
  ];
};

const THEME_PRE_PAINT_SCRIPT = `(function(){try{var stored=JSON.parse(localStorage.getItem("theme-storage")||"null");if(stored&&stored.state&&stored.state.theme==="dark"){document.documentElement.classList.add("dark");}else{document.documentElement.classList.remove("dark");}}catch(error){}})();`;

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: pre-paint scripts set theme class and accessibility attributes before React hydrates.
    <html lang="pl" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        {/* Applies saved dark/light theme before first paint, so reloads have zero white flash. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_PRE_PAINT_SCRIPT }} />
        {/* Applies saved accessibility settings before first paint, so a reload does not flash defaults. */}
        <script dangerouslySetInnerHTML={{ __html: ACCESSIBILITY_SETTINGS_PRE_PAINT_SCRIPT }} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="generator" content={`Liderzy Jutra LMS ${version}`} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
        <Toaster />
      </body>
    </html>
  );
}

export default function Root() {
  useNavigationTracker();
  useApplyAccessibilitySettings();

  return (
    <Providers>
      <Suspense
        fallback={
          <div
            role="status"
            aria-busy="true"
            className="flex min-h-screen items-center justify-center"
          >
            <Loader />
          </div>
        }
      >
        <ThemeWrapper>
          <AccessibilityMotionConfig>
            <PlatformFavicon />
            <Outlet />
            <CookieConsentBanner />
          </AccessibilityMotionConfig>
        </ThemeWrapper>
      </Suspense>
    </Providers>
  );
}

export function HydrateFallback() {
  return <div />;
}
export function ErrorBoundary() {
  const error = useRouteError();

  return <CustomErrorBoundary error={error} />;
}
