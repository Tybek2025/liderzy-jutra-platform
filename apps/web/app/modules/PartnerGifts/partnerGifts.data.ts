import { COURSE_CERTIFICATE_PARTNERS } from "@repo/shared";

import { TRASA_CITIES } from "../Trasa/trasa.data";

export type PartnerGiftCategory = "Wszystkie" | "Dobrostan & AI" | "Startup & VC" | "Nauka & Zespół";

export interface PartnerGiftItem {
  id: string;
  partnerName: string;
  partnerBadge: string;
  partnerLogoDataUri?: string;
  partnerPillTone?: "dark" | "light";
  title: string;
  valueTag: string;
  category: Exclude<PartnerGiftCategory, "Wszystkie">;
  description: string;
  promoCode: string;
  redeemHref: string;
  redeemLabel: string;
  isExternal: boolean;
  steps: string[];
  accentHex: string;
}

export const CLAIMED_GIFTS_STORAGE_KEY = "lj_claimed_gifts_v1";

export const GIFT_CATEGORIES: readonly PartnerGiftCategory[] = [
  "Wszystkie",
  "Dobrostan & AI",
  "Startup & VC",
  "Nauka & Zespół",
];

function getPartnerLogo(id: string): { logoDataUri?: string; pillTone: "dark" | "light" } {
  const found = COURSE_CERTIFICATE_PARTNERS.find((p) => p.id === id);
  if (!found) return { pillTone: "light" };
  return {
    logoDataUri: found.logoDataUri,
    pillTone: found.pillTone,
  };
}

const foundersLogo = getPartnerLogo("founders-path");
const kogitoLogo = getPartnerLogo("kogito-ventures");
const calmsieLogo = getPartnerLogo("calmsie");

export const PARTNER_GIFTS: readonly PartnerGiftItem[] = [
  {
    id: "calmsie-plus-3m",
    partnerName: "Calmsie",
    partnerBadge: "Partner Merytoryczny",
    partnerLogoDataUri: calmsieLogo.logoDataUri,
    partnerPillTone: calmsieLogo.pillTone,
    title: "Calmsie Plus — 3 miesiące za darmo",
    valueTag: "3 mies. GRATIS",
    category: "Dobrostan & AI",
    description:
      "Pełny dostęp do wsparcia dobrostanu psychicznego, ćwiczeń uważności i zdrowych nawyków cyfrowych dla uczestników Trasy Liderów Jutra.",
    promoCode: "LIDERZY-CALMSIE-3M",
    redeemHref: "https://calmsie.ai/",
    redeemLabel: "Przejdź do Calmsie",
    isExternal: true,
    steps: [
      "Skopiuj kod powyżej i przejdź na stronę calmsie.ai.",
      "Załóż konto lub zaloguj się, a następnie wpisz voucher w ustawieniach planu.",
      "Połącz z kursem Digital Wellness Academy na naszej platformie.",
    ],
    accentHex: "#10B981",
  },
  {
    id: "founders-path-starter",
    partnerName: "Founders Path",
    partnerBadge: "Founders Path",
    partnerLogoDataUri: foundersLogo.logoDataUri,
    partnerPillTone: foundersLogo.pillTone,
    title: "Founders Path — Pakiet Młodego Foundera",
    valueTag: "Kurs + Szablon MVP",
    category: "Startup & VC",
    description:
      "Dostęp do kursu Founder Starter, gotowy szablon walidacji MVP w Focus Lab oraz oficjalny certyfikat ukończenia A4 sygnowany przez partnera.",
    promoCode: "LIDERZY-FOUNDER-2027",
    redeemHref: "/courses",
    redeemLabel: "Otwórz Founder Starter",
    isExternal: false,
    steps: [
      "Zapisz się na kurs Founder Starter w katalogu kursów.",
      "Uruchom szablon Mikro-Startup AI w /focus-lab i uzupełnij 6 bloków kanwy.",
      "Po ukończeniu lekcji odbierz certyfikat A4 z logo Founders Path.",
    ],
    accentHex: "#6C5CFF",
  },
  {
    id: "kogito-ventures-vc",
    partnerName: "Kogito Ventures",
    partnerBadge: "Kogito Ventures",
    partnerLogoDataUri: kogitoLogo.logoDataUri,
    partnerPillTone: kogitoLogo.pillTone,
    title: "Kogito Ventures — VC Pitch Deck Checklist & Kurs",
    valueTag: "Przewodnik + Certyfikat",
    category: "Startup & VC",
    description:
      "Praktyczny przewodnik przygotowania do rozmów z funduszami pre-seed, ścieżka Kogito Ventures x Liderzy Jutra oraz certyfikat ukończenia.",
    promoCode: "KOGITO-LIDERZY-VC",
    redeemHref: "/courses",
    redeemLabel: "Przejdź do kursu VC",
    isExternal: false,
    steps: [
      "Wejdź do katalogu kursów i uruchom ścieżkę Kogito Ventures x Liderzy Jutra.",
      "Przygotuj 60-sekundowy pitch swojego projektu w module Focus Lab.",
      "Skonsultuj pitch deck 1:1 w Akademii Młodego Foundera (/mentoring).",
    ],
    accentHex: "#3C22A9",
  },
  {
    id: "supermemo-voucher",
    partnerName: "SuperMemo",
    partnerBadge: "Partner Merytoryczny",
    title: "SuperMemo — Pakiet Kompetencji Językowych",
    valueTag: "Voucher Trasa 2027",
    category: "Nauka & Zespół",
    description:
      "Specjalny voucher startowy na naukę języków metodą inteligentnych powtórek dla uczniów uczestniczących w Trasie Liderów Jutra 2027.",
    promoCode: "TRASA-SUPERMEMO-2027",
    redeemHref: "https://www.supermemo.com/pl",
    redeemLabel: "Otwórz SuperMemo",
    isExternal: true,
    steps: [
      "Skopiuj swój indywidualny kod promocyjny wyświetlony powyżej.",
      "Przejdź na supermemo.com/pl i utwórz lub zaloguj się na swoje konto.",
      "Aktywuj voucher w zakładce realizacji kodów.",
    ],
    accentHex: "#E86FA3",
  },
  {
    id: "teenbond-team-access",
    partnerName: "TeenBond",
    partnerBadge: "Strefa Zespołowa",
    title: "TeenBond — Darmowy Dostęp do Gier Zespołowych",
    valueTag: "Bez limitu dla zespołu",
    category: "Nauka & Zespół",
    description:
      "Darmowe sesje gier zespołowych na żywo: Przetrwanie na Księżycu, Ocean, Teen Board oraz 10 Kart Motywatorów dla Twojej klasy lub projektu.",
    promoCode: "LIDERZY-TEENBOND",
    redeemHref: "https://teenbond.com",
    redeemLabel: "Zagraj na teenbond.com",
    isExternal: true,
    steps: [
      "Zbierz minimum 3 osoby z zespołu projektowego lub samorządu.",
      "Otwórz teenbond.com i uruchom pokój gry zespołowej.",
      "Zrób krótkie podsumowanie i przenieś TOP 3 motywatory do /future-skills.",
    ],
    accentHex: "#6C5CFF",
  },
  {
    id: "liderzy-jutra-all-access",
    partnerName: "Liderzy Jutra",
    partnerBadge: "Liderzy Jutra",
    title: "Pełny Pakiet Kursów + Certyfikaty A4 + Paszport",
    valueTag: "ALL ACCESS 0 zł",
    category: "Dobrostan & AI",
    description:
      "Bezpłatny dostęp do wszystkich ścieżek rozwojowych, oficjalnych certyfikatów A4 z logo partnerów, Mentoringu 1:1, Focus Lab i Paszportu Lidera.",
    promoCode: "LIDERZY-ALL-ACCESS",
    redeemHref: "/portfolio",
    redeemLabel: "Otwórz Paszport Lidera",
    isExternal: false,
    steps: [
      "Uzupełnij profil lidera w Paszporcie (/portfolio), aby odblokować eksport PDF.",
      "Rozwijaj streak w Symulacjach Lidera (/quests) i Studio Projektów (/projects).",
      "Zbieraj certyfikaty ukończenia kursów z logo partnerów.",
    ],
    accentHex: "#2E1C2E",
  },
];

export function resolveCityDisplayName(slug: string | null): string | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;
  if (normalized === "online" || normalized === "cala-polska") {
    return "Cała Polska (Online)";
  }
  const found = TRASA_CITIES.find((c) => c.slug === normalized);
  return found ? found.city : null;
}

export function readClaimedGiftIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CLAIMED_GIFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

export function writeClaimedGiftIds(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CLAIMED_GIFTS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}
