import { Link } from "@remix-run/react";
import {
  Ban,
  Bot,
  GraduationCap,
  Mail,
  RotateCcw,
  Scale,
  Server,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Card, CardContent } from "~/components/ui/card";

import {
  CONSENT_CONTACT_EMAIL,
  UODO_ADDRESS,
  UODO_NAME,
  UODO_WEBSITE,
} from "../parentalConsent.utils";

import type { ComponentType } from "react";

interface TrustPillar {
  heading: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
}

const TRUST_PILLARS: TrustPillar[] = [
  {
    heading: "0 reklam i 0 sprzedaży danych",
    description:
      "Nie profilujemy młodych użytkowników reklamowo i nigdy nie sprzedajemy ich danych osobowych podmiotom trzecim.",
    icon: Ban,
  },
  {
    heading: "Hosting w Unii Europejskiej",
    description:
      "Serwery działają w OVHcloud na terenie EOG z szyfrowaniem HTTPS/TLS, haszowaniem haseł i umowami powierzenia (art. 28 RODO).",
    icon: Server,
  },
  {
    heading: "Bezpieczny AI Mentor",
    description:
      "Asystent AI służy wyłącznie nauce i porządkowaniu wiedzy — nie zastępuje psychologa, lekarza ani prawnika i ostrzega przed podawaniem wrażliwych danych.",
    icon: Bot,
  },
  {
    heading: "TeenBond bez czatu z obcymi",
    description:
      "Narzędzia zespołowe wspierają współpracę w zamkniętych klasach, kołach i zespołach projektowych — bez publicznego feedu do moderowania.",
    icon: Users,
  },
  {
    heading: "Cofnięcie zgody w 1 wiadomości",
    description:
      "Rodzic lub opiekun prawny może cofnąć zgodę i zażądać usunięcia konta w dowolnym momencie, pisząc na kontakt@liderzyjutra.com.",
    icon: RotateCcw,
  },
  {
    heading: "Pełna zgodność z RODO i UŚUDE",
    description:
      "Stosujemy zasadę minimalizacji i prywatności już w fazie projektowania (art. 25 RODO) oraz realizujemy prawa dostępu, sprostowania i usunięcia.",
    icon: Scale,
  },
];

export function ParentTeacherTrustSheet() {
  return (
    <section id="strefa-zaufania" className="space-y-6 print:hidden">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6C5CFF]/25 bg-[#F7F5FF] px-3 py-1 text-xs font-semibold text-[#6C5CFF]">
            <ShieldCheck className="size-3.5" />
            Strefa Zaufania
          </span>
          <h2 className="mt-2 font-gothic text-2xl font-bold text-[#2E1C2E]">
            Dla Rodzica i Nauczyciela
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-[#2E1C2E]/75">
            Najważniejsze informacje o bezpieczeństwie, prywatności i zasadach edukacyjnych
            Platformy Liderzy Jutra — gotowe do sprawdzenia w 60 sekund przed wyrażeniem zgody lub
            poleceniem klasie.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TRUST_PILLARS.map((pillar) => {
          const IconComponent = pillar.icon;

          return (
            <Card
              key={pillar.heading}
              className="border-[#2E1C2E]/10 bg-white shadow-sm transition hover:border-[#6C5CFF]/30"
            >
              <CardContent className="p-5">
                <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-[#2E1C2E]/5 text-[#6C5CFF]">
                  <IconComponent className="size-5" />
                </div>
                <h3 className="text-sm font-bold text-[#2E1C2E]">{pillar.heading}</h3>
                <p className="mt-1.5 text-xs leading-5 text-[#2E1C2E]/80">{pillar.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="overflow-hidden border-[#6C5CFF]/25 bg-gradient-to-r from-[#F7F5FF] via-white to-[#FFF5F9] shadow-sm">
        <CardContent className="grid gap-6 p-6 md:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#2E1C2E]">
              <GraduationCap className="size-5 text-[#6C5CFF]" />
              <span>Dla szkół, nauczycieli i zespołów projektowych</span>
            </div>
            <p className="text-xs leading-6 text-[#2E1C2E]/80">
              Platforma wspiera realizację projektów młodzieżowych (np. w duchu inicjatyw
              obywatelskich i zespołowych), rozwijanie kompetencji OECD 2030 oraz cyfrowy dobrostan
              uczniów. Udział w kursach i narzędziach mentoringowych jest całkowicie bezpłatny.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold">
              <Link
                to="/legal/regulamin"
                className="text-[#6C5CFF] underline underline-offset-2 hover:text-[#3C22A9]"
              >
                Regulamin Platformy
              </Link>
              <Link
                to="/legal/polityka-prywatnosci"
                className="text-[#6C5CFF] underline underline-offset-2 hover:text-[#3C22A9]"
              >
                Polityka Prywatności (RODO)
              </Link>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-[#2E1C2E]/10 bg-white p-4 text-xs leading-5 text-[#2E1C2E]/85">
            <div className="flex items-center gap-2 font-bold text-[#2E1C2E]">
              <Mail className="size-4 text-[#6C5CFF]" />
              <span>Kontakt i organ nadzorczy</span>
            </div>
            <p>
              Administrator i zgłoszenia zgód / wycofania zgody:{" "}
              <a
                href={`mailto:${CONSENT_CONTACT_EMAIL}`}
                className="font-semibold text-[#6C5CFF] underline underline-offset-2"
              >
                {CONSENT_CONTACT_EMAIL}
              </a>
            </p>
            <p>
              Prawo skargi (art. 77 RODO): <strong>{UODO_NAME}</strong>, {UODO_ADDRESS} (
              <a
                href={UODO_WEBSITE}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#6C5CFF] underline underline-offset-2"
              >
                uodo.gov.pl
              </a>
              ).
            </p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
