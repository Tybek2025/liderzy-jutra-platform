export const CONSENT_CONTACT_EMAIL = "kontakt@liderzyjutra.com";
export const PARENTAL_CONSENT_ROUTE = "/legal/zgoda-rodzica";
export const UODO_NAME = "Prezes Urzędu Ochrony Danych Osobowych (UODO)";
export const UODO_ADDRESS = "ul. Stanisława Moniuszki 1A, 00-014 Warszawa";
export const UODO_WEBSITE = "https://uodo.gov.pl";

export type MinorAgeOption = "13" | "14" | "15" | "";

export interface ParentalConsentFormData {
  parentFullName: string;
  parentEmail: string;
  childFirstName: string;
  childEmail: string;
  childAge: MinorAgeOption;
  consentDate: string;
  scopeAccountAndCourses: boolean;
  scopeMentoringAndTeam: boolean;
  scopeAiMentor: boolean;
  understandsWithdrawal: boolean;
  confirmedLegalGuardian: boolean;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createDefaultConsentForm(todayIso?: string): ParentalConsentFormData {
  return {
    parentFullName: "",
    parentEmail: "",
    childFirstName: "",
    childEmail: "",
    childAge: "",
    consentDate: todayIso ?? getTodayIsoDate(),
    scopeAccountAndCourses: true,
    scopeMentoringAndTeam: true,
    scopeAiMentor: false,
    understandsWithdrawal: false,
    confirmedLegalGuardian: false,
  };
}

export function formatConsentDatePl(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    return isoDate.trim() || "....................";
  }

  return `${match[3]}.${match[2]}.${match[1]}`;
}

export function isBasicEmailValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isConsentReady(form: ParentalConsentFormData): boolean {
  return (
    form.parentFullName.trim().length >= 3 &&
    form.childFirstName.trim().length >= 2 &&
    isBasicEmailValid(form.childEmail) &&
    form.scopeAccountAndCourses &&
    form.understandsWithdrawal &&
    form.confirmedLegalGuardian
  );
}

function buildScopeLines(form: ParentalConsentFormData): string[] {
  const lines: string[] = [];

  if (form.scopeAccountAndCourses) {
    lines.push(
      "[X] Utworzenie bezpłatnego konta oraz korzystanie z kursów, quizów, notatek, fiszek, ścieżek rozwoju i Paszportu Kompetencji.",
    );
  }
  if (form.scopeMentoringAndTeam) {
    lines.push(
      "[X] Korzystanie z moderowanej Społeczności (profile, Feed, komentarze), programów mentoringowych oraz udział w edukacyjnych zespołach projektowych (Co-Founder Match — czat wyłącznie tekstowy, bez plików).",
    );
  }
  if (form.scopeAiMentor) {
    lines.push(
      "[X] Opcjonalnie: korzystanie z narzędzi wspomagających naukę i asystenta edukacyjnego (wyłącznie do celów edukacyjnych, bez wprowadzania danych wrażliwych).",
    );
  }

  if (lines.length === 0) {
    lines.push("[ ] Brak wybranego zakresu – zaznacz co najmniej podstawowe konto edukacyjne.");
  }

  return lines;
}

export function buildConsentDocumentText(form: ParentalConsentFormData): string {
  const parentName = form.parentFullName.trim() || "[Imię i nazwisko rodzica/opiekuna prawnego]";
  const parentEmail = form.parentEmail.trim() || "[Adres e-mail rodzica/opiekuna]";
  const childName = form.childFirstName.trim() || "[Imię dziecka]";
  const childEmail = form.childEmail.trim() || "[Adres e-mail konta dziecka]";
  const childAgeLabel = form.childAge ? `${form.childAge} lat` : "[wiek poniżej 16 lat]";
  const formattedDate = formatConsentDatePl(form.consentDate);
  const scopeBlock = buildScopeLines(form).join("\n");

  return [
    "ZGODA RODZICA / OPIEKUNA PRAWNEGO",
    "na rejestrację i przetwarzanie danych osobowych osoby poniżej 16. roku życia",
    "(art. 8 ust. 1 RODO • Ustawa o świadczeniu usług drogą elektroniczną – UŚUDE)",
    "",
    `Data: ${formattedDate}`,
    `Adresat (Administrator): Liderzy Jutra (${CONSENT_CONTACT_EMAIL})`,
    "",
    "1. DANE RODZICA / OPIEKUNA PRAWNEGO",
    `Imię i nazwisko: ${parentName}`,
    `Adres e-mail kontaktowy: ${parentEmail}`,
    "",
    "2. DANE UCZESTNIKA (OSOBY PONIŻEJ 16. ROKU ŻYCIA)",
    `Imię: ${childName}`,
    `Wiek: ${childAgeLabel}`,
    `Planowany adres e-mail konta: ${childEmail}`,
    "",
    "3. OŚWIADCZENIE O WYRAŻENIU ZGODY",
    `Ja, niżej podpisany/a ${parentName}, jako rodzic / opiekun prawny ${childName} (osoby poniżej 16. roku życia), na podstawie art. 8 ust. 1 Rozporządzenia (UE) 2016/679 (RODO) wyrażam dobrowolną zgodę na utworzenie konta na bezpłatnej platformie edukacyjnej Liderzy Jutra (liderzyjutra.com / beta.liderzyjutra.com) oraz przetwarzanie danych osobowych dziecka w poniższym zakresie:`,
    "",
    scopeBlock,
    "",
    "4. INFORMACJA O OCHRONIE DANYCH I PRAWO COFNIĘCIA ZGODY",
    "- Administrator nie wyświetla reklam, nie sprzedaje danych osobowych i hostuje infrastrukturę w Unii Europejskiej (OVHcloud).",
    `- Zgodę mogę cofnąć w dowolnym momencie bez podawania przyczyny, wysyłając wiadomość na adres: ${CONSENT_CONTACT_EMAIL}. Cofnięcie zgody nie wpływa na zgodność z prawem przetwarzania przed jej cofnięciem.`,
    `- W sprawach ochrony danych przysługują prawa wynikające z art. 15–22 RODO oraz prawo wniesienia skargi do organu nadzorczego: ${UODO_NAME}, ${UODO_ADDRESS} (${UODO_WEBSITE}).`,
    "- Szczegóły: https://beta.liderzyjutra.com/legal/polityka-prywatnosci oraz https://beta.liderzyjutra.com/legal/regulamin",
    "",
    `Podpis rodzica / opiekuna prawnego: _______________________________`,
    "(lub potwierdzenie w wiadomości e-mail wysłanej z adresu rodzica/opiekuna)",
  ].join("\n");
}

export function buildParentMailtoHref(form: ParentalConsentFormData): string {
  const childLabel = form.childFirstName.trim() || "uczestnik";
  const subject = `Zgoda rodzica/opiekuna – rejestracja poniżej 16 lat (${childLabel})`;
  const body = buildConsentDocumentText(form);
  return `mailto:${CONSENT_CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildParentShareMessage(form: ParentalConsentFormData, pageUrl?: string): string {
  const childName = form.childFirstName.trim();
  const greeting = childName ? `Cześć! To ja, ${childName}.` : "Cześć!";
  const targetUrl = pageUrl || `https://beta.liderzyjutra.com${PARENTAL_CONSENT_ROUTE}`;

  return [
    `${greeting} Chciałbym/chciałabym dołączyć do bezpłatnej platformy edukacyjnej Liderzy Jutra (kursy, notatki/fiszki, moderowana Społeczność oraz edukacyjne projekty zespołowe Co-Founder Match).`,
    "Ponieważ nie mam jeszcze ukończonych 16 lat, w Polsce zgodnie z art. 8 RODO potrzebna jest zgoda rodzica lub opiekuna prawnego.",
    "",
    `Tutaj możesz przeczytać informacje „Dla Rodzica i Nauczyciela” i w minutę wygenerować gotową zgodę e-mail / PDF:`,
    targetUrl,
    "",
    "Platforma jest bezpłatna, bez reklam i ma serwery w UE (OVHcloud). Zgodę można cofnąć w dowolnym momencie mailem na kontakt@liderzyjutra.com.",
  ].join("\n");
}

export function buildWhatsAppShareHref(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function buildSmsShareHref(message: string): string {
  return `sms:?body=${encodeURIComponent(message)}`;
}
