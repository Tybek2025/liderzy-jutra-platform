import { Link } from "@remix-run/react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Lock,
  Mail,
  MessageCircle,
  Printer,
  RotateCcw,
  Send,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { PlatformLogo } from "~/components/PlatformLogo";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Checkbox } from "~/components/ui/checkbox";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { cn } from "~/lib/utils";
import { setPageTitle } from "~/utils/setPageTitle";

import { ParentTeacherTrustSheet } from "./components/ParentTeacherTrustSheet";
import {
  buildConsentDocumentText,
  buildParentMailtoHref,
  buildParentShareMessage,
  buildSmsShareHref,
  buildWhatsAppShareHref,
  CONSENT_CONTACT_EMAIL,
  createDefaultConsentForm,
  formatConsentDatePl,
  isConsentReady,
  UODO_ADDRESS,
  UODO_NAME,
} from "./parentalConsent.utils";

import type { MinorAgeOption, ParentalConsentFormData } from "./parentalConsent.utils";
import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.parentalConsent");

type ActiveActionTab = "share" | "email" | "print";

const AGE_OPTIONS: Array<{ value: Exclude<MinorAgeOption, "">; label: string }> = [
  { value: "13", label: "13 lat" },
  { value: "14", label: "14 lat" },
  { value: "15", label: "15 lat" },
];

export default function ParentalConsentPage() {
  const { t } = useTranslation();

  // Strictly ephemeral React state (Privacy by Design, Art. 25 RODO):
  // zero client persistence and zero network calls for child or parent PII.
  const [form, setForm] = useState<ParentalConsentFormData>(() => createDefaultConsentForm());
  const [activeTab, setActiveTab] = useState<ActiveActionTab>("share");
  const [copiedState, setCopiedState] = useState<"message" | "document" | null>(null);

  const consentText = useMemo(() => buildConsentDocumentText(form), [form]);
  const mailtoHref = useMemo(() => buildParentMailtoHref(form), [form]);
  const shareMessage = useMemo(() => buildParentShareMessage(form), [form]);
  const whatsappHref = useMemo(() => buildWhatsAppShareHref(shareMessage), [shareMessage]);
  const smsHref = useMemo(() => buildSmsShareHref(shareMessage), [shareMessage]);
  const ready = useMemo(() => isConsentReady(form), [form]);

  const updateField = <K extends keyof ParentalConsentFormData>(
    key: K,
    value: ParentalConsentFormData[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setForm(createDefaultConsentForm());
    setCopiedState(null);
  };

  const handleCopy = async (text: string, kind: "message" | "document") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedState(kind);
      window.setTimeout(() => {
        setCopiedState((current) => (current === kind ? null : current));
      }, 2400);
    } catch {
      setCopiedState(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#FAF6FA] text-[#2E1C2E] print:min-h-0 print:bg-white">
      <header
        className="relative overflow-hidden text-white print:hidden"
        style={{
          background:
            "radial-gradient(circle at 84% 20%, rgba(255, 166, 204, 0.25) 0%, transparent 42%), radial-gradient(circle at 14% 84%, rgba(108, 92, 255, 0.35) 0%, transparent 48%), linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
        }}
      >
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/auth/login"
              className="inline-flex min-w-[140px] items-center justify-center rounded-xl bg-white px-3.5 py-2 shadow-sm transition hover:bg-[#FAF6FA]"
            >
              <PlatformLogo className="h-9 w-auto shrink-0" />
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                asChild
                variant="outline-inverse"
                size="sm"
                className="border-white/30 bg-white/10 normal-case tracking-normal text-white hover:bg-white/20"
              >
                <Link to="/legal/regulamin#par-2">
                  <FileText className="mr-1.5 size-4" />
                  § 2 Regulaminu
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="bg-white normal-case tracking-normal text-[#2E1C2E] hover:bg-[#FAF6FA]"
              >
                <Link to="/auth/register">
                  <ArrowLeft className="mr-1.5 size-4" />
                  Wróć do rejestracji
                </Link>
              </Button>
            </div>
          </div>

          <div className="mt-8 max-w-3xl">
            <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 backdrop-blur-sm">
                <ShieldCheck className="size-3.5 text-[#FFA6CC]" />
                Art. 8 &amp; Art. 25 RODO
              </span>
              <span className="inline-flex items-center rounded-full border border-[#FFA6CC]/40 bg-[#FFA6CC]/20 px-3 py-1 text-[#FFE8F2]">
                Dla uczestników 13–15 lat
              </span>
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-white/90">
                Gotowe w 60 sekund
              </span>
            </div>
            <h1 className="font-gothic text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Generator Zgody Rodzica &lt;16 i Strefa Zaufania
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85 sm:text-base">
              W Polsce osoba poniżej 16 lat może korzystać z platform edukacyjnych za zgodą rodzica
              lub opiekuna prawnego. Wybierz najwygodniejszą ścieżkę: wyślij prośbę przez
              WhatsApp/SMS, otwórz gotowego maila albo wydrukuj 1-stronicowy dokument PDF.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:px-8 print:max-w-none print:space-y-0 print:p-0">
        <div
          role="note"
          data-testid="parental-consent-privacy-badge"
          className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#168563]/30 bg-[#E6FBF5] px-5 py-4 text-[#0E4637] sm:flex-row sm:items-center print:hidden"
        >
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#168563] text-white">
              <Lock className="size-4" />
            </div>
            <div className="text-xs leading-5 sm:text-sm">
              <p className="font-bold">Privacy by Design (art. 25 RODO)</p>
              <p>
                Twoje dane nie są nigdzie zapisywane — dokument powstaje wyłącznie w Twojej
                przeglądarce.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            data-testid="parental-consent-reset"
            className="shrink-0 border-[#168563]/40 bg-white normal-case tracking-normal text-[#0E4637] hover:bg-[#D6F5E5]"
          >
            <RotateCcw className="mr-1.5 size-3.5" />
            Wyczyść formularz
          </Button>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] print:block">
          <Card className="border-[#2E1C2E]/10 bg-white shadow-sm print:hidden">
            <div className="border-b border-[#2E1C2E]/10 bg-[#FAF6FA]/80 px-6 py-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6C5CFF]">
                Krok 1 z 2
              </p>
              <h2 className="text-lg font-bold text-[#2E1C2E]">Uzupełnij dane do zgody</h2>
              <p className="mt-0.5 text-xs text-[#2E1C2E]/70">
                Pola uzupełniają podgląd w czasie rzeczywistym — nic nie jest wysyłane automatycznie.
              </p>
            </div>
            <CardContent className="space-y-5 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="consent-parent-name">Imię i nazwisko rodzica / opiekuna *</Label>
                  <Input
                    id="consent-parent-name"
                    type="text"
                    value={form.parentFullName}
                    onChange={(event) => updateField("parentFullName", event.target.value)}
                    placeholder="np. Anna Nowak"
                    autoComplete="off"
                    data-testid="consent-parent-name"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="consent-parent-email">Adres e-mail rodzica / opiekuna</Label>
                  <Input
                    id="consent-parent-email"
                    type="email"
                    value={form.parentEmail}
                    onChange={(event) => updateField("parentEmail", event.target.value)}
                    placeholder="np. anna.nowak@poczta.pl"
                    autoComplete="off"
                    data-testid="consent-parent-email"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="consent-child-name">Imię uczestnika (dziecka) *</Label>
                  <Input
                    id="consent-child-name"
                    type="text"
                    value={form.childFirstName}
                    onChange={(event) => updateField("childFirstName", event.target.value)}
                    placeholder="np. Maja"
                    autoComplete="off"
                    data-testid="consent-child-name"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="consent-date">Data dokumentu</Label>
                  <Input
                    id="consent-date"
                    type="date"
                    value={form.consentDate}
                    onChange={(event) => updateField("consentDate", event.target.value)}
                    data-testid="consent-date"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="consent-child-email">
                    Planowany adres e-mail konta dziecka *
                  </Label>
                  <Input
                    id="consent-child-email"
                    type="email"
                    value={form.childEmail}
                    onChange={(event) => updateField("childEmail", event.target.value)}
                    placeholder="np. maja@szkola.pl"
                    autoComplete="off"
                    data-testid="consent-child-email"
                  />
                </div>
              </div>

              <fieldset className="space-y-2">
                <legend className="text-sm font-medium leading-none text-[#2E1C2E]">
                  Wiek uczestnika
                </legend>
                <div className="flex flex-wrap gap-2 pt-1">
                  {AGE_OPTIONS.map((option) => {
                    const selected = form.childAge === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => updateField("childAge", selected ? "" : option.value)}
                        aria-pressed={selected}
                        className={cn(
                          "rounded-full border px-4 py-1.5 text-xs font-semibold transition",
                          selected
                            ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                            : "border-[#2E1C2E]/15 bg-white text-[#2E1C2E]/80 hover:border-[#6C5CFF]/50",
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="space-y-3 rounded-xl border border-[#2E1C2E]/10 bg-[#FAF6FA] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#2E1C2E]/70">
                  Zakres zgody
                </p>

                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id="scope-account"
                    checked={form.scopeAccountAndCourses}
                    onCheckedChange={(checked) =>
                      updateField("scopeAccountAndCourses", checked === true)
                    }
                    className="mt-0.5"
                  />
                  <Label
                    htmlFor="scope-account"
                    className="cursor-pointer text-xs font-medium leading-5 text-[#2E1C2E]"
                  >
                    Bezpłatne konto, kursy, quizy, notatki/fiszki i Paszport Kompetencji (wymagane)
                  </Label>
                </div>

                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id="scope-mentoring"
                    checked={form.scopeMentoringAndTeam}
                    onCheckedChange={(checked) =>
                      updateField("scopeMentoringAndTeam", checked === true)
                    }
                    className="mt-0.5"
                  />
                  <Label
                    htmlFor="scope-mentoring"
                    className="cursor-pointer text-xs font-medium leading-5 text-[#2E1C2E]"
                  >
                    Moderowana Społeczność, mentoring i edukacyjne zespoły projektowe (Co-Founder Match)
                  </Label>
                </div>

                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id="scope-ai"
                    checked={form.scopeAiMentor}
                    onCheckedChange={(checked) => updateField("scopeAiMentor", checked === true)}
                    className="mt-0.5"
                  />
                  <Label
                    htmlFor="scope-ai"
                    className="cursor-pointer text-xs font-medium leading-5 text-[#2E1C2E]"
                  >
                    Opcjonalnie: dodatkowe narzędzia wspierające naukę (bez wprowadzania danych wrażliwych)
                  </Label>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-[#6C5CFF]/25 bg-[#F7F5FF] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6C5CFF]">
                  Potwierdzenia rodzica / opiekuna
                </p>

                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id="confirm-guardian"
                    checked={form.confirmedLegalGuardian}
                    onCheckedChange={(checked) =>
                      updateField("confirmedLegalGuardian", checked === true)
                    }
                    className="mt-0.5"
                  />
                  <Label
                    htmlFor="confirm-guardian"
                    className="cursor-pointer text-xs font-medium leading-5 text-[#2E1C2E]"
                  >
                    Potwierdzam, że jestem rodzicem lub opiekunem prawnym uczestnika.
                  </Label>
                </div>

                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id="confirm-withdrawal"
                    checked={form.understandsWithdrawal}
                    onCheckedChange={(checked) =>
                      updateField("understandsWithdrawal", checked === true)
                    }
                    className="mt-0.5"
                  />
                  <Label
                    htmlFor="confirm-withdrawal"
                    className="cursor-pointer text-xs font-medium leading-5 text-[#2E1C2E]"
                  >
                    Rozumiem, że zgodę mogę cofnąć w dowolnym momencie, pisząc na{" "}
                    <span className="font-semibold text-[#6C5CFF]">{CONSENT_CONTACT_EMAIL}</span>.
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-5">
            <Card className="border-[#2E1C2E]/10 bg-white shadow-sm print:hidden">
              <div className="border-b border-[#2E1C2E]/10 bg-[#FAF6FA]/80 px-6 py-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6C5CFF]">
                  Krok 2 z 2
                </p>
                <h2 className="text-lg font-bold text-[#2E1C2E]">Wybierz sposób przekazania</h2>
                <div
                  role="tablist"
                  aria-label={t("legal.parentalConsent.tabsAria", {
                    defaultValue: "Sposób przekazania zgody rodzica",
                  })}
                  className="mt-3 grid grid-cols-3 gap-2"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "share"}
                    onClick={() => setActiveTab("share")}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-semibold transition",
                      activeTab === "share"
                        ? "border-[#6C5CFF] bg-[#6C5CFF] text-white shadow-sm"
                        : "border-[#2E1C2E]/15 bg-white text-[#2E1C2E]/80 hover:border-[#6C5CFF]/40",
                    )}
                  >
                    <MessageCircle className="size-3.5 shrink-0" />
                    <span className="truncate">Rodzicowi</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "email"}
                    onClick={() => setActiveTab("email")}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-semibold transition",
                      activeTab === "email"
                        ? "border-[#6C5CFF] bg-[#6C5CFF] text-white shadow-sm"
                        : "border-[#2E1C2E]/15 bg-white text-[#2E1C2E]/80 hover:border-[#6C5CFF]/40",
                    )}
                  >
                    <Mail className="size-3.5 shrink-0" />
                    <span className="truncate">E-mail zgody</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "print"}
                    onClick={() => setActiveTab("print")}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-semibold transition",
                      activeTab === "print"
                        ? "border-[#6C5CFF] bg-[#6C5CFF] text-white shadow-sm"
                        : "border-[#2E1C2E]/15 bg-white text-[#2E1C2E]/80 hover:border-[#6C5CFF]/40",
                    )}
                  >
                    <Printer className="size-3.5 shrink-0" />
                    <span className="truncate">Drukuj / PDF</span>
                  </button>
                </div>
              </div>

              <CardContent className="p-6">
                {activeTab === "share" && (
                  <div className="space-y-4">
                    <p className="text-xs leading-5 text-[#2E1C2E]/80">
                      Nie masz drukarki? Wyślij krótką, zrozumiałą prośbę do rodzica na telefon —
                      rodzic zobaczy wszystkie zasady bezpieczeństwa i potwierdzi zgodę e-mailem.
                    </p>
                    <pre className="whitespace-pre-wrap rounded-xl border border-[#2E1C2E]/10 bg-[#FAF6FA] p-4 font-sans text-xs leading-5 text-[#2E1C2E]/90">
                      {shareMessage}
                    </pre>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        asChild
                        size="sm"
                        className="bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5847E8]"
                      >
                        <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                          <MessageCircle className="mr-1.5 size-4" />
                          WhatsApp
                        </a>
                      </Button>
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="normal-case tracking-normal"
                      >
                        <a href={smsHref}>
                          <Smartphone className="mr-1.5 size-4" />
                          SMS
                        </a>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopy(shareMessage, "message")}
                        className="normal-case tracking-normal"
                      >
                        {copiedState === "message" ? (
                          <Check className="mr-1.5 size-4 text-[#168563]" />
                        ) : (
                          <Copy className="mr-1.5 size-4" />
                        )}
                        {copiedState === "message" ? "Skopiowano!" : "Kopiuj wiadomość"}
                      </Button>
                    </div>
                  </div>
                )}

                {activeTab === "email" && (
                  <div className="space-y-4">
                    {ready ? (
                      <div className="flex items-center gap-2 rounded-xl border border-[#168563]/30 bg-[#E6FBF5] px-3.5 py-2.5 text-xs font-semibold text-[#0E4637]">
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>Dokument jest gotowy do wysłania z adresu rodzica/opiekuna.</span>
                      </div>
                    ) : (
                      <p className="rounded-xl border border-[#FFA6CC]/50 bg-[#FFF5F9] px-3.5 py-2.5 text-xs leading-5 text-[#2E1C2E]/85">
                        Uzupełnij imię i nazwisko opiekuna, imię oraz e-mail dziecka i zaznacz
                        wymagane potwierdzenia w Kroku 1, aby dokument był kompletny.
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <Button
                        asChild
                        size="sm"
                        className="bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5847E8]"
                      >
                        <a href={mailtoHref} data-testid="consent-mailto-link">
                          <Send className="mr-1.5 size-4" />
                          Otwórz gotowego maila
                        </a>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopy(consentText, "document")}
                        className="normal-case tracking-normal"
                      >
                        {copiedState === "document" ? (
                          <Check className="mr-1.5 size-4 text-[#168563]" />
                        ) : (
                          <Copy className="mr-1.5 size-4" />
                        )}
                        {copiedState === "document" ? "Skopiowano treść!" : "Kopiuj treść zgody"}
                      </Button>
                    </div>
                  </div>
                )}

                {activeTab === "print" && (
                  <div className="space-y-4">
                    <p className="text-xs leading-5 text-[#2E1C2E]/80">
                      Kliknij poniżej, aby wydrukować 1-stronicową zgodę lub zapisać ją jako PDF
                      (wybierz „Zapisz jako PDF” w oknie drukowania). Skan lub zdjęcie podpisanej
                      zgody rodzic może wysłać na <strong>{CONSENT_CONTACT_EMAIL}</strong>.
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      onClick={handlePrint}
                      data-testid="consent-print-button"
                      className="bg-[#2E1C2E] normal-case tracking-normal text-white hover:bg-[#3A2046]"
                    >
                      <Printer className="mr-1.5 size-4" />
                      Drukuj / Zapisz PDF
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <article
              data-testid="consent-document-preview"
              className="rounded-2xl border border-[#2E1C2E]/15 bg-white p-6 shadow-sm sm:p-8 print:rounded-none print:border-0 print:p-6 print:shadow-none"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#2E1C2E]/15 pb-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#6C5CFF]">
                    Platforma Edukacyjna Liderzy Jutra
                  </p>
                  <h3 className="mt-1 text-lg font-bold leading-snug text-[#2E1C2E]">
                    Zgoda rodzica / opiekuna prawnego (&lt;16 lat)
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#2E1C2E]/65">
                    Art. 8 ust. 1 RODO • Ustawa o świadczeniu usług drogą elektroniczną (UŚUDE)
                  </p>
                </div>
                <div className="hidden shrink-0 rounded-xl bg-[#FAF6FA] px-3 py-1.5 print:block">
                  <PlatformLogo className="h-7 w-auto" />
                </div>
              </div>

              <div className="mt-4 space-y-4 text-xs leading-6 text-[#2E1C2E]/90">
                <div className="grid gap-2 rounded-xl bg-[#FAF6FA] p-3.5 sm:grid-cols-2 print:border print:border-[#2E1C2E]/15 print:bg-white">
                  <p>
                    <span className="font-semibold">Data:</span>{" "}
                    {formatConsentDatePl(form.consentDate)}
                  </p>
                  <p>
                    <span className="font-semibold">Adresat:</span> {CONSENT_CONTACT_EMAIL}
                  </p>
                  <p>
                    <span className="font-semibold">Opiekun prawny:</span>{" "}
                    {form.parentFullName.trim() || "................................"}
                  </p>
                  <p>
                    <span className="font-semibold">E-mail opiekuna:</span>{" "}
                    {form.parentEmail.trim() || "................................"}
                  </p>
                  <p>
                    <span className="font-semibold">Imię dziecka:</span>{" "}
                    {form.childFirstName.trim() || "................................"}
                    {form.childAge ? ` (${form.childAge} lat)` : ""}
                  </p>
                  <p>
                    <span className="font-semibold">E-mail konta dziecka:</span>{" "}
                    {form.childEmail.trim() || "................................"}
                  </p>
                </div>

                <p>
                  Wyrażam dobrowolną zgodę na założenie bezpłatnego konta dla mojego dziecka (osoby
                  poniżej 16. roku życia) na platformie edukacyjnej <strong>Liderzy Jutra</strong>{" "}
                  oraz przetwarzanie jego danych osobowych w zakresie:
                </p>

                <ul className="space-y-1.5 pl-1">
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-[#6C5CFF]">
                      {form.scopeAccountAndCourses ? "☑" : "☐"}
                    </span>
                    <span>
                      Utworzenie bezpłatnego konta oraz korzystanie z kursów, quizów, notatek,
                      fiszek, ścieżek rozwoju i Paszportu Kompetencji.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-[#6C5CFF]">
                      {form.scopeMentoringAndTeam ? "☑" : "☐"}
                    </span>
                    <span>
                      Korzystanie z moderowanej Społeczności, programów mentoringowych oraz udział w
                      edukacyjnych zespołach projektowych (Co-Founder Match — czat wyłącznie
                      tekstowy).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-[#6C5CFF]">
                      {form.scopeAiMentor ? "☑" : "☐"}
                    </span>
                    <span>
                      Opcjonalnie: korzystanie z narzędzi wspierających naukę (bez wprowadzania
                      danych wrażliwych).
                    </span>
                  </li>
                </ul>

                <div className="rounded-xl border border-[#2E1C2E]/10 bg-[#FAF6FA]/60 p-3 text-[11px] leading-5 text-[#2E1C2E]/80 print:bg-white">
                  Administrator nie wyświetla reklam, nie sprzedaje danych i hostuje platformę w UE
                  (OVHcloud). Zgodę można cofnąć w każdym momencie wiadomością na{" "}
                  <strong>{CONSENT_CONTACT_EMAIL}</strong>. Organ nadzorczy: {UODO_NAME},{" "}
                  {UODO_ADDRESS} (uodo.gov.pl).
                </div>

                <div className="grid gap-6 pt-6 sm:grid-cols-2">
                  <div>
                    <div className="h-8 border-b border-dashed border-[#2E1C2E]/40" />
                    <p className="mt-1 text-[10px] text-[#2E1C2E]/65">
                      Miejscowość i data złożenia oświadczenia
                    </p>
                  </div>
                  <div>
                    <div className="h-8 border-b border-dashed border-[#2E1C2E]/40" />
                    <p className="mt-1 text-[10px] text-[#2E1C2E]/65">
                      Czytelny podpis rodzica / opiekuna prawnego
                    </p>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>

        <ParentTeacherTrustSheet />
      </main>
    </div>
  );
}
