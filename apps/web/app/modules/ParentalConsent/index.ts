export { ParentalConsentLinkCard } from "./components/ParentalConsentLinkCard";
export type { ParentalConsentLinkCardProps } from "./components/ParentalConsentLinkCard";

export { ParentTeacherTrustSheet } from "./components/ParentTeacherTrustSheet";

export {
  buildConsentDocumentText,
  buildParentMailtoHref,
  buildParentShareMessage,
  buildSmsShareHref,
  buildWhatsAppShareHref,
  CONSENT_CONTACT_EMAIL,
  createDefaultConsentForm,
  formatConsentDatePl,
  getTodayIsoDate,
  isBasicEmailValid,
  isConsentReady,
  PARENTAL_CONSENT_ROUTE,
  UODO_ADDRESS,
  UODO_NAME,
  UODO_WEBSITE,
} from "./parentalConsent.utils";
export type { MinorAgeOption, ParentalConsentFormData } from "./parentalConsent.utils";

export { default, default as ParentalConsentPage, meta } from "./ParentalConsent.page";
