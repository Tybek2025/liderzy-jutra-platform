import { Link } from "@remix-run/react";
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  FolderKanban,
  Gift,
  HelpCircle,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Timer,
  Zap,
} from "lucide-react";

import { PageWrapper } from "~/components/PageWrapper";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { setPageTitle } from "~/utils/setPageTitle";

import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.startGuide");

const FOUR_STEPS = [
  {
    step: "1",
    time: "5–15 min",
    title: "Wybierz kurs i zdobądź certyfikat A4",
    why: "Konkretna wiedza o startupach, AI, wystąpieniach i cyfrowym dobrostanie — z oficjalnym certyfikatem sygnowanym logiem Liderów Jutra i partnera kursu.",
    ctaLabel: "Przejdź do kursów",
    to: "/courses",
    accent: "#6C5CFF",
  },
  {
    step: "2",
    time: "3 min",
    title: "Sprawdź swój Paszport i Certyfikaty",
    why: "W jednym miejscu widzisz wszystkie 4 certyfikaty kursów, swój Archetyp Lidera, odznaki i gotowy eksport do CV lub wniosku o stypendium.",
    ctaLabel: "Otwórz Paszport",
    to: "/portfolio",
    accent: "#3C22A9",
  },
  {
    step: "3",
    time: "1 klik",
    title: "Odbierz darmowe Gifty i Kody Partnerów",
    why: "Po zalogowaniu (darmowe konto 16+) odblokowujesz kody od partnerów: Calmsie Plus 3 mies., Founders Path, Kogito Ventures, SuperMemo i TeenBond.",
    ctaLabel: "Zobacz Gifty Partnerów",
    to: "/gifty",
    accent: "#D63B82",
  },
  {
    step: "4",
    time: "Na konferencji",
    title: "Trasa 2027 i anonimowe badanie z QR",
    why: "Skanujesz kod QR swojego miasta, wypełniasz 100% anonimową ankietę (Liderzy Jutra × Uniwersytet Civitas) i oglądasz wyniki swojej auli na żywo.",
    ctaLabel: "Otwórz Trasę 2027",
    to: "/trasa",
    accent: "#10B981",
  },
] as const;

const MAP_GROUPS = [
  {
    heading: "Start i Nauka (najważniejsze)",
    summary: "Tu wracasz najczęściej — kursy, Twoje certyfikaty i gifty od partnerów.",
    items: [
      {
        label: "Kursy",
        desc: "6 darmowych kursów (Modele Biznesowe, Wystąpienia TED, Pitchowanie, Founders Path, Kogito Ventures, Calmsie) z interaktywnymi mikroformatami i certyfikatami.",
        to: "/courses",
        icon: BookOpen,
      },
      {
        label: "Paszport i Certyfikaty",
        desc: "Podgląd certyfikatów A4, odznaki, radar kompetencji i eksport do CV / PDF.",
        to: "/portfolio",
        icon: Award,
      },
      {
        label: "Gifty Partnerów",
        desc: "Darmowe kody rabatowe i pakiety od partnerów — odblokowywane od razu po zalogowaniu.",
        to: "/gifty",
        icon: Gift,
      },
    ],
  },
  {
    heading: "Narzędzia Rozwoju (kiedy chcesz więcej)",
    summary: "Dodatkowe interaktywne strefy, które rozwijają Twoje projekty, zespół i nawyki.",
    items: [
      {
        label: "Programy mentoringowe",
        desc: "Dobór mentora w 60 sekund i dziennik celów SMART.",
        to: "/mentoring",
        icon: Compass,
      },
      {
        label: "Kompetencje & TeenBond",
        desc: "6-osiowy Kompas Kompetencji + Karty Motywatorów z TeenBond.",
        to: "/future-skills",
        icon: Sparkles,
      },
      {
        label: "Symulacje Lidera",
        desc: "Krótkie decyzje sytuacyjne (3 kroki) ze streakiem i kartą PNG na Stories.",
        to: "/quests",
        icon: Zap,
      },
      {
        label: "Focus Lab & Kanwa",
        desc: "Timer Pomodoro, 1-stronicowa kanwa pomysłu i 8 polskich promptów AI.",
        to: "/focus-lab",
        icon: Timer,
      },
      {
        label: "Studio Projektów",
        desc: "Plan realizacji projektu w 30 dni, heatmapa check-inów i role zespołowe.",
        to: "/projects",
        icon: FolderKanban,
      },
    ],
  },
  {
    heading: "Trasa 2027 i Badanie (wydarzenia w Polsce)",
    summary: "Wszystko wokół 20 konferencji w 16 województwach i badania z Uniwersytetem Civitas.",
    items: [
      {
        label: "Trasa 2027 (20 miast)",
        desc: "Daty, sale uczelniane, odliczanie i gotowe kody QR dla każdego miasta.",
        to: "/trasa",
        icon: MapPin,
      },
      {
        label: "Badanie & Kody QR",
        desc: "100% anonimowa ankieta prof. Stanisława Mocka + wyniki na żywo na rzutnik.",
        to: "/badanie",
        icon: QrCode,
      },
      {
        label: "Statystyki na żywo",
        desc: "Realne liczby z platformy: aktywni użytkownicy, kursy, certyfikaty i głosy z Trasy.",
        to: "/statystyki",
        icon: Activity,
      },
    ],
  },
] as const;

const MINI_FAQ = [
  {
    q: "Czy platforma i certyfikaty są naprawdę darmowe?",
    a: "Tak — cały projekt Liderzy Jutra jest bezpłatny dla uczniów szkół średnich w Polsce. Wszystkie kursy, certyfikaty A4 z logotypami partnerów i gifty są darmowe.",
  },
  {
    q: "Czy ankieta z Trasy 2027 jest anonimowa?",
    a: "W 100%. Ankieta nie zapisuje Twojego imienia, e-maila ani adresu IP — zapisuje wyłącznie miasto i odpowiedzi badawcze. Logowanie służy osobno do kursów, certyfikatów i odbioru giftów.",
  },
  {
    q: "Mam mniej niż 16 lat — czy mogę dołączyć?",
    a: "Tak! Zgodnie z prawem w Polsce (art. 8 RODO) osoby powyżej 16 r.ż. zakładają konto samodzielnie, a osoby 13–15 lat mogą wygenerować prostą zgodę rodzica w 60 sekund.",
    linkTo: "/legal/zgoda-rodzica",
    linkLabel: "Otwórz generator zgody rodzica (<16)",
  },
  {
    q: "Jak szybko znaleźć dowolną zakładkę?",
    a: "Użyj uproszczonego menu po lewej (3 czytelne sekcje) albo wciśnij Ctrl+K / Cmd+K na klawiaturze, żeby błyskawicznie przeskoczyć w dowolne miejsce.",
  },
] as const;

export function StartGuidePage() {
  return (
    <PageWrapper
      breadcrumbs={[
        { title: "Liderzy Jutra", href: "/start" },
        { title: "Jak to działa", href: "/start" },
      ]}
      wrapperClassName="min-h-full bg-[#FAF6FA]"
      className="mx-auto max-w-6xl space-y-8 pb-12"
    >
      {/* Hero */}
      <section
        className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl sm:p-10"
        style={{
          background: "linear-gradient(135deg, #2E1C2E 0%, #3A2046 52%, #3C22A9 100%)",
        }}
      >
        <div className="relative z-10 max-w-3xl space-y-4">
          <Badge className="border-0 bg-[#FFA6CC] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#2E1C2E] hover:bg-[#FFA6CC]">
            Przewodnik Startowy • 30 sekund
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Witaj w Platformie Liderzy Jutra! Zobacz, co tu jest i od czego zacząć.
          </h1>
          <p className="text-base leading-relaxed text-[#EADFF5] sm:text-lg">
            To bezpłatna przestrzeń dla młodzieży 15–19 lat. Zdobywasz tu konkretne kursy z
            oficjalnymi certyfikatami partnerów, odbierasz darmowe gifty z Trasy 2027 i rozwijasz
            kompetencje przyszłości bez szkolnej nudy.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              asChild
              size="lg"
              className="gap-2 bg-[#6C5CFF] font-semibold normal-case tracking-normal text-white hover:bg-[#5A49F5]"
            >
              <Link to="/courses">
                Zacznij pierwszy kurs
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="gap-2 border-[#FFA6CC] bg-[#2E1C2E] font-semibold normal-case tracking-normal text-white hover:bg-[#3E2845]"
            >
              <Link to="/gifty">
                <Gift className="size-4 text-[#FFA6CC]" />
                Odbierz Gifty Partnerów
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="gap-2 border-[#7E6BC4] bg-transparent font-semibold normal-case tracking-normal text-white hover:bg-[#3A2046]"
            >
              <Link to="/badanie">
                <QrCode className="size-4 text-[#FFA6CC]" />
                Ankieta z Trasy (QR)
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 4 simple steps */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#2E1C2E]">Jak to działa w 4 krokach?</h2>
          <p className="text-sm text-[#5D4A62]">
            Nie musisz klikać wszystkiego naraz — przejdź po kolei w swoim tempie.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {FOUR_STEPS.map((item) => (
            <Card
              key={item.step}
              className="flex flex-col justify-between border-[#E9DDF0] bg-white shadow-sm transition hover:border-[#6C5CFF]/50 hover:shadow-md"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex size-8 items-center justify-center rounded-full text-sm font-extrabold text-white"
                    style={{ backgroundColor: item.accent }}
                  >
                    {item.step}
                  </span>
                  <span className="rounded-full bg-[#FAF6FA] px-2.5 py-1 text-xs font-semibold text-[#5D4A62]">
                    {item.time}
                  </span>
                </div>
                <CardTitle className="pt-2 text-lg font-bold text-[#2E1C2E]">
                  {item.title}
                </CardTitle>
                <CardDescription className="text-sm leading-relaxed text-[#5D4A62]">
                  {item.why}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="gap-1.5 border-[#D8C7E2] normal-case tracking-normal text-[#2E1C2E] hover:border-[#6C5CFF] hover:bg-[#FAF6FA]"
                >
                  <Link to={item.to}>
                    {item.ctaLabel}
                    <ArrowRight className="size-3.5 text-[#6C5CFF]" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Simple map of sections */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#2E1C2E]">Gdzie co znajdziesz?</h2>
          <p className="text-sm text-[#5D4A62]">
            Uporządkowaliśmy całą platformę w 3 przejrzyste grupy — dokładnie tak samo jak w menu po
            lewej.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {MAP_GROUPS.map((group) => (
            <Card key={group.heading} className="border-[#E9DDF0] bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-extrabold text-[#2E1C2E]">
                  {group.heading}
                </CardTitle>
                <CardDescription className="text-xs text-[#5D4A62]">
                  {group.summary}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {group.items.map((entry) => {
                  const IconComponent = entry.icon;
                  return (
                    <Link
                      key={entry.to}
                      to={entry.to}
                      className="group flex items-start gap-3 rounded-xl border border-[#EFE7F3] bg-[#FAF6FA] p-3 transition hover:border-[#6C5CFF] hover:bg-white"
                    >
                      <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#6C5CFF]/15 text-[#6C5CFF]">
                        <IconComponent className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#2E1C2E] group-hover:text-[#6C5CFF]">
                          {entry.label}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#5D4A62]">
                          {entry.desc}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Mini FAQ + Safety */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="size-5 text-[#6C5CFF]" />
          <h2 className="text-2xl font-extrabold text-[#2E1C2E]">Najczęstsze pytania w 10 sekund</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {MINI_FAQ.map((faq) => (
            <Card key={faq.q} className="border-[#E9DDF0] bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-start gap-2 text-base font-bold text-[#2E1C2E]">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#6C5CFF]" />
                  <span>{faq.q}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm leading-relaxed text-[#5D4A62]">
                <p>{faq.a}</p>
                {"linkTo" in faq && (
                  <Link
                    to={faq.linkTo}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#6C5CFF] hover:underline"
                  >
                    <ShieldCheck className="size-3.5" />
                    {faq.linkLabel}
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </PageWrapper>
  );
}

export default StartGuidePage;
