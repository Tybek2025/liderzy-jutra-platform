import { Link } from "@remix-run/react";
import { Cookie } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";

export const COOKIE_CONSENT_STORAGE_KEY = "lj_cookie_consent_v1";
export const COOKIE_CONSENT_RESET_EVENT = "lj:cookie-consent-reset";

export type CookieConsentStatus = "all" | "necessary";

export interface CookieConsentValue {
  status: CookieConsentStatus;
  updatedAt: string;
  version: 1;
}

export function getCookieConsent(): CookieConsentValue | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "status" in parsed &&
      (parsed.status === "all" || parsed.status === "necessary") &&
      "updatedAt" in parsed &&
      typeof parsed.updatedAt === "string"
    ) {
      return {
        status: parsed.status,
        updatedAt: parsed.updatedAt,
        version: 1,
      };
    }

    return null;
  } catch {
    return null;
  }
}

export function CookieConsentBanner() {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(getCookieConsent() === null);

    const handleReset = () => {
      setIsVisible(true);
    };

    window.addEventListener(COOKIE_CONSENT_RESET_EVENT, handleReset);
    return () => {
      window.removeEventListener(COOKIE_CONSENT_RESET_EVENT, handleReset);
    };
  }, []);

  const saveConsent = (status: CookieConsentStatus) => {
    const value: CookieConsentValue = {
      status,
      updatedAt: new Date().toISOString(),
      version: 1,
    };

    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(value));
    } catch {
      // Storage may be blocked in strict privacy modes; still hide the banner for this session.
    }

    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div
      role="region"
      aria-label={t("legal.cookies.bannerAria", {
        defaultValue: "Informacja o plikach cookies i prywatności",
      })}
      data-testid="cookie-consent-banner"
      className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-4"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-3 rounded-2xl border border-[#6C5CFF]/30 bg-white/95 p-4 text-[#2E1C2E] shadow-xl backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:gap-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#2E1C2E] text-[#FFA6CC]">
            <Cookie className="size-4" />
          </div>
          <div className="space-y-1 text-xs leading-5 text-[#2E1C2E]/85">
            <p className="font-semibold text-[#2E1C2E]">Dbamy o Twoją prywatność (RODO)</p>
            <p>
              Używamy niezbędnych plików cookies do działania platformy i logowania oraz — za Twoją
              zgodą — opcjonalnych cookies analitycznych, które pomagają ulepszać kursy. Szczegóły:{" "}
              <Link
                to="/legal/polityka-prywatnosci#cookies"
                className="font-semibold text-[#6C5CFF] underline underline-offset-2 hover:text-[#3C22A9]"
              >
                Polityka prywatności (RODO)
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => saveConsent("necessary")}
            data-testid="cookie-consent-necessary"
            className="flex-1 normal-case tracking-normal sm:flex-none"
          >
            Tylko niezbędne
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => saveConsent("all")}
            data-testid="cookie-consent-accept-all"
            className="flex-1 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5847E8] sm:flex-none"
          >
            Akceptuj wszystkie
          </Button>
        </div>
      </div>
    </div>
  );
}
