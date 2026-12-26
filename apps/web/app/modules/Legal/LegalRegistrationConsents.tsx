import { Link } from "@remix-run/react";
import { ChevronDown, ChevronUp, Info } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Checkbox } from "~/components/ui/checkbox";
import { FormValidationError } from "~/components/ui/form-validation-error";
import { Label } from "~/components/ui/label";
import { cn } from "~/lib/utils";
import { ParentalConsentLinkCard } from "~/modules/ParentalConsent";

const CONTACT_EMAIL = "kontakt@liderzyjutra.com";

export interface LegalRegistrationConsentsProps {
  ageConfirmed: boolean;
  onAgeConfirmedChange: (checked: boolean) => void;
  termsAccepted: boolean;
  onTermsAcceptedChange: (checked: boolean) => void;
  ageConfirmedError?: string;
  termsAcceptedError?: string;
  idPrefix?: string;
  disabled?: boolean;
  className?: string;
}

export function LegalRegistrationConsents({
  ageConfirmed,
  onAgeConfirmedChange,
  termsAccepted,
  onTermsAcceptedChange,
  ageConfirmedError,
  termsAcceptedError,
  idPrefix = "legal-consent",
  disabled = false,
  className,
}: LegalRegistrationConsentsProps) {
  const { t } = useTranslation();
  const [showUnder16Info, setShowUnder16Info] = useState(false);

  const ageId = `${idPrefix}-age-16`;
  const termsId = `${idPrefix}-terms-privacy`;
  const under16PanelId = `${idPrefix}-under-16-panel`;

  return (
    <div
      className={cn(
        "space-y-3 rounded-xl border border-[#2E1C2E]/10 bg-[#FAF6FA] p-3.5",
        className,
      )}
    >
      <div className="space-y-1.5">
        <div className="flex items-start gap-2.5">
          <Checkbox
            id={ageId}
            checked={ageConfirmed}
            disabled={disabled}
            onCheckedChange={(checked) => onAgeConfirmedChange(checked === true)}
            data-testid="legal-age-16-checkbox"
            className="mt-0.5"
          />
          <Label
            htmlFor={ageId}
            className="cursor-pointer text-xs font-medium leading-5 text-[#2E1C2E]"
          >
            Oświadczam, że mam ukończone <strong>16 lat</strong> (wymóg prawny w Polsce zgodnie z
            art. 8 RODO).{" "}
            <span className="font-semibold text-destructive" aria-hidden="true">
              *
            </span>
          </Label>
        </div>

        <FormValidationError message={ageConfirmedError} testId="legal-age-16-error" />

        <div className="pl-7">
          <button
            type="button"
            onClick={() => setShowUnder16Info((prev) => !prev)}
            aria-expanded={showUnder16Info}
            aria-controls={under16PanelId}
            data-testid="legal-under-16-info-toggle"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6C5CFF] underline-offset-2 transition hover:underline"
          >
            <Info className="size-3.5 shrink-0" />
            Mam mniej niż 16 lat – jak mogę dołączyć?
            {showUnder16Info ? (
              <ChevronUp className="size-3.5 shrink-0" />
            ) : (
              <ChevronDown className="size-3.5 shrink-0" />
            )}
          </button>

          {showUnder16Info && (
            <div
              id={under16PanelId}
              data-testid="legal-under-16-info-panel"
              className="mt-2 rounded-lg border border-[#6C5CFF]/20 bg-white p-2.5 text-[11px] leading-5 text-[#2E1C2E]/85"
            >
              Osoby poniżej 16. roku życia mogą założyć konto wyłącznie za zgodą rodzica lub
              opiekuna prawnego. Poproś opiekuna o wysłanie krótkiej pisemnej zgody (imię i nazwisko
              opiekuna, Twoje imię oraz adres e-mail) na adres{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-semibold text-[#6C5CFF] underline underline-offset-2"
              >
                {CONTACT_EMAIL}
              </a>
              . Szczegóły znajdziesz w{" "}
              <Link
                to="/legal/regulamin#par-2"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#6C5CFF] underline underline-offset-2"
              >
                § 2 Regulaminu
              </Link>
              .
              <ParentalConsentLinkCard variant="compact" className="mt-2" />
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-[#2E1C2E]/10 pt-3">
        <div className="flex items-start gap-2.5">
          <Checkbox
            id={termsId}
            checked={termsAccepted}
            disabled={disabled}
            onCheckedChange={(checked) => onTermsAcceptedChange(checked === true)}
            data-testid="legal-terms-privacy-checkbox"
            className="mt-0.5"
          />
          <Label
            htmlFor={termsId}
            className="cursor-pointer text-xs font-medium leading-5 text-[#2E1C2E]"
          >
            Akceptuję{" "}
            <Link
              to="/legal/regulamin"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#6C5CFF] underline underline-offset-2 hover:text-[#3C22A9]"
            >
              Regulamin Platformy
            </Link>{" "}
            oraz zapoznałem/am się z{" "}
            <Link
              to="/legal/polityka-prywatnosci"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#6C5CFF] underline underline-offset-2 hover:text-[#3C22A9]"
            >
              Polityką Prywatności (RODO)
            </Link>
            .{" "}
            <span className="font-semibold text-destructive" aria-hidden="true">
              *
            </span>
          </Label>
        </div>

        <FormValidationError message={termsAcceptedError} testId="legal-terms-privacy-error" />
      </div>

      <span className="sr-only">
        {t("legal.consents.requiredHint", {
          defaultValue: "Pola oznaczone gwiazdką są wymagane do utworzenia konta.",
        })}
      </span>
    </div>
  );
}
