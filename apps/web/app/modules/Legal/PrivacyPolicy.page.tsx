import { Link } from "@remix-run/react";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  Cookie,
  Database,
  FileText,
  Lock,
  Mail,
  RefreshCw,
  Scale,
  Server,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { PlatformLogo } from "~/components/PlatformLogo";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";

import { COOKIE_CONSENT_RESET_EVENT, COOKIE_CONSENT_STORAGE_KEY } from "./CookieConsentBanner";

import type { MetaFunction } from "@remix-run/react";
import type { ReactNode } from "react";

export const meta: MetaFunction = () => [
  { title: "Polityka Prywatności i Plików Cookies (RODO) – Liderzy Jutra" },
];

const CONTACT_EMAIL = "kontakt@liderzyjutra.com";

interface TocItem {
  id: string;
  number: string;
  title: string;
}

const TOC_ITEMS: TocItem[] = [
  { id: "administrator", number: "1.", title: "Administrator danych i kontakt" },
  { id: "cele-podstawy", number: "2.", title: "Zakres, cele i podstawy prawne" },
  { id: "wiek-16", number: "3.", title: "Ochrona młodzieży i wymóg 16 lat" },
  { id: "okresy", number: "4.", title: "Okres przechowywania danych" },
  { id: "odbiorcy", number: "5.", title: "Odbiorcy danych i serwisy zewnętrzne" },
  { id: "prawa-rodo", number: "6.", title: "Twoje prawa RODO i skarga do UODO" },
  { id: "bezpieczenstwo", number: "7.", title: "Bezpieczeństwo danych" },
  { id: "cookies", number: "8.", title: "Pliki cookies i pamięć lokalna" },
];

interface DataProcessingRow {
  purpose: string;
  categories: string;
  legalBasis: string;
}

const PROCESSING_ROWS: DataProcessingRow[] = [
  {
    purpose: "Rejestracja i prowadzenie Konta Użytkownika",
    categories:
      "Imię, nazwisko, adres e-mail, skrót hasła, potwierdzenie wieku 16+, znacznik czasu akceptacji Regulaminu",
    legalBasis: "Art. 6 ust. 1 lit. b RODO (niezbędność do wykonania umowy)",
  },
  {
    purpose: "Realizacja kursów, quizów, certyfikatów i programów mentoringowych",
    categories:
      "Postępy nauki, wyniki quizów, przesłane zadania, aktywność na forum i w grupach projektowych",
    legalBasis: "Art. 6 ust. 1 lit. b RODO",
  },
  {
    purpose: "Profil społecznościowy, Feed, komentarze, zdjęcia i Wizytówka Trasy 2027",
    categories:
      "Bio, umiejętności, opcjonalnie miasto i szkoła, treść postów i komentarzy, dodane zdjęcia oraz wygenerowana Wizytówka Trasy 2027. Widoczne wyłącznie dla zalogowanych użytkowników platformy, bez ujawniania adresu e-mail i telefonu",
    legalBasis: "Art. 6 ust. 1 lit. b RODO",
  },
  {
    purpose: "Notatnik do kursów, fiszki i postępy nauki",
    categories:
      "Notatki do lekcji, fiszki, poziom opanowania materiału i postępy nauki. Prywatne — widoczne wyłącznie dla właściciela konta",
    legalBasis: "Art. 6 ust. 1 lit. b RODO",
  },
  {
    purpose: "Pytania do twórców kursów",
    categories:
      "Treść pytania i kontekst lekcji. Pytania są przekazywane twórcom wyłącznie w formie zanonimizowanej, bez danych identyfikujących ucznia",
    legalBasis: "Art. 6 ust. 1 lit. b i f RODO (uzasadniony interes: jakość kursów)",
  },
  {
    purpose:
      "Co-Founder Match (ogłoszenia projektów edukacyjnych i tekstowy czat zespołu)",
    categories:
      "Treść ogłoszeń projektowych, zgłoszenia do zespołów, wiadomości tekstowego czatu zespołu (bez plików) oraz zgłoszenia moderacyjne",
    legalBasis:
      "Art. 6 ust. 1 lit. b i f RODO (uzasadniony interes: bezpieczeństwo i moderacja)",
  },
  {
    purpose: "Anonimowe badanie naukowe Trasy 2027 (Uniwersytet Civitas)",
    categories:
      "Odpowiedzi ankietowe bez danych osobowych — w 100% odseparowane od konta użytkownika, w bazie ankiet nie przechowujemy żadnych danych identyfikujących",
    legalBasis: "Art. 25 RODO (privacy by design — brak danych osobowych)",
  },
  {
    purpose: "Obowiązki prawne, rozliczalność RODO i rozpatrywanie reklamacji",
    categories: "Historia zgód i oświadczeń, korespondencja reklamacyjna i wnioski RODO",
    legalBasis: "Art. 6 ust. 1 lit. c RODO (obowiązek prawny administratora)",
  },
  {
    purpose: "Bezpieczeństwo IT, logi systemowe i zapobieganie nadużyciom",
    categories: "Adres IP, logi uwierzytelniania, typ przeglądarki, znaczniki zdarzeń technicznych",
    legalBasis: "Art. 6 ust. 1 lit. f RODO (prawnie uzasadniony interes)",
  },
  {
    purpose: "Opcjonalna analityka i komunikacja informacyjna",
    categories: "Anonimizowane lub pseudonimizowane dane o sposobie korzystania z serwisu",
    legalBasis: "Art. 6 ust. 1 lit. a RODO (dobrowolna, odwoływalna zgoda)",
  },
];

interface RodoRight {
  article: string;
  title: string;
  description: string;
}

const RODO_RIGHTS: RodoRight[] = [
  {
    article: "Art. 15 RODO",
    title: "Prawo dostępu",
    description: "Możesz uzyskać informację, czy przetwarzamy Twoje dane oraz otrzymać ich kopię.",
  },
  {
    article: "Art. 16 RODO",
    title: "Prawo do sprostowania",
    description: "Możesz poprawić lub uzupełnić nieprawidłowe albo niekompletne dane osobowe.",
  },
  {
    article: "Art. 17 RODO",
    title: "Prawo do usunięcia",
    description:
      "„Prawo do bycia zapomnianym” – możesz żądać usunięcia swoich danych, gdy nie są już potrzebne lub cofnąłeś/aś zgodę.",
  },
  {
    article: "Art. 18 RODO",
    title: "Prawo do ograniczenia",
    description: "Możesz zażądać czasowego wstrzymania przetwarzania określonych danych.",
  },
  {
    article: "Art. 20 RODO",
    title: "Prawo do przenoszenia",
    description:
      "Możesz otrzymać swoje dane w ustrukturyzowanym formacie nadającym się do odczytu maszynowego.",
  },
  {
    article: "Art. 21 RODO",
    title: "Prawo do sprzeciwu",
    description:
      "Możesz wnieść sprzeciw wobec przetwarzania opartego na prawnie uzasadnionym interesie.",
  },
  {
    article: "Art. 7 ust. 3",
    title: "Cofnięcie zgody",
    description:
      "W dowolnym momencie możesz cofnąć udzieloną zgodę bez wpływu na zgodność wcześniejszego przetwarzania.",
  },
  {
    article: "Art. 22 RODO",
    title: "Brak zautomatyzowanych decyzji",
    description:
      "Nie podejmujemy wobec Ciebie decyzji wywołujących skutki prawne wyłącznie w sposób zautomatyzowany.",
  },
];

interface SectionCardProps {
  id: string;
  number: string;
  heading: string;
  icon: ReactNode;
  accent?: boolean;
  children: ReactNode;
}

function SectionCard({ id, number, heading, icon, accent = false, children }: SectionCardProps) {
  return (
    <Card
      id={id}
      className={
        accent
          ? "scroll-mt-8 overflow-hidden border-[#6C5CFF]/35 bg-white shadow-sm ring-1 ring-[#FFA6CC]/30"
          : "scroll-mt-8 overflow-hidden border-[#2E1C2E]/10 bg-white shadow-sm"
      }
    >
      <div
        className={
          accent
            ? "flex items-center gap-3 border-b border-[#6C5CFF]/15 bg-gradient-to-r from-[#F7F5FF] via-white to-[#FFF5F9] px-6 py-4"
            : "flex items-center gap-3 border-b border-[#2E1C2E]/10 bg-[#FAF6FA]/80 px-6 py-4"
        }
      >
        <div
          className={
            accent
              ? "flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#6C5CFF] text-white shadow-sm"
              : "flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#2E1C2E]/5 text-[#6C5CFF]"
          }
        >
          {icon}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6C5CFF]">
            Rozdział {number}
          </p>
          <h2 className="text-lg font-semibold leading-snug text-[#2E1C2E]">{heading}</h2>
        </div>
      </div>
      <CardContent className="space-y-4 p-6 text-sm leading-7 text-[#2E1C2E]/85">
        {children}
      </CardContent>
    </Card>
  );
}

export default function PrivacyPolicyPage() {
  const { t } = useTranslation();
  const [cookieResetDone, setCookieResetDone] = useState(false);

  const handleResetCookieConsent = () => {
    try {
      window.localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_RESET_EVENT));
      setCookieResetDone(true);
    } catch {
      setCookieResetDone(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6FA] text-[#2E1C2E]">
      <header
        className="relative overflow-hidden text-white"
        style={{
          background:
            "radial-gradient(circle at 82% 22%, rgba(255, 166, 204, 0.25) 0%, transparent 42%), radial-gradient(circle at 15% 82%, rgba(108, 92, 255, 0.35) 0%, transparent 48%), linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
        }}
      >
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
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
                <Link to="/legal/regulamin">
                  <FileText className="mr-1.5 size-4" />
                  Regulamin Platformy
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="bg-white normal-case tracking-normal text-[#2E1C2E] hover:bg-[#FAF6FA]"
              >
                <Link to="/auth/login">
                  <ArrowLeft className="mr-1.5 size-4" />
                  Wróć do logowania
                </Link>
              </Button>
            </div>
          </div>

          <div className="mt-8 max-w-3xl">
            <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 backdrop-blur-sm">
                <ShieldCheck className="size-3.5 text-[#FFA6CC]" />
                Ochrona danych • RODO (UE) 2016/679
              </span>
              <span className="inline-flex items-center rounded-full border border-[#FFA6CC]/40 bg-[#FFA6CC]/20 px-3 py-1 text-[#FFE8F2]">
                Wiek 16+ (art. 8 RODO)
              </span>
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-white/90">
                Hosting w UE (OVHcloud)
              </span>
            </div>
            <h1 className="font-gothic text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Polityka Prywatności i Plików Cookies (RODO)
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85 sm:text-base">
              Dbamy o bezpieczeństwo i przejrzystość przetwarzania Twoich danych na platformie
              Liderzy Jutra. Poniżej znajdziesz jasne informacje o tym, jakie dane zbieramy,
              dlaczego to robimy oraz jak możesz realizować swoje prawa.
            </p>
            <p className="mt-4 text-xs text-white/70">
              Wersja 2.0 • Obowiązuje od 2026 r. • Kontakt ws. danych osobowych:{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-medium text-[#FFA6CC] underline underline-offset-2 hover:text-white"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[270px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <Card className="border-[#2E1C2E]/10 bg-white shadow-sm">
              <CardContent className="p-5">
                <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#2E1C2E]/60">
                  Spis treści
                </h2>
                <nav
                  aria-label={t("legal.privacy.tocAria", {
                    defaultValue: "Spis treści polityki prywatności",
                  })}
                  className="space-y-1"
                >
                  {TOC_ITEMS.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="group flex items-start gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#2E1C2E]/80 transition hover:bg-[#FAF6FA] hover:text-[#6C5CFF]"
                    >
                      <span className="shrink-0 font-bold text-[#6C5CFF]">{item.number}</span>
                      <span className="flex-1 leading-snug">{item.title}</span>
                      <ChevronRight className="mt-0.5 size-3.5 shrink-0 opacity-0 transition group-hover:opacity-100" />
                    </a>
                  ))}
                </nav>
                <div className="mt-5 rounded-xl border border-[#6C5CFF]/25 bg-[#F7F5FF] p-3.5 text-xs leading-5 text-[#2E1C2E]/85">
                  <p className="font-semibold text-[#2E1C2E]">Szybki kontakt RODO</p>
                  <p className="mt-1">
                    Wnioski o dostęp, zmianę lub usunięcie danych kieruj na:{" "}
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="font-medium text-[#6C5CFF] underline underline-offset-2"
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </p>
                </div>
              </CardContent>
            </Card>
          </aside>

          <div className="space-y-6">
            <SectionCard
              id="administrator"
              number="1"
              heading="Administrator danych osobowych i kontakt"
              icon={<ShieldCheck className="size-5" />}
            >
              <p>
                Administratorem Twoich danych osobowych przetwarzanych w związku z korzystaniem z
                platformy edukacyjnej <strong>Liderzy Jutra</strong> (liderzyjutra.com oraz
                subdomeny platformy) jest zespół i organizator inicjatywy{" "}
                <strong>Liderzy Jutra</strong>.
              </p>
              <p>
                We wszystkich sprawach związanych z ochroną danych osobowych, w tym realizacją praw
                wynikających z RODO lub wyrażeniem zgody rodzica/opiekuna prawnego, możesz
                skontaktować się bezpośrednio pod adresem:{" "}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="font-medium text-[#6C5CFF] underline underline-offset-2"
                >
                  {CONTACT_EMAIL}
                </a>
                .
              </p>
            </SectionCard>

            <SectionCard
              id="cele-podstawy"
              number="2"
              heading="Kategorie danych, cele i podstawy prawne przetwarzania"
              icon={<Database className="size-5" />}
            >
              <p>
                Przetwarzamy wyłącznie dane niezbędne do działania platformy edukacyjnej oraz
                realizacji celów określonych w poniższej tabeli:
              </p>
              <div className="overflow-x-auto rounded-xl border border-[#2E1C2E]/10">
                <table className="w-full min-w-[560px] border-collapse text-left text-xs leading-5">
                  <thead>
                    <tr className="bg-[#2E1C2E] text-white">
                      <th className="px-4 py-3 font-semibold">Cel przetwarzania</th>
                      <th className="px-4 py-3 font-semibold">Kategorie danych</th>
                      <th className="px-4 py-3 font-semibold">Podstawa prawna</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2E1C2E]/10">
                    {PROCESSING_ROWS.map((row) => (
                      <tr key={row.purpose} className="bg-white even:bg-[#FAF6FA]/60">
                        <td className="px-4 py-3 font-medium text-[#2E1C2E]">{row.purpose}</td>
                        <td className="px-4 py-3 text-[#2E1C2E]/80">{row.categories}</td>
                        <td className="px-4 py-3 text-[#2E1C2E]/85">{row.legalBasis}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-[#2E1C2E]/70">
                Podanie danych przy rejestracji jest dobrowolne, lecz niezbędne do założenia Konta i
                korzystania z kursów oraz programów mentoringowych.
              </p>
            </SectionCard>

            <SectionCard
              id="wiek-16"
              number="3"
              heading="Szczególna ochrona osób młodych i wymóg 16 lat (art. 8 RODO)"
              icon={<UserCheck className="size-5" />}
              accent
            >
              <p>
                Platforma Liderzy Jutra kierowana jest również do ambitnych młodych ludzi. Zgodnie
                z <strong>art. 8 RODO</strong> w Polsce granicą wieku umożliwiającą samodzielne
                wyrażenie ważnej zgody na przetwarzanie danych osobowych w usługach online jest{" "}
                <strong>ukończenie 16 lat</strong>.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  W formularzu rejestracji wymagamy wyraźnego potwierdzenia ukończenia 16. roku
                  życia oraz zapoznania się z Regulaminem i niniejszą Polityką Prywatności.
                </li>
                <li>
                  <strong>Użytkownicy poniżej 16 lat</strong> mogą korzystać z Platformy wyłącznie
                  za zgodą rodzica lub opiekuna prawnego, przesłaną na adres{" "}
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-medium text-[#6C5CFF] underline underline-offset-2"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  . Przetwarzamy wtedy dane opiekuna wyłącznie w celu potwierdzenia i udokumentowania
                  udzielonej zgody.
                </li>
                <li>
                  Nie kierujemy do osób młodych profilowanych reklam ani nie sprzedajemy ich danych
                  osobowych podmiotom trzecim.
                </li>
                <li>
                  Jeśli dowiemy się, że dane osoby poniżej 16 lat zostały przekazane bez wymaganej
                  zgody opiekuna prawnego, niezwłocznie podejmiemy kroki w celu ich usunięcia.
                </li>
              </ul>
            </SectionCard>

            <SectionCard
              id="okresy"
              number="4"
              heading="Okres przechowywania danych"
              icon={<Clock className="size-5" />}
            >
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Dane Konta i postępy edukacyjne:</strong> przez cały okres posiadania
                  aktywnego Konta. Po złożeniu żądania usunięcia Konta dane są usuwane lub trwale
                  anonimizowane niezwłocznie (nie później niż w ciągu 30 dni, z uwzględnieniem cyklu
                  kopii zapasowych).
                </li>
                <li>
                  <strong>Dowody udzielonych zgód i korespondencja reklamacyjna:</strong> do 3 lat
                  od zakończenia relacji lub rozpatrzenia sprawy, wyłącznie w celu wykazania
                  rozliczalności prawnej i obrony przed ewentualnymi roszczeniami.
                </li>
                <li>
                  <strong>Logi techniczne i bezpieczeństwa:</strong> co do zasady do 90 dni, chyba
                  że są niezbędne do wyjaśnienia incydentu bezpieczeństwa.
                </li>
                <li>
                  <strong>Dane przetwarzane na podstawie zgody:</strong> do czasu jej cofnięcia.
                </li>
              </ul>
            </SectionCard>

            <SectionCard
              id="odbiorcy"
              number="5"
              heading="Odbiorcy danych, serwisy zewnętrzne i lokalizacja infrastruktury"
              icon={<Server className="size-5" />}
            >
              <p>
                Twoje dane mogą być powierzane wyłącznie zaufanym podmiotom przetwarzającym
                działającym na podstawie umów powierzenia (art. 28 RODO) i wyłącznie w zakresie
                niezbędnym do utrzymania Platformy:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Hosting i infrastruktura serwerowa w Unii Europejskiej:</strong>{" "}
                  OVHcloud (centra danych na terenie Europejskiego Obszaru Gospodarczego).
                </li>
                <li>
                  <strong>Infrastruktura pocztowa (e-mail):</strong> obsługa wiadomości
                  transakcyjnych (np. potwierdzenie rejestracji, reset hasła, powiadomienia o
                  kursach i reklamacjach).
                </li>
                <li>
                  <strong>Uprawnione organy publiczne:</strong> wyłącznie w sytuacjach wyraźnie
                  wymaganych przez przepisy prawa.
                </li>
              </ul>
              <p>
                <strong>Nie sprzedajemy</strong> danych osobowych Użytkowników. Co do zasady nie
                przekazujemy danych poza Europejski Obszar Gospodarczy (EOG). Jeśli w wyjątkowym
                przypadku narzędzie techniczne wymagałoby transferu poza EOG, odbywa się on
                wyłącznie na podstawie decyzji Komisji Europejskiej stwierdzającej odpowiedni
                stopień ochrony lub standardowych klauzul umownych (SCC).
              </p>
              <div className="rounded-xl border border-[#6C5CFF]/25 bg-[#F7F5FF] p-4 text-xs leading-6 text-[#2E1C2E]">
                <p className="font-semibold">Discord (discord.gg) — zewnętrzny administrator</p>
                <p className="mt-1">
                  Dołączenie do serwera Discord Liderzy Jutra (<code>discord.gg</code>) przenosi Cię do
                  zewnętrznego serwisu, którego administratorem danych jest{" "}
                  <strong>Discord Inc. (USA, poza EOG)</strong>. Dane przetwarzane po stronie Discorda
                  nie są powierzane Liderom Jutra — podlegają regulaminowi i polityce prywatności
                  Discorda. Dobrowolne dołączenie do serwera nie jest wymagane do korzystania z
                  Platformy.
                </p>
              </div>
            </SectionCard>

            <SectionCard
              id="prawa-rodo"
              number="6"
              heading="Twoje prawa wynikające z RODO (art. 15–22)"
              icon={<Scale className="size-5" />}
            >
              <p>
                Przysługują Ci następujące prawa związane z przetwarzaniem Twoich danych osobowych:
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {RODO_RIGHTS.map((right) => (
                  <div
                    key={right.article}
                    className="rounded-xl border border-[#2E1C2E]/10 bg-[#FAF6FA]/70 p-4"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6C5CFF]">
                      {right.article}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#2E1C2E]">{right.title}</p>
                    <p className="mt-1 text-xs leading-5 text-[#2E1C2E]/80">{right.description}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-[#FFA6CC]/50 bg-[#FFF5F9] p-4 text-xs leading-6 text-[#2E1C2E]">
                <p className="font-semibold">
                  Prawo do wniesienia skargi do organu nadzorczego (art. 77 RODO)
                </p>
                <p className="mt-1">
                  Jeżeli uznasz, że przetwarzanie Twoich danych narusza przepisy RODO, przysługuje
                  Ci prawo wniesienia skargi do{" "}
                  <strong>Prezesa Urzędu Ochrony Danych Osobowych (UODO)</strong>, ul. Stanisława
                  Moniuszki 1A, 00-014 Warszawa (strona:{" "}
                  <a
                    href="https://uodo.gov.pl"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#6C5CFF] underline underline-offset-2"
                  >
                    uodo.gov.pl
                  </a>
                  ).
                </p>
              </div>
              <p className="text-xs text-[#2E1C2E]/75">
                Na wnioski dotyczące realizacji praw RODO odpowiadamy bez zbędnej zwłoki, nie
                później niż w ciągu <strong>30 dni</strong> od dnia otrzymania zgłoszenia (art. 12
                ust. 3 RODO).
              </p>
            </SectionCard>

            <SectionCard
              id="bezpieczenstwo"
              number="7"
              heading="Środki bezpieczeństwa danych"
              icon={<Lock className="size-5" />}
            >
              <p>
                Stosujemy odpowiednie środki techniczne i organizacyjne chroniące dane przed
                nieuprawnionym dostępem, utratą lub modyfikacją, w szczególności szyfrowanie
                połączeń (HTTPS/TLS), bezpieczne haszowanie haseł, kontrolę uprawnień dostępu,
                izolację środowisk oraz regularne kopie zapasowe.
              </p>
            </SectionCard>

            <SectionCard
              id="cookies"
              number="8"
              heading="Informacja o plikach cookies i pamięci lokalnej"
              icon={<Cookie className="size-5" />}
            >
              <p>
                Platforma wykorzystuje pliki cookies oraz mechanizm pamięci lokalnej przeglądarki (
                <code>localStorage</code>), które dzielimy na dwie kategorie:
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#2E1C2E]/10 bg-white p-4 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#2E1C2E]">
                    Niezbędne (zawsze aktywne)
                  </p>
                  <p className="mt-1.5 text-xs leading-5 text-[#2E1C2E]/80">
                    Zapewniają utrzymanie sesji logowania, bezpieczeństwo formularzy, zapamiętanie
                    wybranego języka, ustawień dostępności oraz Twojej decyzji w banerze cookies (
                    <code>{COOKIE_CONSENT_STORAGE_KEY}</code>). Ich stosowanie nie wymaga zgody
                    zgodnie z przepisami prawa telekomunikacyjnego / PKE.
                  </p>
                </div>
                <div className="rounded-xl border border-[#6C5CFF]/25 bg-[#F7F5FF]/70 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6C5CFF]">
                    Opcjonalne analityczne
                  </p>
                  <p className="mt-1.5 text-xs leading-5 text-[#2E1C2E]/80">
                    Pomagają nam ulepszać kursy, nawigację i komfort nauki poprzez zbieranie
                    zbiorczych statystyk korzystania z Platformy. Są uruchamiane wyłącznie po
                    wyrażeniu zgody przyciskiem „Akceptuj wszystkie”.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetCookieConsent}
                  className="normal-case tracking-normal"
                >
                  <RefreshCw className="mr-1.5 size-4" />
                  Zmień ustawienia plików cookies
                </Button>
                {cookieResetDone && (
                  <span className="text-xs font-medium text-[#168563]">
                    Baner cookies został ponownie wyświetlony na dole ekranu.
                  </span>
                )}
              </div>
            </SectionCard>

            <Card className="border-[#2E1C2E]/10 bg-white shadow-sm">
              <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FFA6CC]/25 text-[#2E1C2E]">
                    <Mail className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#2E1C2E]">
                      Potrzebujesz pomocy z danymi osobowymi?
                    </p>
                    <p className="text-xs text-[#2E1C2E]/70">
                      Napisz na{" "}
                      <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="font-medium text-[#6C5CFF] underline underline-offset-2"
                      >
                        {CONTACT_EMAIL}
                      </a>
                      .
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm" className="normal-case tracking-normal">
                    <Link to="/legal/regulamin">Zobacz Regulamin</Link>
                  </Button>
                  <Button asChild size="sm" className="normal-case tracking-normal">
                    <Link to="/auth/login">Wróć do logowania</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
