import { Link } from "@remix-run/react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Copyright,
  FileText,
  Mail,
  MessageSquareWarning,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import { PlatformLogo } from "~/components/PlatformLogo";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { ParentalConsentLinkCard } from "~/modules/ParentalConsent";

import type { MetaFunction } from "@remix-run/react";
import type { ReactNode } from "react";

export const meta: MetaFunction = () => [
  { title: "Regulamin Platformy Edukacyjnej – Liderzy Jutra" },
];

interface TocItem {
  id: string;
  number: string;
  title: string;
}

const TOC_ITEMS: TocItem[] = [
  { id: "par-1", number: "§ 1", title: "Postanowienia ogólne i definicje" },
  { id: "par-2", number: "§ 2", title: "Wymóg wieku (16+) i zgoda opiekuna" },
  { id: "par-3", number: "§ 3", title: "Rejestracja, konto i bezpłatny dostęp" },
  { id: "par-4", number: "§ 4", title: "Społeczność, moderacja (DSA) i Co-Founder Match" },
  { id: "par-5", number: "§ 5", title: "Prawa autorskie — kursy uczniów i wizerunek" },
  { id: "par-6", number: "§ 6", title: "Reklamacje (14 dni) i usunięcie konta" },
  { id: "par-7", number: "§ 7", title: "Ochrona danych i postanowienia końcowe" },
];

const CONTACT_EMAIL = "kontakt@liderzyjutra.com";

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
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6C5CFF]">{number}</p>
          <h2 className="text-lg font-semibold leading-snug text-[#2E1C2E]">{heading}</h2>
        </div>
      </div>
      <CardContent className="space-y-4 p-6 text-sm leading-7 text-[#2E1C2E]/85">
        {children}
      </CardContent>
    </Card>
  );
}

export default function TermsOfServicePage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-[#FAF6FA] text-[#2E1C2E]">
      <header
        className="relative overflow-hidden text-white"
        style={{
          background:
            "radial-gradient(circle at 85% 20%, rgba(255, 166, 204, 0.25) 0%, transparent 42%), radial-gradient(circle at 12% 85%, rgba(108, 92, 255, 0.35) 0%, transparent 48%), linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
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
                <Link to="/legal/polityka-prywatnosci">
                  <ShieldCheck className="mr-1.5 size-4" />
                  Polityka prywatności (RODO)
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
                <FileText className="size-3.5 text-[#FFA6CC]" />
                Dokument prawny • Wersja 2.0
              </span>
              <span className="inline-flex items-center rounded-full border border-[#FFA6CC]/40 bg-[#FFA6CC]/20 px-3 py-1 text-[#FFE8F2]">
                Wymóg wieku: 16+ (art. 8 RODO)
              </span>
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-white/90">
                UŚUDE &amp; Kodeks cywilny
              </span>
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-white/90">
                DSA (UE 2022/2065)
              </span>
            </div>
            <h1 className="font-gothic text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Regulamin Platformy Edukacyjnej Liderzy Jutra
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85 sm:text-base">
              Niniejszy regulamin określa zasady korzystania z bezpłatnej platformy edukacyjnej,
              kursów, programów mentoringowych, moderowanej Społeczności oraz narzędzi wspierających
              rozwój kompetencji przyszłości w ramach inicjatywy Liderzy Jutra.
            </p>
            <p className="mt-4 text-xs text-white/70">
              Data obowiązywania: 2026 r. • Kontakt prawny i reklamacyjny:{" "}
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
                  aria-label={t("legal.tos.tocAria", {
                    defaultValue: "Spis treści regulaminu",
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
                <div className="mt-5 rounded-xl border border-[#FFA6CC]/40 bg-[#FFF5F9] p-3.5 text-xs leading-5 text-[#2E1C2E]/85">
                  <p className="font-semibold text-[#2E1C2E]">Masz mniej niż 16 lat?</p>
                  <p className="mt-1">
                    Poproś rodzica lub opiekuna prawnego o kontakt z nami pod adresem{" "}
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="font-medium text-[#6C5CFF] underline underline-offset-2"
                    >
                      {CONTACT_EMAIL}
                    </a>
                    .
                  </p>
                </div>
              </CardContent>
            </Card>
          </aside>

          <div className="space-y-6">
            <SectionCard
              id="par-1"
              number="§ 1"
              heading="Postanowienia ogólne i definicje"
              icon={<BookOpen className="size-5" />}
            >
              <ol className="list-decimal space-y-2.5 pl-5">
                <li>
                  Niniejszy Regulamin określa zasady i warunki świadczenia usług drogą elektroniczną
                  przez inicjatywę <strong>Liderzy Jutra</strong> za pośrednictwem platformy
                  edukacyjnej dostępnej pod adresem <strong>liderzyjutra.com</strong> oraz jej
                  subdomen (w tym środowiska testowego <strong>beta.liderzyjutra.com</strong>),
                  zgodnie z ustawą z dnia 18 lipca 2002 r. o świadczeniu usług drogą elektroniczną
                  (UŚUDE), ustawą z dnia 23 kwietnia 1964 r. – Kodeks cywilny oraz rozporządzeniem
                  RODO.
                </li>
                <li>
                  Użyte w Regulaminie pojęcia oznaczają:
                  <ul className="mt-2 list-disc space-y-1.5 pl-5">
                    <li>
                      <strong>Usługodawca / Administrator</strong> – zespół i organizator inicjatywy
                      Liderzy Jutra, kontakt:{" "}
                      <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="font-medium text-[#6C5CFF] underline underline-offset-2"
                      >
                        {CONTACT_EMAIL}
                      </a>
                      .
                    </li>
                    <li>
                      <strong>Platforma</strong> – serwis internetowy LMS Liderzy Jutra
                      umożliwiający naukę online, udział w kursach, quizach, ścieżkach rozwoju,
                      programach mentoringowych oraz korzystanie z narzędzi zespołowych, Społeczności i
                      Co-Founder Match.
                    </li>
                    <li>
                      <strong>Użytkownik</strong> – osoba fizyczna korzystająca z Platformy, w
                      szczególności posiadająca aktywne Konto.
                    </li>
                    <li>
                      <strong>Konto</strong> – indywidualny panel Użytkownika chroniony adresem
                      e-mail i hasłem, w którym zapisywane są postępy edukacyjne, certyfikaty oraz
                      ustawienia.
                    </li>
                    <li>
                      <strong>RODO</strong> – Rozporządzenie Parlamentu Europejskiego i Rady (UE)
                      2016/679 z dnia 27 kwietnia 2016 r. w sprawie ochrony osób fizycznych w związku
                      z przetwarzaniem danych osobowych.
                    </li>
                  </ul>
                </li>
                <li>
                  Regulamin jest udostępniany nieodpłatnie na stronie Platformy w formie
                  umożliwiającej jego pobranie, zapisanie i odtworzenie.
                </li>
              </ol>
            </SectionCard>

            <SectionCard
              id="par-2"
              number="§ 2"
              heading="Wymóg wieku (16 lat) i zgoda rodzica lub opiekuna prawnego"
              icon={<UserCheck className="size-5" />}
              accent
            >
              <div className="rounded-xl border border-[#6C5CFF]/25 bg-[#F7F5FF] p-4">
                <p className="font-semibold text-[#2E1C2E]">
                  Samodzielna rejestracja na Platformie jest przeznaczona dla osób, które ukończyły{" "}
                  <span className="text-[#6C5CFF]">16. rok życia</span>.
                </p>
                <p className="mt-1.5 text-xs leading-5 text-[#2E1C2E]/80">
                  Zgodnie z art. 8 ust. 1 RODO w Polsce osoba, która ukończyła 16 lat, może
                  samodzielnie wyrazić ważną zgodę na przetwarzanie danych osobowych w związku z
                  usługami społeczeństwa informacyjnego oferowanymi bezpośrednio dziecku.
                </p>
              </div>
              <ol className="list-decimal space-y-2.5 pl-5">
                <li>
                  Podczas rejestracji Konta Użytkownik jest zobowiązany złożyć prawdziwe oświadczenie
                  o ukończeniu 16 lat.
                </li>
                <li>
                  <strong>Procedura dla osób poniżej 16. roku życia:</strong> Osoba, która nie
                  ukończyła 16 lat, może korzystać z Platformy wyłącznie po uprzednim uzyskaniu
                  wyraźnej zgody rodzica lub opiekuna prawnego (art. 8 ust. 1 zdanie drugie RODO).
                  W tym celu rodzic lub opiekun prawny powinien przesłać wiadomość na adres{" "}
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-medium text-[#6C5CFF] underline underline-offset-2"
                  >
                    {CONTACT_EMAIL}
                  </a>{" "}
                  z tematem <em>„Zgoda rodzica/opiekuna – rejestracja poniżej 16 lat”</em>,
                  zawierającą:
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    <li>imię i nazwisko rodzica lub opiekuna prawnego,</li>
                    <li>imię oraz planowany adres e-mail uczestnika (dziecka),</li>
                    <li>
                      wyraźne oświadczenie o wyrażeniu zgody na założenie Konta i przetwarzanie
                      danych dziecka w celach edukacyjnych zgodnie z Polityką Prywatności.
                    </li>
                  </ul>
                </li>
                <li>
                  Po weryfikacji zgłoszenia Usługodawca aktywuje dostęp dla wskazanego Konta lub
                  prześle zaproszenie do rejestracji. Rodzic lub opiekun prawny ma prawo cofnąć
                  zgodę i zażądać usunięcia Konta dziecka w dowolnym momencie.
                </li>
                <li>
                  W przypadku powzięcia uzasadnionej informacji, że Konto zostało założone przez
                  osobę poniżej 16. roku życia bez wymaganej zgody opiekuna prawnego, Usługodawca
                  niezwłocznie zawiesi dostęp i usunie dane po bezskutecznym upływie terminu na
                  dostarczenie zgody.
                </li>
              </ol>
              <ParentalConsentLinkCard variant="banner" className="mt-4" />
            </SectionCard>

            <SectionCard
              id="par-3"
              number="§ 3"
              heading="Rejestracja, konto użytkownika i bezpłatny dostęp"
              icon={<CheckCircle2 className="size-5" />}
            >
              <ol className="list-decimal space-y-2.5 pl-5">
                <li>
                  Korzystanie z podstawowych funkcji Platformy, kursów edukacyjnych, quizów, ścieżek
                  rozwoju oraz programów mentoringowych Liderzy Jutra jest{" "}
                  <strong>bezpłatne</strong>. Ewentualne przyszłe usługi płatne wymagałyby osobnej,
                  wyraźnej akceptacji ze strony Użytkownika.
                </li>
                <li>
                  Umowa o świadczenie usług drogą elektroniczną zostaje zawarta z chwilą skutecznego
                  wypełnienia formularza rejestracji, zaznaczenia wymaganych oświadczeń (wymóg wieku
                  16+ oraz akceptacja Regulaminu i zapoznanie się z Polityką Prywatności) i
                  potwierdzenia Konta.
                </li>
                <li>
                  Wymagania techniczne niezbędne do korzystania z Platformy: urządzenie z dostępem
                  do sieci Internet, aktualna przeglądarka internetowa (Chrome, Firefox, Safari,
                  Edge) z włączoną obsługą JavaScript i niezbędnych plików cookies oraz aktywne
                  konto poczty elektronicznej (e-mail).
                </li>
                <li>
                  Użytkownik zobowiązuje się do podawania prawdziwych danych, zachowania poufności
                  hasła oraz nieudostępniania Konta osobom trzecim.
                </li>
                <li>
                  Zgodnie z art. 8 ust. 3 pkt 2 lit. b UŚUDE Użytkownika obowiązuje bezwzględny
                  zakaz dostarczania treści o charakterze bezprawnym, obraźliwym, dyskryminującym,
                  naruszającym dobra osobiste lub prawa autorskie osób trzecich.
                </li>
              </ol>
            </SectionCard>

            <SectionCard
              id="par-4"
              number="§ 4"
              heading="Społeczność, moderacja (DSA) i Projekty Edukacyjne / Co-Founder Match"
              icon={<Users className="size-5" />}
            >
              <ol className="list-decimal space-y-2.5 pl-5">
                <li>
                  Platforma wspiera naukę poprzez kursy wideo i tekstowe, quizy, zadania projektowe,
                  rankingi i grywalizację, sesje mentoringowe, moderowaną Społeczność (profile,
                  Feed, komentarze), kursy tworzone przez uczniów (<code>/stworz-kurs</code>) oraz
                  tablicę projektów edukacyjnych <strong>Co-Founder Match</strong> (
                  <code>/projekty</code>).
                </li>
                <li>
                  Użytkownik zobowiązuje się do samodzielnego rozwiązywania quizów i zadań
                  zaliczanych na poczet certyfikatów lub osiągnięć oraz do wzajemnego szacunku w
                  komunikacji w Społeczności, w grupach i podczas spotkań mentoringowych.
                </li>
                <li>
                  <strong>Art. 14 DSA — zasady moderacji i rankingu.</strong>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5">
                    <li>
                      Posty, komentarze, bio i profile, kursy tworzone przez uczniów oraz tablice
                      projektów są chronione automatycznymi filtrami (wulgaryzmy, mowa nienawiści,
                      treści NSFW), które wspierają moderację prowadzoną przez człowieka. O
                      ostatecznym usunięciu lub ukryciu treści decyduje moderator.
                    </li>
                    <li>
                      Kolejność treści w widoku <strong>„Dla Ciebie”</strong> zależy wyłącznie od
                      trzech czynników: zaangażowania (np. polubienia i komentarze), aktywności na
                      platformie oraz świeżości treści. Nie wyświetlamy reklam i nie stosujemy
                      profilowania reklamowego.
                    </li>
                  </ul>
                </li>
                <li>
                  <strong>Art. 16–17 DSA — zgłoszenia i odwołania.</strong>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5">
                    <li>
                      Punkt kontaktowy w sprawach DSA:{" "}
                      <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="font-medium text-[#6C5CFF] underline underline-offset-2"
                      >
                        {CONTACT_EMAIL}
                      </a>
                      .
                    </li>
                    <li>
                      Treść, która Twoim zdaniem jest bezprawna lub szkodliwa, możesz zgłosić
                      przyciskiem <strong>„Zgłoś”</strong> przy poście, komentarzu lub projekcie albo
                      mailowo na adres kontaktowy.
                    </li>
                    <li>
                      Gdy ukryjemy lub usuniemy treść albo ograniczymy Twoje konto, przekażemy Ci
                      uzasadnienie decyzji (podstawa, krótki opis i informacja, czy użyto
                      narzędzi automatycznych).
                    </li>
                    <li>
                      Od decyzji moderacyjnej możesz się odwołać w ciągu{" "}
                      <strong>14 dni</strong> od jej otrzymania, pisząc na adres kontaktowy.
                      Odwołanie rozpatruje człowiek, a nie wyłącznie narzędzie automatyczne.
                    </li>
                  </ul>
                </li>
                <li>
                  <strong>
                    Art. 28 DSA i Standardy Ochrony Małoletnich („Ustawa Kamilka”).
                  </strong>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5">
                    <li>
                      Nie stosujemy profilowania reklamowego osób małoletnich — na Platformie nie
                      ma reklam.
                    </li>
                    <li>
                      Czat zespołu w Co-Founder Match jest wyłącznie tekstowy: nie można w nim
                      przesyłać plików ani udostępniać numerów telefonu i adresów zamieszkania.
                    </li>
                    <li>
                      Mentorzy spotykają się z młodzieżą wyłącznie na otwartych kanałach grupowych —
                      nigdy w prywatnych kanałach 1 na 1.
                    </li>
                    <li>
                      Każdy przypadek przemocy, wykorzystywania lub niepokojącego kontaktu możesz
                      zgłosić przyciskiem <strong>„Zgłoś”</strong> lub mailowo na{" "}
                      <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="font-medium text-[#6C5CFF] underline underline-offset-2"
                      >
                        {CONTACT_EMAIL}
                      </a>
                      . Zgłoszenia dotyczące bezpieczeństwa małoletnich rozpatrujemy priorytetowo.
                    </li>
                  </ul>
                </li>
                <li>
                  <strong>Co-Founder Match (Projekty Edukacyjne).</strong>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5">
                    <li>
                      Tablica służy wyłącznie edukacyjnym, społecznym i prototypowym projektom
                      młodzieży (np. Zwolnieni z Teorii, konkursy i hackathony).
                    </li>
                    <li>
                      Platforma <strong>nie jest</strong> agencją pracy ani pośrednikiem, nie
                      zakłada spółek i nie rozstrzyga sporów o prawa autorskie ani rozliczenia
                      finansowe między uczestnikami projektów.
                    </li>
                    <li>
                      Zabronione są ogłoszenia komercyjne, kryptowalutowe, MLM oraz płatna rekrutacja.
                    </li>
                    <li>
                      Osoby poniżej 18. roku życia mają ograniczoną zdolność do czynności prawnych
                      (art. 15–18 Kodeksu cywilnego) i do zawarcia umów komercyjnych lub
                      finansowych potrzebują zgody rodzica lub opiekuna prawnego.
                    </li>
                  </ul>
                </li>
                <li>
                  Zabronione jest podejmowanie działań zakłócających stabilność lub bezpieczeństwo
                  Platformy, w tym automatycznego pobierania treści (scrapingu), prób obchodzenia
                  zabezpieczeń lub wysyłania spamu.
                </li>
              </ol>
            </SectionCard>

            <SectionCard
              id="par-5"
              number="§ 5"
              heading="Prawa autorskie — kursy uczniów i wizerunek"
              icon={<Copyright className="size-5" />}
            >
              <ol className="list-decimal space-y-2.5 pl-5">
                <li>
                  Wszelkie materiały dostępne na Platformie — w tym kursy, scenariusze lekcji,
                  nagrania wideo, grafiki, quizy, logotypy, elementy identyfikacji wizualnej oraz
                  kod Platformy — podlegają ochronie na podstawie ustawy z dnia 4 lutego 1994 r. o
                  prawie autorskim i prawach pokrewnych.
                </li>
                <li>
                  Usługodawca udziela Użytkownikowi niewyłącznej, niezbywalnej, nieodpłatnej
                  licencji na korzystanie z materiałów edukacyjnych wyłącznie na własny użytek
                  osobisty i edukacyjny w ramach Platformy.
                </li>
                <li>
                  Kopiowanie, rozpowszechnianie, publiczne udostępnianie, sprzedaż lub
                  wykorzystywanie materiałów do celów komercyjnych bez uprzedniej pisemnej zgody
                  Usługodawcy lub uprawnionego autora jest zabronione.
                </li>
                <li>
                  Publikując własne wypowiedzi, komentarze lub projekty na Platformie (np. w
                  Społeczności lub w zadaniach zespołowych), Użytkownik oświadcza, że posiada do
                  nich prawa, i udziela Usługodawcy niewyłącznej licencji na ich wyświetlanie i
                  przechowywanie w zakresie niezbędnym do działania Platformy.
                </li>
                <li>
                  <strong>Kursy tworzone przez uczniów</strong> (<code>/stworz-kurs</code>).
                  <ul className="mt-1.5 list-disc space-y-1 pl-5">
                    <li>
                      Autor kursu oświadcza i gwarantuje, że kurs jest jego oryginalnym dziełem i
                      nie narusza praw autorskich ani innych praw osób trzecich (w tym grafik,
                      zdjęć, fragmentów tekstów i nagrań).
                    </li>
                    <li>
                      Autor udziela Liderom Jutra nieodpłatnej, niewyłącznej licencji edukacyjnej na
                      publikację kursu i jego techniczne wyświetlanie na Platformie.
                    </li>
                    <li>
                      Licencja jest odwoływalna: na żądanie autora (
                      <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="font-medium text-[#6C5CFF] underline underline-offset-2"
                      >
                        {CONTACT_EMAIL}
                      </a>
                      ) kurs zostanie wycofany z Platformy.
                    </li>
                  </ul>
                </li>
                <li>
                  <strong>Wizerunek (art. 81 ustawy o prawie autorskim).</strong> Dodając zdjęcie do
                  profilu, posta lub Wizytówki Trasy 2027, Użytkownik potwierdza, że ma prawo do
                  jego publikacji oraz że osoby widoczne na zdjęciu wyraziły zgodę na
                  rozpowszechnianie swojego wizerunku. Zabrania się wgrywania zdjęć innych osób bez
                  ich zgody. Zdjęcie naruszające te zasady usuniemy po zgłoszeniu.
                </li>
              </ol>
            </SectionCard>

            <SectionCard
              id="par-6"
              number="§ 6"
              heading="Postępowanie reklamacyjne (14 dni) i usunięcie konta"
              icon={<MessageSquareWarning className="size-5" />}
            >
              <ol className="list-decimal space-y-2.5 pl-5">
                <li>
                  Użytkownik może składać reklamacje dotyczące funkcjonowania Platformy i usług
                  świadczonych drogą elektroniczną za pośrednictwem poczty elektronicznej na adres{" "}
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-medium text-[#6C5CFF] underline underline-offset-2"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  .
                </li>
                <li>
                  Zgłoszenie reklamacyjne powinno zawierać imię i nazwisko lub adres e-mail
                  przypisany do Konta, opis zauważonego problemu oraz datę jego wystąpienia.
                </li>
                <li>
                  Usługodawca rozpatruje reklamację i udziela odpowiedzi na podany adres e-mail w
                  terminie do <strong>14 dni kalendarzowych</strong> od dnia jej otrzymania.
                </li>
                <li>
                  Użytkownik może w każdej chwili rozwiązać umowę o świadczenie usług drogą
                  elektroniczną i usunąć swoje Konto — poprzez odpowiednie ustawienia w profilu lub
                  przesyłając żądanie z adresu e-mail przypisanego do Konta na{" "}
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-medium text-[#6C5CFF] underline underline-offset-2"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  .
                </li>
                <li>
                  Usługodawca może czasowo zawiesić lub usunąć Konto Użytkownika w przypadku
                  rażącego naruszenia Regulaminu, naruszenia wymogu wieku 16+ bez zgody opiekuna
                  prawnego lub podejmowania działań zagrażających bezpieczeństwu innych
                  Użytkowników — po uprzednim wezwaniu do zaprzestania naruszeń, chyba że sprawa
                  wymaga natychmiastowej reakcji.
                </li>
              </ol>
            </SectionCard>

            <SectionCard
              id="par-7"
              number="§ 7"
              heading="Ochrona danych osobowych i postanowienia końcowe"
              icon={<ShieldCheck className="size-5" />}
            >
              <ol className="list-decimal space-y-2.5 pl-5">
                <li>
                  Zasady przetwarzania danych osobowych, przysługujące Użytkownikom prawa RODO oraz
                  informacje o plikach cookies zostały szczegółowo opisane w{" "}
                  <Link
                    to="/legal/polityka-prywatnosci"
                    className="font-medium text-[#6C5CFF] underline underline-offset-2"
                  >
                    Polityce Prywatności i Plików Cookies (RODO)
                  </Link>
                  .
                </li>
                <li>
                  Usługodawca zastrzega sobie prawo do zmiany Regulaminu z ważnych przyczyn
                  prawnych, technicznych lub organizacyjnych. O istotnych zmianach Użytkownicy
                  zostaną poinformowani na Platformie lub drogą mailową z co najmniej{" "}
                  <strong>14-dniowym wyprzedzeniem</strong>.
                </li>
                <li>
                  W sprawach nieuregulowanych niniejszym Regulaminem zastosowanie mają przepisy
                  prawa polskiego, w szczególności UŚUDE, Kodeksu cywilnego, ustawy o prawie
                  autorskim i prawach pokrewnych oraz RODO.
                </li>
                <li>
                  Jeżeli którekolwiek z postanowień Regulaminu okaże się nieważne lub bezskuteczne,
                  pozostałe postanowienia pozostają w pełnej mocy.
                </li>
              </ol>
            </SectionCard>

            <Card className="border-[#2E1C2E]/10 bg-white shadow-sm">
              <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FFA6CC]/25 text-[#2E1C2E]">
                    <Mail className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#2E1C2E]">
                      Pytania do Regulaminu lub zgoda rodzica?
                    </p>
                    <p className="text-xs text-[#2E1C2E]/70">
                      Napisz do nas na{" "}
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
                    <Link to="/legal/polityka-prywatnosci">Polityka prywatności</Link>
                  </Button>
                  <Button asChild size="sm" className="normal-case tracking-normal">
                    <Link to="/auth/register">Przejdź do rejestracji</Link>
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
