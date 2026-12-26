export type TrasaWeek = 1 | 2 | 3 | 4;

export interface TrasaSpeaker {
  name: string;
  role: string;
  bio: string;
  photoUrl: string | null;
  linkedinUrl: string | null;
}

export interface TrasaPartner {
  name: string;
  role: string;
  url: string | null;
  logoUrl: string | null;
}

export interface TrasaSocialLink {
  id: "instagram" | "tiktok" | "linkedin" | "youtube" | "facebook";
  label: string;
  handle: string;
  url: string;
}

export interface TrasaEventBenefit {
  id: string;
  title: string;
  description: string;
  ctaLabel?: string;
  ctaTo?: string;
  external?: boolean;
}

export interface TrasaCity {
  order: number;
  slug: string;
  city: string;
  dateLabel: string;
  isoDate: string;
  week: TrasaWeek;
  voivodeship: string;
  venue: string;
  confirmed: boolean;
  agendaUrl: string;
  pageUrl: string;
  checkinCode: string;
  speakers: readonly TrasaSpeaker[];
  localPartners: readonly TrasaPartner[];
  venuePartners: readonly TrasaPartner[];
}

export interface TrasaPillar {
  id: string;
  stat: string;
  statLabel: string;
  title: string;
  description: string;
  accentHex: string;
}

export const TRASA_START_ISO = "2027-01-18T09:00:00+01:00";
export const TRASA_HOURS = "9:00–13:00";
export const TRASA_SCHOOL_REGISTER_URL =
  "https://liderzyjutra.com/dla-szkoly/?temat=konferencja#zgloszenie";
export const TRASA_MAIN_SITE_URL = "https://liderzyjutra.com/trasa/";
export const TRASA_DISCORD_URL = "https://discord.gg/X3swhrgRhz";

export const TRASA_SOCIALS: readonly TrasaSocialLink[] = [
  {
    id: "instagram",
    label: "Instagram",
    handle: "@liderzyjutra_official",
    url: "https://www.instagram.com/liderzyjutra_official",
  },
  {
    id: "tiktok",
    label: "TikTok",
    handle: "@liderzyjutra_official",
    url: "https://www.tiktok.com/@liderzyjutra_official",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "Liderzy Jutra",
    url: "https://www.linkedin.com/company/liderzyjutra",
  },
  {
    id: "youtube",
    label: "YouTube",
    handle: "@liderzyjutra",
    url: "https://www.youtube.com/@liderzyjutra",
  },
  {
    id: "facebook",
    label: "Facebook",
    handle: "Liderzy Jutra",
    url: "https://www.facebook.com/profile.php?id=61592532857158",
  },
];

export const TRASA_GLOBAL_PARTNERS: readonly TrasaPartner[] = [
  {
    name: "Ogólnopolska Strefa Talentu",
    role: "Główny Partner Trasy",
    url: "https://ost.edu.pl/",
    logoUrl: "https://liderzyjutra.com/partnerzy/ogolnopolska-strefa-talentu.png",
  },
  {
    name: "SuperMemo",
    role: "Partner merytoryczny",
    url: "https://www.supermemo.com/",
    logoUrl: "https://liderzyjutra.com/partnerzy/supermemo.svg",
  },
  {
    name: "Szubartowski Method",
    role: "Partner merytoryczny",
    url: "https://www.szubartowskimethod.com/",
    logoUrl: null,
  },
];

export const TRASA_EVENT_BENEFITS: readonly TrasaEventBenefit[] = [
  {
    id: "gifts",
    title: "Pakiety i kody partnerów",
    description:
      "Calmsie Plus (3 mies. gratis), Founders Path, Kogito Ventures, SuperMemo, TeenBond i pełny dostęp do platformy.",
    ctaLabel: "Odbierz gifty",
    ctaTo: "/gifty",
  },
  {
    id: "courses",
    title: "Darmowe kursy i certyfikaty A4",
    description:
      "Ucz się kompetencji przyszłości we własnym tempie i odbieraj oficjalne certyfikaty ukończenia A4 z logo partnerów.",
    ctaLabel: "Przeglądaj kursy",
    ctaTo: "/courses",
  },
  {
    id: "pillars-qa",
    title: "4 warsztatowe filary i Q&A",
    description:
      "AI & Vibe Coding, Wystąpienia publiczne, Krytyczne myślenie oraz Innowacyjność biznesowa z praktykami na żywo.",
  },
  {
    id: "discord",
    title: "Społeczność na Discordzie",
    description:
      "Poznaj uczestników ze swojego miasta i całej Polski, dziel się pomysłami i rozwijaj projekty po konferencji.",
    ctaLabel: "Dołącz na Discorda",
    ctaTo: TRASA_DISCORD_URL,
    external: true,
  },
  {
    id: "civitas-survey",
    title: "Badanie naukowe z Uniwersytetem Civitas",
    description:
      "W 100% anonimowy głos młodych, który współtworzy ogólnopolski raport „Młodzi – Głos, Odwaga, Przyszłość”.",
    ctaLabel: "Wypełnij ankietę",
    ctaTo: "/badanie",
  },
];

export const TRASA_WEEK_LABELS: Record<TrasaWeek, string> = {
  1: "Tydzień 1 (18–22.01)",
  2: "Tydzień 2 (25–29.01)",
  3: "Tydzień 3 (01–05.02)",
  4: "Tydzień 4 (08–12.02)",
};

export const TRASA_PILLARS: readonly TrasaPillar[] = [
  {
    id: "ai-vibe-coding",
    stat: "41%",
    statLabel: "uczniów chce warsztatów praktycznych z AI",
    title: "AI & Vibe Coding",
    description:
      "Jak świadomie tworzyć pierwsze prototypy, automatyzacje i projekty z pomocą AI — odpowiedzialnie i bez bezmyślnego kopiowania.",
    accentHex: "#6C5CFF",
  },
  {
    id: "public-speaking",
    stat: "46%",
    statLabel: "młodych chce pewniej mówić przed grupą",
    title: "Wystąpienia publiczne",
    description:
      "Storytelling, praca z tremą, pitch 60-sekundowy oraz budowanie autentycznej marki osobistej na scenie i w sieci.",
    accentHex: "#FFA6CC",
  },
  {
    id: "critical-thinking",
    stat: "40,7%",
    statLabel: "wskazuje krytyczne myślenie jako kluczowe",
    title: "Krytyczne myślenie",
    description:
      "Weryfikacja informacji, rozpoznawanie manipulacji i deepfake'ów oraz podejmowanie samodzielnych decyzji w szumie informacyjnym.",
    accentHex: "#3C22A9",
  },
  {
    id: "business-innovation",
    stat: "78%",
    statLabel: "chce uczyć się przedsiębiorczości w praktyce",
    title: "Innowacyjność biznesowa",
    description:
      "Od problemu w otoczeniu szkoły do pierwszego MVP, pracy zespołowej i realnego wpływu w duchu startupowym.",
    accentHex: "#2E1C2E",
  },
];

export const TRASA_CITIES: readonly TrasaCity[] = [
  {
    "order": 1,
    "slug": "krakow",
    "city": "Kraków",
    "dateLabel": "18.01",
    "isoDate": "2027-01-18",
    "week": 1,
    "voivodeship": "małopolskie",
    "venue": "Uniwersytet SWPS, al. Adama Mickiewicza 3",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-krakow/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/krakow/",
    "checkinCode": "163bc4c814",
    "speakers": [
      {
        "name": "Sebastian Szubartowski",
        "role": "Inicjator projektu Ogólnopolska Strefa Talentu",
        "bio": "Inicjator projektu Ogólnopolska Strefa Talentu Z wykształcenia finansista. Od ponad 20 lat związany z branżą ICT, szczególnie w sferze edukacji. Koordynator projektów edukacyjnych. Lider projektu rozwoju i skalowania Metody Szubartowskiego opartej o praktykę profesora oświaty Ryszarda Szubartowskiego, inicjator Ogólnopolskiej Strefy Talentu – programu mającego na celu stworzenie skutecznego modelu wyszukiwania i rozwijania potencjału uczniów i uczennic. Odpowiada za strategię, partnerstwa oraz współpracę z biznesem, fundacjami i środowiskiem naukowym na rzecz wdrożenia innowacyjnych rozwiązań w polskiej edukacji. Dzięki jego obecności obecni w przystępny poznają zarysy sposobu w jaki od ponad 30 lat naucza profesor Szubartowski.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/sebastian-szubartowski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/sebastian-szubartowski-073780236/"
      },
      {
        "name": "Grzegorz Blazewicz",
        "role": "Founder & Board Member Manago AI",
        "bio": "Polski przedsiębiorca, menedżer oraz inwestor z ponad 20-letnim doświadczeniem w branży technologicznej i marketingowej. Jest założycielem i wieloletnim prezesem SALESmanago – jednej z największych europejskich platform do automatyzacji marketingu dla sektora e-commerce, a obecnie rozwija także projekt Manago AI. Wcześniej zdobywał doświadczenie w agencjach reklamowych w Nowym Jorku i Londynie, pełnił funkcję dyrektora marketingu w firmie Comarch oraz kierował portalem Interia.pl, nadzorując jego sprzedaż do grupy Bauer Media. Błażewicz jest również autorem książek o nowoczesnym marketingu, mentorem startupów oraz współwłaścicielem i inwestorem „Tygodnika Powszechnego”.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/grzegorz-blazewicz.webp",
        "linkedinUrl": "https://www.linkedin.com/in/grzegorzblazewicz/"
      },
      {
        "name": "Tatiana Krawczyńska-Zaucha",
        "role": "Mówca biznesowy",
        "bio": "Dr Tatiana Krawczyńska-Zaucha - laureatka nagrody Harvard University dla Najbardziej Innowacyjnego Nauczyciela Akademickiego w 2023 r. Współpracuje z liderami z Google, Amazon, Cisco, Disney, Warner Bros. Discovery, Lego, czy Boeing.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/tatiana-krawczynska-zaucha.webp",
        "linkedinUrl": "https://www.linkedin.com/in/dr-tatiana-krawczy%C5%84ska-zaucha-mcc-icf/"
      },
      {
        "name": "Justyna Berniak-Woźny",
        "role": "Badaczka, Menedżerka projektów",
        "bio": "Prowadzi badania i wykłada na Uniwersytecie SWPS w Krakowie. Specjalizuje się w zarządzaniu procesami i projektami z zakresu raportowania ESG (środowiska, społecznej odpowiedzialności i ładu korporacyjnego), CSR (społecznej odpowiedzialności biznesu) oraz zrównoważonego rozwoju.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/justyna-berniak-wozny.webp",
        "linkedinUrl": null
      }
    ],
    "localPartners": [],
    "venuePartners": [
      {
        "name": "Uniwersytet SWPS",
        "role": "Uczelnia wspierająca liderów",
        "url": "https://www.swps.pl/",
        "logoUrl": "https://liderzyjutra.com/partnerzy/uniwersytet-swps.png"
      }
    ]
  },
  {
    "order": 2,
    "slug": "kielce",
    "city": "Kielce",
    "dateLabel": "19.01",
    "isoDate": "2027-01-19",
    "week": 1,
    "voivodeship": "świętokrzyskie",
    "venue": "Kieleckie Centrum Kultury, Mała Scena, pl. Moniuszki 2B",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-kielce/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/kielce/",
    "checkinCode": "11b0ab47e7",
    "speakers": [
      {
        "name": "Sebastian Szubartowski",
        "role": "Inicjator projektu Ogólnopolska Strefa Talentu",
        "bio": "Inicjator projektu Ogólnopolska Strefa Talentu Z wykształcenia finansista. Od ponad 20 lat związany z branżą ICT, szczególnie w sferze edukacji. Koordynator projektów edukacyjnych. Lider projektu rozwoju i skalowania Metody Szubartowskiego opartej o praktykę profesora oświaty Ryszarda Szubartowskiego, inicjator Ogólnopolskiej Strefy Talentu – programu mającego na celu stworzenie skutecznego modelu wyszukiwania i rozwijania potencjału uczniów i uczennic. Odpowiada za strategię, partnerstwa oraz współpracę z biznesem, fundacjami i środowiskiem naukowym na rzecz wdrożenia innowacyjnych rozwiązań w polskiej edukacji. Dzięki jego obecności obecni w przystępny poznają zarysy sposobu w jaki od ponad 30 lat naucza profesor Szubartowski.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/sebastian-szubartowski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/sebastian-szubartowski-073780236/"
      }
    ],
    "localPartners": [
      {
        "name": "Świętokrzyskie Centrum Doskonalenia Nauczycieli w Kielcach",
        "role": "Partner lokalny",
        "url": null,
        "logoUrl": "https://liderzyjutra.com/partnerzy/scdn-kielce.png"
      }
    ],
    "venuePartners": [
      {
        "name": "Kieleckie Centrum Kultury",
        "role": "Partner sali",
        "url": "https://www.kck.com.pl/",
        "logoUrl": "https://liderzyjutra.com/partnerzy/kck-kielce.png"
      }
    ]
  },
  {
    "order": 3,
    "slug": "lublin",
    "city": "Lublin",
    "dateLabel": "20.01",
    "isoDate": "2027-01-20",
    "week": 1,
    "voivodeship": "lubelskie",
    "venue": "Lokalizacja w potwierdzeniu",
    "confirmed": false,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-lublin/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/lublin/",
    "checkinCode": "1b2c641d23",
    "speakers": [
      {
        "name": "Sebastian Szubartowski",
        "role": "Inicjator projektu Ogólnopolska Strefa Talentu",
        "bio": "Inicjator projektu Ogólnopolska Strefa Talentu Z wykształcenia finansista. Od ponad 20 lat związany z branżą ICT, szczególnie w sferze edukacji. Koordynator projektów edukacyjnych. Lider projektu rozwoju i skalowania Metody Szubartowskiego opartej o praktykę profesora oświaty Ryszarda Szubartowskiego, inicjator Ogólnopolskiej Strefy Talentu – programu mającego na celu stworzenie skutecznego modelu wyszukiwania i rozwijania potencjału uczniów i uczennic. Odpowiada za strategię, partnerstwa oraz współpracę z biznesem, fundacjami i środowiskiem naukowym na rzecz wdrożenia innowacyjnych rozwiązań w polskiej edukacji. Dzięki jego obecności obecni w przystępny poznają zarysy sposobu w jaki od ponad 30 lat naucza profesor Szubartowski.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/sebastian-szubartowski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/sebastian-szubartowski-073780236/"
      },
      {
        "name": "Mateusz Kozłowski",
        "role": "Założyciel i CEO Techni Schools",
        "bio": "Założyciel i CEO Techni Schools, programista i edukator. W 2019 roku od zera otworzył swoje pierwsze technikum programistyczne. Dziś Techni to szkoły w Warszawie i Lublinie oraz szkoła online Techni Zdalni: łącznie ponad 400 uczniów i ponad 10 mln zł rocznego przychodu. Rozwija Teacher AI, silnik do budowy cyfrowych nauczycieli, oraz Techni Stars, studio i inkubator produktów AI. Inwestuje w startupy jako anioł biznesu i GP w funduszach VC. Autor publikacji naukowych o wykorzystaniu AI w cyberbezpieczeństwie. Mówi o tym, jak AI zmienia pracę, szkołę i biznes. Bez hype'u i bez straszenia.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/mateusz-kozlowski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/matikozlowski/"
      }
    ],
    "localPartners": [],
    "venuePartners": []
  },
  {
    "order": 4,
    "slug": "warszawa",
    "city": "Warszawa",
    "dateLabel": "21.01",
    "isoDate": "2027-01-21",
    "week": 1,
    "voivodeship": "mazowieckie",
    "venue": "Uniwersytet SWPS, sala S201, Chodakowska 19/31",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-warszawa/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/warszawa/",
    "checkinCode": "2678133b05",
    "speakers": [
      {
        "name": "Iwona Borawska",
        "role": "Founder of The Process",
        "bio": "Pomaga firmom i produktom rosnąć. 20 lat na rynku, ponad 2000 klientów. Inwestorka i prowadząca kanału YouTube „O skalowaniu”.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/iwona-borawska.webp",
        "linkedinUrl": "https://www.linkedin.com/in/iwona-borawska/"
      },
      {
        "name": "Sebastian Szubartowski",
        "role": "Inicjator projektu Ogólnopolska Strefa Talentu",
        "bio": "Inicjator projektu Ogólnopolska Strefa Talentu Z wykształcenia finansista. Od ponad 20 lat związany z branżą ICT, szczególnie w sferze edukacji. Koordynator projektów edukacyjnych. Lider projektu rozwoju i skalowania Metody Szubartowskiego opartej o praktykę profesora oświaty Ryszarda Szubartowskiego, inicjator Ogólnopolskiej Strefy Talentu – programu mającego na celu stworzenie skutecznego modelu wyszukiwania i rozwijania potencjału uczniów i uczennic. Odpowiada za strategię, partnerstwa oraz współpracę z biznesem, fundacjami i środowiskiem naukowym na rzecz wdrożenia innowacyjnych rozwiązań w polskiej edukacji. Dzięki jego obecności obecni w przystępny poznają zarysy sposobu w jaki od ponad 30 lat naucza profesor Szubartowski.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/sebastian-szubartowski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/sebastian-szubartowski-073780236/"
      },
      {
        "name": "Martyna Zastawna",
        "role": "Founder Finnavly, mentorka",
        "bio": "Pionierka cyrkularności w Europie. Założycielka jednego z pierwszych cyrkularnych startupów na kontynencie – woshwosh, który zbudowała od podstaw, wprowadziła do świadomości społecznej i do współpracy z największymi firmami, a w 2025 roku odeszła z firmy sprzedając swoje udziały. W tym samym roku założyła Finnavly – innowacyjną platformę finansową (obecnie w fazie budowy). Uznana przez Forbes za Liderkę Zrównoważonego Rozwoju i jedną z najbardziej wpływowych kobiet, wyróżniona przez Fortune. Stypendystka Departamentu Stanu USA, ekspertka Europejskiego Banku Inwestycyjnego, współpracująca z Parlamentem Europejskim i Komisją Europejską. Mówczyni TEDx i międzynarodowych konferencji w Nowym Jorku, Waszyngtonie, Brukseli i Paryżu. Twórczyni nagradzanych akcji społecznych i środowiskowych. Mentorka – osobiście poprowadziła ponad 150 mentee, towarzysząc kolejnemu pokoleniu liderów i liderek",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/martyna-zastawna.webp",
        "linkedinUrl": "https://www.linkedin.com/in/martyna-zastawna/"
      },
      {
        "name": "Jacek Pogorzelski",
        "role": "Adiunkt USWPS",
        "bio": "Adiunkt USWPS, partner zarządzający w BlueFox Sp. z o. o. oraz właściciel Prime Code Ekspert w zakresie strategii marketingowej oraz zarządzania marką i doświadczeniem klienta. Posiada stopień doktora nauk ekonomicznych w zakresie nauk o zarządzaniu oraz ukończone zaawansowane kursy z zakresu innowacyjności i modeli biznesowych na Uniwersytecie Stanforda. Jest także certyfikowanym neurobadaczem. Twórca metod oraz narzędzi planistycznych i analitycznych z zakresu marketingu, innowacyjności, poszukiwania insightów i strategii rynkowej. Pracował z firmami z kilkunastu branż z Polski, Niemiec, Wielkiej Brytanii, Hiszpanii, Rosji, Ukrainy, Kanady i USA. Były wykładowca programów MBA oraz Executive MBA Szkoły Głównej Handlowej oraz The Carlson School of Management Uniwersytetu Minnesoty. Wykładowca studiów podyplomowych Szkoły Głównej Handlowej w Warszawie oraz Uniwersytetu Łódzkiego. Doświadc",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/jacek-pogorzelski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/jacek-pogorzelski-1381722/"
      },
      {
        "name": "Tomasz Kowalski",
        "role": "Founder @forsentia",
        "bio": "Dumny tata dwójki nastolatków i szczęśliwy mąż. Człowiek, który przekroczył metę 10 maratonów, a zawodowo biegnie z 20-letnim doświadczeniem w biznesie, bankowości i finansach. Swą dojrzałość osiągnął w ING, spędzając kilka lat w centrali grupy w Holandii. Następnie w VeloBanku jako dyrektor zarządzający i członek rady nadzorczej spółki leasingowej. Jako akredytowany członek EMCC jest również mentorem w Fundacji Liderek Biznesu oraz założycielem marki Forsentia, gdzie pracuje z przyszłymi CEO, występując również na scenach jako keynote speaker.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/tomasz-kowalski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/tomkow/"
      }
    ],
    "localPartners": [
      {
        "name": "Mazowieckie Samorządowe Centrum Doskonalenia Nauczycieli",
        "role": "Partner lokalny",
        "url": "https://mscdn.pl/",
        "logoUrl": "https://liderzyjutra.com/partnerzy/mscdn.png"
      }
    ],
    "venuePartners": [
      {
        "name": "Uniwersytet SWPS",
        "role": "Uczelnia wspierająca liderów",
        "url": "https://www.swps.pl/",
        "logoUrl": "https://liderzyjutra.com/partnerzy/uniwersytet-swps.png"
      }
    ]
  },
  {
    "order": 5,
    "slug": "olsztyn",
    "city": "Olsztyn",
    "dateLabel": "22.01",
    "isoDate": "2027-01-22",
    "week": 1,
    "voivodeship": "warmińsko-mazurskie",
    "venue": "Lokalizacja w potwierdzeniu",
    "confirmed": false,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-olsztyn/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/olsztyn/",
    "checkinCode": "5e8e2101a3",
    "speakers": [
      {
        "name": "Adrian Połubiński",
        "role": "Front-End Tech Lead",
        "bio": "Aktualnie Frontend Tech-Lead (Billennium). Fullstack Developer/AI Engineer z ponad 10-letnim doświadczeniem w branży IT. Projektuję i rozwijam aplikacje webowe end-to-end – od architektury i backendu, przez frontend, aż po infrastrukturę i wdrożenia. Pracuję głównie z ekosystemem JavaScript/TypeScript, React, Angular, Node.js i rozwiązaniami chmurowymi. Interesuję się architekturą oprogramowania, jakością kodu, wydajnością systemów oraz praktycznym wykorzystaniem AI w procesie tworzenia oprogramowania i budowaniu inteligentnych aplikacji. Poza codziennym programowaniem rozwijam własne projekty, tworzę materiały edukacyjne i dzielę się wiedzą. Lubię rozumieć, jak rzeczy działają pod maską, kwestionować utarte schematy i szukać rozwiązań, które mają sens nie tylko na papierze, ale przede wszystkim w praktyce.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/adrian-polubinski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/adrian-po%C5%82ubi%C5%84ski-281ab2172/"
      },
      {
        "name": "Maciej Martowicz",
        "role": "Head of ZUO",
        "bio": "Buduję silne marki firmowe i osobiste. Pomagam właścicielom firm MŚP i ekspertom freelancerom zarabiać hajs i dominować na rynku l Linkedin strateg | mentor CEO | social selling coach | ex Pepsico Renault Warta Marcopol",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/maciej-martowicz.webp",
        "linkedinUrl": "https://www.linkedin.com/in/coachsamozuo/"
      }
    ],
    "localPartners": [
      {
        "name": "Warmińsko-Mazurski Ośrodek Doskonalenia Nauczycieli w Olsztynie",
        "role": "Partner lokalny",
        "url": null,
        "logoUrl": "https://liderzyjutra.com/partnerzy/wmodn-olsztyn.png"
      },
      {
        "name": "Młodzieżowa Rada Miasta Olsztyna",
        "role": "Partner lokalny",
        "url": null,
        "logoUrl": "https://liderzyjutra.com/partnerzy/mrmo.png"
      }
    ],
    "venuePartners": []
  },
  {
    "order": 6,
    "slug": "trojmiasto",
    "city": "Trójmiasto",
    "dateLabel": "25.01",
    "isoDate": "2027-01-25",
    "week": 2,
    "voivodeship": "pomorskie",
    "venue": "Lokalizacja w potwierdzeniu",
    "confirmed": false,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-sopot/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/trojmiasto/",
    "checkinCode": "20fab13fd1",
    "speakers": [
      {
        "name": "Maciej Kotarski",
        "role": "Dyrektor w Olivia Centre",
        "bio": "Mówca i prelegent, współtwórca i dyrektor w Olivia Centre. Strategia budowy odporności biznesowej, budowa przewag konkurencyjnych w kryzysie, przyszłość pracy, przyszłość CRE. Pozabiznesowo: o życiu z OzN intelektualną.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/maciej-kotarski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/maciej-kotarski-05b6702/"
      },
      {
        "name": "Sebastian Szubartowski",
        "role": "Inicjator projektu Ogólnopolska Strefa Talentu",
        "bio": "Inicjator projektu Ogólnopolska Strefa Talentu Z wykształcenia finansista. Od ponad 20 lat związany z branżą ICT, szczególnie w sferze edukacji. Koordynator projektów edukacyjnych. Lider projektu rozwoju i skalowania Metody Szubartowskiego opartej o praktykę profesora oświaty Ryszarda Szubartowskiego, inicjator Ogólnopolskiej Strefy Talentu – programu mającego na celu stworzenie skutecznego modelu wyszukiwania i rozwijania potencjału uczniów i uczennic. Odpowiada za strategię, partnerstwa oraz współpracę z biznesem, fundacjami i środowiskiem naukowym na rzecz wdrożenia innowacyjnych rozwiązań w polskiej edukacji. Dzięki jego obecności obecni w przystępny poznają zarysy sposobu w jaki od ponad 30 lat naucza profesor Szubartowski.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/sebastian-szubartowski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/sebastian-szubartowski-073780236/"
      },
      {
        "name": "Diana Górzna",
        "role": "Architektka Marek osobistych",
        "bio": "Architektka Marek osobistych, ekspertka LinkedIna i entuzjastka widoczności, która zmienia układ sił. Na co dzień zajmuje się budowaniem marek osobistych, prowadzi konsultacje 1:1, warsztaty dla firm i występuje jako prelegentka. Na LinkedInie zbudowała zaangażowaną społeczność, pokazując, że konsekwentna obecność i dobre relacje mogą przekładać się na konkretne możliwości. Organizatorka TEDxSopotWomen, inicjatorka Śniadań Księżniczek i kobiecych spotkań biznesowych oraz recenzentka książek. Łączy ludzi, inicjuje projekty i lubi udowadniać, że najlepsze rzeczy często zaczynają się od tego, że ktoś odważył się zrobić pierwszy krok",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/diana-gorzna.webp",
        "linkedinUrl": "https://www.linkedin.com/in/dianag%C3%B3rzna/"
      },
      {
        "name": "Marek Wolański",
        "role": "AI Consultant",
        "bio": "",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/marek-wolanski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/marekwolansky/"
      }
    ],
    "localPartners": [
      {
        "name": "Pomorskie Centrum Edukacji Nauczycieli w Gdańsku",
        "role": "Partner lokalny",
        "url": "https://www.pcen.gda.pl/",
        "logoUrl": "https://liderzyjutra.com/partnerzy/pcen-gdansk.png"
      }
    ],
    "venuePartners": []
  },
  {
    "order": 7,
    "slug": "bydgoszcz",
    "city": "Bydgoszcz",
    "dateLabel": "26.01",
    "isoDate": "2027-01-26",
    "week": 2,
    "voivodeship": "kujawsko-pomorskie",
    "venue": "Uniwersytet WSB Merito Bydgoszcz",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-bydgoszcz/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/bydgoszcz/",
    "checkinCode": "9e0d98a711",
    "speakers": [
      {
        "name": "Magdalena Król",
        "role": "HR Managerka",
        "bio": "HR Managerka z sercem, Mentorka i sparing partnerka Zarządów, Coach, Trenerka, Prelegentka. Od ponad 18 lat działa w obszarze HR na stanowiskach managerskich, łącząc perspektywę człowieka i biznesu. Obejmując pełne spektrum działań: kadry, płace, rekrutacje, szkolenia, employer branding. Tworzy HR, który naprawdę działa - blisko ludzi, blisko biznesu i blisko zmiany. Jest właścicielką firmy Queen Solutions, gdzie wspiera organizacje, liderów i zespoły w rozwoju - tym prawdziwym, głębokim, opartym na wartościach. Jako Key Opinion Leader i Top Twórczyni HR na LinkedIn w Polsce wspiera marki w dotarciu z usługami i produktami do HR, budując mosty zamiast barier.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/magdalena-krol.webp",
        "linkedinUrl": "https://www.linkedin.com/in/magdalenakrolhr/"
      }
    ],
    "localPartners": [
      {
        "name": "Kujawsko-Pomorskie Centrum Edukacji Nauczycieli w Bydgoszczy",
        "role": "Partner lokalny",
        "url": "https://www.cen.bydgoszcz.pl/",
        "logoUrl": "https://liderzyjutra.com/partnerzy/kpcen-bydgoszcz.png"
      }
    ],
    "venuePartners": []
  },
  {
    "order": 8,
    "slug": "torun",
    "city": "Toruń",
    "dateLabel": "27.01",
    "isoDate": "2027-01-27",
    "week": 2,
    "voivodeship": "kujawsko-pomorskie",
    "venue": "Aula WNEiZ UMK, ul. Gagarina 13a",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-torun/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/torun/",
    "checkinCode": "a9d7de635b",
    "speakers": [],
    "localPartners": [],
    "venuePartners": [
      {
        "name": "Uniwersytet Mikołaja Kopernika w Toruniu · Wydział Nauk Ekonomicznych i Zarządzania",
        "role": "Uczelnia wspierająca liderów",
        "url": "https://www.econ.umk.pl/",
        "logoUrl": "https://liderzyjutra.com/partnerzy/umk-wneiz.png"
      }
    ]
  },
  {
    "order": 9,
    "slug": "poznan",
    "city": "Poznań",
    "dateLabel": "28.01",
    "isoDate": "2027-01-28",
    "week": 2,
    "voivodeship": "wielkopolskie",
    "venue": "Uniwersytet SWPS, sala A201, Kutrzeby 10",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-poznan/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/poznan/",
    "checkinCode": "fb709d610e",
    "speakers": [
      {
        "name": "Sebastian Szubartowski",
        "role": "Inicjator projektu Ogólnopolska Strefa Talentu",
        "bio": "Inicjator projektu Ogólnopolska Strefa Talentu Z wykształcenia finansista. Od ponad 20 lat związany z branżą ICT, szczególnie w sferze edukacji. Koordynator projektów edukacyjnych. Lider projektu rozwoju i skalowania Metody Szubartowskiego opartej o praktykę profesora oświaty Ryszarda Szubartowskiego, inicjator Ogólnopolskiej Strefy Talentu – programu mającego na celu stworzenie skutecznego modelu wyszukiwania i rozwijania potencjału uczniów i uczennic. Odpowiada za strategię, partnerstwa oraz współpracę z biznesem, fundacjami i środowiskiem naukowym na rzecz wdrożenia innowacyjnych rozwiązań w polskiej edukacji. Dzięki jego obecności obecni w przystępny poznają zarysy sposobu w jaki od ponad 30 lat naucza profesor Szubartowski.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/sebastian-szubartowski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/sebastian-szubartowski-073780236/"
      },
      {
        "name": "Jakub Dwernicki",
        "role": "CEO & Founder at cyber_Folks",
        "bio": "CEO and Founder of cyber_Folks, a Technology Group Trusted by Over 365,000 Clients, Generating Over PLN 615 Million in Annual Revenue. Board Member of Vercom, a Global Developer of Cloud Communication Platforms (CPaaS). Jakub has extensive experience in building consumer-oriented digital companies. He excels in scaling businesses by implementing comprehensive strategies in the areas of business and product development, marketing, sales, and pricing. Jakub has created one of the most innovative product ecosystems for conducting business online. He also has substantial experience in capital transactions. Jakub has participated in two IPOs—first in 2017 with cyber_Folks (then R22) and later in 2021 with Vercom. Additionally, he has executed dozens of M&A transactions, which helped establish a market leader in hosting and domains in Poland and Romania. He subsequently transformed the busin",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/jakub-dwernicki.webp",
        "linkedinUrl": null
      },
      {
        "name": "Magdalena Król",
        "role": "HR Managerka",
        "bio": "HR Managerka z sercem, Mentorka i sparing partnerka Zarządów, Coach, Trenerka, Prelegentka. Od ponad 18 lat działa w obszarze HR na stanowiskach managerskich, łącząc perspektywę człowieka i biznesu. Obejmując pełne spektrum działań: kadry, płace, rekrutacje, szkolenia, employer branding. Tworzy HR, który naprawdę działa - blisko ludzi, blisko biznesu i blisko zmiany. Jest właścicielką firmy Queen Solutions, gdzie wspiera organizacje, liderów i zespoły w rozwoju - tym prawdziwym, głębokim, opartym na wartościach. Jako Key Opinion Leader i Top Twórczyni HR na LinkedIn w Polsce wspiera marki w dotarciu z usługami i produktami do HR, budując mosty zamiast barier.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/magdalena-krol.webp",
        "linkedinUrl": "https://www.linkedin.com/in/magdalenakrolhr/"
      },
      {
        "name": "Andrzej Różański",
        "role": "Trener Wystąpień Publicznych",
        "bio": "Andrzej Różański - Trener Wystąpień Publicznych z 17-letnim doświadczeniem, założyciel Akademii ARBIZ, autor książek poświęconych tremie i sztuce przemawiania. Specjalizuje się w rozwijaniu kompetencji komunikacyjnych liderów, menedżerów, ekspertów i trenerów. Pomaga przełamywać bariery psychologiczne, budować pewność siebie, przemawiać z głowy oraz świadomie wykorzystywać głos i mowę ciała. Uczy działania pomimo tremy. W swojej pracy łączy psychologię wystąpień publicznych z praktycznym treningiem umiejętności komunikacyjnych. Szczególną uwagę poświęca autentyczności, samodzielnemu myśleniu oraz budowaniu wiarygodności mówcy w świecie dynamicznie rozwijających się technologii. Jego motto: „Liderzy mówią, by inspirować – ja pomagam robić to lepiej”.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/andrzej-rozanski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/andrzej-rozanski/"
      },
      {
        "name": "Maciej Krystian Szymański",
        "role": "Senior AI Consultant",
        "bio": "",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/maciej-krystian-szymanski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/maciej-krystian-szymanski/"
      }
    ],
    "localPartners": [
      {
        "name": "Ośrodek Doskonalenia Nauczycieli w Poznaniu",
        "role": "Partner lokalny",
        "url": "https://www.odn.poznan.pl/",
        "logoUrl": "https://liderzyjutra.com/partnerzy/odn-poznan.png"
      }
    ],
    "venuePartners": [
      {
        "name": "Uniwersytet SWPS",
        "role": "Uczelnia wspierająca liderów",
        "url": "https://www.swps.pl/",
        "logoUrl": "https://liderzyjutra.com/partnerzy/uniwersytet-swps.png"
      }
    ]
  },
  {
    "order": 10,
    "slug": "szczecin",
    "city": "Szczecin",
    "dateLabel": "29.01",
    "isoDate": "2027-01-29",
    "week": 2,
    "voivodeship": "zachodniopomorskie",
    "venue": "Uniwersytet WSB Merito Szczecin, aula 302, Śniadeckich 3",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-szczecin/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/szczecin/",
    "checkinCode": "ca36eecc5f",
    "speakers": [
      {
        "name": "Sebastian Szubartowski",
        "role": "Inicjator projektu Ogólnopolska Strefa Talentu",
        "bio": "Inicjator projektu Ogólnopolska Strefa Talentu Z wykształcenia finansista. Od ponad 20 lat związany z branżą ICT, szczególnie w sferze edukacji. Koordynator projektów edukacyjnych. Lider projektu rozwoju i skalowania Metody Szubartowskiego opartej o praktykę profesora oświaty Ryszarda Szubartowskiego, inicjator Ogólnopolskiej Strefy Talentu – programu mającego na celu stworzenie skutecznego modelu wyszukiwania i rozwijania potencjału uczniów i uczennic. Odpowiada za strategię, partnerstwa oraz współpracę z biznesem, fundacjami i środowiskiem naukowym na rzecz wdrożenia innowacyjnych rozwiązań w polskiej edukacji. Dzięki jego obecności obecni w przystępny poznają zarysy sposobu w jaki od ponad 30 lat naucza profesor Szubartowski.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/sebastian-szubartowski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/sebastian-szubartowski-073780236/"
      },
      {
        "name": "Viola Sychowska",
        "role": "President of Toastmasters Szczecin",
        "bio": "Przedsiębiorczyni, organizatorka i mówczyni konferencji TEDx, wieloletnia członkini i była prezeska klubu Toastmasters Szczecin, międzynarodowej organizacji rozwijającej kompetencje w zakresie wystąpień publicznych, komunikacji i przywództwa. Swoim doświadczeniem dzieliła się na scenach TEDx Warsaw Women, EXPO 2025 w Osace oraz AI Connect w Szczecińskiej FIlharmonii. Występowała również podczas wydarzeń organizowanych m.in. przez Polską Agencję Inwestycji i Handlu, Północną Izbę Gospodarczą, Technopark Pomerania oraz Urząd Marszałkowski Województwa Zachodniopomorskiego. Od ponad dekady działa w biznesie. Założyła Wasted Couture, szczecińską markę odzieżową, którą rozwinęła na rynkach międzynarodowych. Jej projekty trafiły m.in. do amerykańskich produkcji Fear the Walking Dead oraz Pretty Little Liars: Original Sin. Obecnie jako założycielka After Future pomaga przedsiębiorcom wdrażać szt",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/viola-sychowska.webp",
        "linkedinUrl": "https://www.linkedin.com/in/violasychowska/"
      }
    ],
    "localPartners": [],
    "venuePartners": []
  },
  {
    "order": 11,
    "slug": "kalisz",
    "city": "Kalisz",
    "dateLabel": "01.02",
    "isoDate": "2027-02-01",
    "week": 3,
    "voivodeship": "wielkopolskie",
    "venue": "Uniwersytet Kaliski, Aula Collegium Oecologicum, Poznańska 201–205",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-kalisz/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/kalisz/",
    "checkinCode": "9ac448b2f8",
    "speakers": [
      {
        "name": "Sebastian Szubartowski",
        "role": "Inicjator projektu Ogólnopolska Strefa Talentu",
        "bio": "Inicjator projektu Ogólnopolska Strefa Talentu Z wykształcenia finansista. Od ponad 20 lat związany z branżą ICT, szczególnie w sferze edukacji. Koordynator projektów edukacyjnych. Lider projektu rozwoju i skalowania Metody Szubartowskiego opartej o praktykę profesora oświaty Ryszarda Szubartowskiego, inicjator Ogólnopolskiej Strefy Talentu – programu mającego na celu stworzenie skutecznego modelu wyszukiwania i rozwijania potencjału uczniów i uczennic. Odpowiada za strategię, partnerstwa oraz współpracę z biznesem, fundacjami i środowiskiem naukowym na rzecz wdrożenia innowacyjnych rozwiązań w polskiej edukacji. Dzięki jego obecności obecni w przystępny poznają zarysy sposobu w jaki od ponad 30 lat naucza profesor Szubartowski.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/sebastian-szubartowski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/sebastian-szubartowski-073780236/"
      },
      {
        "name": "Aneta Wawrzyniak",
        "role": "Ekspertka e-commerce · Mówczyni TEDx",
        "bio": "Od ponad 20 lat związana ze światem logistyki i analityki, specjalizuje się w projektowaniu i doskonaleniu procesów e-commerce. Mówczyni TEDx Nikiszowiec Women (2026), gdzie pokazała perspektywę osób współchorujących. Autorka książki „Dopóki serce bije”, w której dzieli się swoją osobistą historią.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/aneta-wawrzyniak.webp",
        "linkedinUrl": "https://linkedin.com/in/aneta-wawrzyniak"
      }
    ],
    "localPartners": [],
    "venuePartners": [
      {
        "name": "Uniwersytet Kaliski im. Prezydenta Stanisława Wojciechowskiego",
        "role": "Uczelnia wspierająca liderów",
        "url": "https://uniwersytetkaliski.edu.pl/",
        "logoUrl": "https://liderzyjutra.com/partnerzy/uniwersytet-kaliski.png"
      }
    ]
  },
  {
    "order": 12,
    "slug": "zielona-gora",
    "city": "Zielona Góra",
    "dateLabel": "02.02",
    "isoDate": "2027-02-02",
    "week": 3,
    "voivodeship": "lubuskie",
    "venue": "Lokalizacja w potwierdzeniu",
    "confirmed": false,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-zielona-gora/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/zielona-gora/",
    "checkinCode": "08e4d2bffa",
    "speakers": [
      {
        "name": "Sebastian Szubartowski",
        "role": "Inicjator projektu Ogólnopolska Strefa Talentu",
        "bio": "Inicjator projektu Ogólnopolska Strefa Talentu Z wykształcenia finansista. Od ponad 20 lat związany z branżą ICT, szczególnie w sferze edukacji. Koordynator projektów edukacyjnych. Lider projektu rozwoju i skalowania Metody Szubartowskiego opartej o praktykę profesora oświaty Ryszarda Szubartowskiego, inicjator Ogólnopolskiej Strefy Talentu – programu mającego na celu stworzenie skutecznego modelu wyszukiwania i rozwijania potencjału uczniów i uczennic. Odpowiada za strategię, partnerstwa oraz współpracę z biznesem, fundacjami i środowiskiem naukowym na rzecz wdrożenia innowacyjnych rozwiązań w polskiej edukacji. Dzięki jego obecności obecni w przystępny poznają zarysy sposobu w jaki od ponad 30 lat naucza profesor Szubartowski.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/sebastian-szubartowski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/sebastian-szubartowski-073780236/"
      },
      {
        "name": "Agnieszka Kapłon-Kulig",
        "role": "Dyrektor ds. Komunikacji i PR · Dolnośląski Park Innowacji i Nauki",
        "bio": "Dziennikarka, konferansjerka i trenerka wystąpień publicznych. Przez prawie 10 lat pracowała na żywo przed kamerami TVP (m.in. „Fakty”, „Pytanie na śniadanie”, TVP Polonia) i prowadziła dziesiątki kongresów biznesowych i gal, w tym koncert dla kilku tysięcy widzów w Hali Stulecia. Dziś odpowiada za komunikację i PR Dolnośląskiego Parku Innowacji i Nauki i szkoli z wystąpień publicznych oraz pracy przed kamerą.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/agnieszka-kaplon-kulig.webp",
        "linkedinUrl": "https://linkedin.com/in/agnieszka-kaplon-kulig"
      },
      {
        "name": "Piotr Jastrzębski",
        "role": "Prezes · JA Alumni Poland",
        "bio": "Młody lider, współtwórca i Prezes JA Alumni Poland oraz pomysłodawca programu mentoringowego JA Alumni Poland Academy, który wspiera młodych ludzi w stawianiu pierwszych kroków w biznesie. Swoją przygodę z przedsiębiorczością rozpoczął już w liceum, a dziś inspiruje młodych do działania, podejmowania inicjatywy i realizowania własnych pomysłów.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/piotr-jastrzebski.webp",
        "linkedinUrl": "https://linkedin.com/in/piotr-jastrz%C4%99bski-185b4a181"
      }
    ],
    "localPartners": [],
    "venuePartners": []
  },
  {
    "order": 13,
    "slug": "wroclaw",
    "city": "Wrocław",
    "dateLabel": "03.02",
    "isoDate": "2027-02-03",
    "week": 3,
    "voivodeship": "dolnośląskie",
    "venue": "Uniwersytet Ekonomiczny, Aula 1 (CKU), Komandorska 118/120",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-wroclaw-trasa/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/wroclaw/",
    "checkinCode": "841e4ee056",
    "speakers": [
      {
        "name": "Sebastian Szubartowski",
        "role": "Inicjator projektu Ogólnopolska Strefa Talentu",
        "bio": "Inicjator projektu Ogólnopolska Strefa Talentu Z wykształcenia finansista. Od ponad 20 lat związany z branżą ICT, szczególnie w sferze edukacji. Koordynator projektów edukacyjnych. Lider projektu rozwoju i skalowania Metody Szubartowskiego opartej o praktykę profesora oświaty Ryszarda Szubartowskiego, inicjator Ogólnopolskiej Strefy Talentu – programu mającego na celu stworzenie skutecznego modelu wyszukiwania i rozwijania potencjału uczniów i uczennic. Odpowiada za strategię, partnerstwa oraz współpracę z biznesem, fundacjami i środowiskiem naukowym na rzecz wdrożenia innowacyjnych rozwiązań w polskiej edukacji. Dzięki jego obecności obecni w przystępny poznają zarysy sposobu w jaki od ponad 30 lat naucza profesor Szubartowski.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/sebastian-szubartowski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/sebastian-szubartowski-073780236/"
      },
      {
        "name": "Mariusz Majewski",
        "role": "Podróżnik, przedsiębiorca, mówca TEDx",
        "bio": "Podróżnik, przedsiębiorca, mówca TEDx i autor książek „Kongijskie piekło” i „Decyzje pod presją”. Odwiedził wszystkie 193 państwa członkowskie ONZ. W 2024 roku spędził 103 dni w czterech więzieniach Demokratycznej Republiki Konga. Usłyszał wyrok śmierci, który zmieniono na dożywocie. Po powrocie do Polski opowiada o tym, jak podejmować własne decyzje, kiedy wydaje się, że prawie nic już od nas nie zależy.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/mariusz-majewski.webp",
        "linkedinUrl": "https://linkedin.com/in/mariusz-majewski-mowca"
      },
      {
        "name": "Wojciech Jastrzębski",
        "role": "Dr · Projektant cyfrowy · Uniwersytet SWPS",
        "bio": "Twórca multimediów i projektant cyfrowy, adiunkt w Katedrze Grafiki Uniwersytetu SWPS we Wrocławiu. Prowadzi zajęcia z zakresu AI, Creative Coding, grafiki 3D i projektowania produktu cyfrowego. Finalista Hackaday Prize 2022 i 2023. Interesuje się projektowaniem interfejsów immersyjnych, VR, drukiem 3D i prototypowaniem elektroniki.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/wojciech-jastrzebski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/wojciech-jastrz%C4%99bski-a5024a200"
      }
    ],
    "localPartners": [],
    "venuePartners": [
      {
        "name": "Uniwersytet Ekonomiczny we Wrocławiu",
        "role": "Uczelnia wspierająca liderów",
        "url": "https://uew.pl/",
        "logoUrl": "https://liderzyjutra.com/partnerzy/ue-wroclaw.png"
      }
    ]
  },
  {
    "order": 14,
    "slug": "opole",
    "city": "Opole",
    "dateLabel": "04.02",
    "isoDate": "2027-02-04",
    "week": 3,
    "voivodeship": "opolskie",
    "venue": "Politechnika Opolska, Aula 34A, Mikołajczyka 16",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-opole/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/opole/",
    "checkinCode": "fec0a78f63",
    "speakers": [
      {
        "name": "Sebastian Szubartowski",
        "role": "Inicjator projektu Ogólnopolska Strefa Talentu",
        "bio": "Inicjator projektu Ogólnopolska Strefa Talentu Z wykształcenia finansista. Od ponad 20 lat związany z branżą ICT, szczególnie w sferze edukacji. Koordynator projektów edukacyjnych. Lider projektu rozwoju i skalowania Metody Szubartowskiego opartej o praktykę profesora oświaty Ryszarda Szubartowskiego, inicjator Ogólnopolskiej Strefy Talentu – programu mającego na celu stworzenie skutecznego modelu wyszukiwania i rozwijania potencjału uczniów i uczennic. Odpowiada za strategię, partnerstwa oraz współpracę z biznesem, fundacjami i środowiskiem naukowym na rzecz wdrożenia innowacyjnych rozwiązań w polskiej edukacji. Dzięki jego obecności obecni w przystępny poznają zarysy sposobu w jaki od ponad 30 lat naucza profesor Szubartowski.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/sebastian-szubartowski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/sebastian-szubartowski-073780236/"
      },
      {
        "name": "Arkadiusz Mazur",
        "role": "Detektyw, biegły i mediator · NEGOCJATOR",
        "bio": "Detektyw, biegły z zakresu wyceny przedsiębiorstw i mediator z Opola. Kieruje Biurem Detektywistycznym NEGOCJATOR, specjalizującym się w detektywistyce gospodarczej, a w Opolskiej Izbie Gospodarczej pełni funkcję sekretarza Sądu Arbitrażowego. Na co dzień prowadzi rozmowy, w których trzeba zdobyć zaufanie nieprzychylnego rozmówcy i skupić się na sprawie, a nie na emocjach.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/arkadiusz-mazur.webp",
        "linkedinUrl": "https://linkedin.com/in/arkadiusz-mazur-9ab987254"
      },
      {
        "name": "Maciej Maj",
        "role": "Badacz, założyciel · Openfield",
        "bio": "Przedsiębiorca, badacz i założyciel agencji badawczej Openfield. Od ponad 19 lat zawodowo zajmuje się zadawaniem pytań i poszukiwaniem odpowiedzi na to, dlaczego ludzie myślą, podejmują decyzje i zachowują się w określony sposób. Jest przekonany, że w czasach sztucznej inteligencji jedną z najważniejszych kompetencji staje się umiejętność zadawania właściwych pytań i krytycznego myślenia.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/maciej-maj.webp",
        "linkedinUrl": "https://linkedin.com/in/maciejmaj"
      },
      {
        "name": "Krzysiek Buratyński",
        "role": "Lektor filmowy · Trener głosu · VoiceStudio.pl",
        "bio": "Lektor filmowy, trener głosu i wystąpień publicznych, mówca i mentor TEDx, twórca największej polskiej platformy szkoleniowej dla lektorów oraz właściciel studia nagrań VoiceStudio.pl. Drogę do wiedzy o głosie przeszedł od teatru, estrady i musicalu po lektorstwo, dubbing, podcast i public speaking. Przybliża świat emisji głosu, dykcji i lektorstwa w mediach społecznościowych i na szkoleniach we własnym studiu.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/krzysiek-buratynski.webp",
        "linkedinUrl": "https://linkedin.com/in/lepszyglos"
      }
    ],
    "localPartners": [],
    "venuePartners": [
      {
        "name": "Politechnika Opolska",
        "role": "Uczelnia wspierająca liderów",
        "url": "https://po.edu.pl/",
        "logoUrl": "https://liderzyjutra.com/partnerzy/politechnika-opolska.png"
      }
    ]
  },
  {
    "order": 15,
    "slug": "katowice",
    "city": "Katowice",
    "dateLabel": "05.02",
    "isoDate": "2027-02-05",
    "week": 3,
    "voivodeship": "śląskie",
    "venue": "Uniwersytet SWPS, Aula, Techników 9",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-katowice/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/katowice/",
    "checkinCode": "ebb0aa850d",
    "speakers": [
      {
        "name": "Sebastian Szubartowski",
        "role": "Inicjator projektu Ogólnopolska Strefa Talentu",
        "bio": "Inicjator projektu Ogólnopolska Strefa Talentu Z wykształcenia finansista. Od ponad 20 lat związany z branżą ICT, szczególnie w sferze edukacji. Koordynator projektów edukacyjnych. Lider projektu rozwoju i skalowania Metody Szubartowskiego opartej o praktykę profesora oświaty Ryszarda Szubartowskiego, inicjator Ogólnopolskiej Strefy Talentu – programu mającego na celu stworzenie skutecznego modelu wyszukiwania i rozwijania potencjału uczniów i uczennic. Odpowiada za strategię, partnerstwa oraz współpracę z biznesem, fundacjami i środowiskiem naukowym na rzecz wdrożenia innowacyjnych rozwiązań w polskiej edukacji. Dzięki jego obecności obecni w przystępny poznają zarysy sposobu w jaki od ponad 30 lat naucza profesor Szubartowski.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/sebastian-szubartowski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/sebastian-szubartowski-073780236/"
      },
      {
        "name": "Dawid Korzekwa",
        "role": "Prof. dr hab. · CEO SOLU",
        "bio": "Od ponad 25 lat tworzy rozwiązania, dzięki którym marki wchodzą na nowe rynki i budują przewagę konkurencyjną. Działa na styku designu, e-commerce oraz strategii biznesowej, łącząc wiedzę akademicką, praktykę biznesową oraz doświadczenie zdobyte w pracy z liderami rynku. Jako profesor na Akademii Sztuk Pięknych oraz prezes Stowarzyszenia Twórców Grafiki Użytkowej przez lata kształtował standardy projektowania graficznego w Polsce.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/dawid-korzekwa.webp",
        "linkedinUrl": "https://linkedin.com/in/dawid-korzekwa"
      },
      {
        "name": "Agnieszka De Neve",
        "role": "CEO · De Neve International",
        "bio": "TEDx speaker, z wykształcenia psycholożka, przedsiębiorczyni, CEO De Neve International oraz prezeska Fundacji spełniONA. Doświadczenie zdobywała m.in. w Komisji Europejskiej w Brukseli, a od 2019 roku prowadzi własną firmę i ma na koncie ponad 300 wydarzeń na 5 kontynentach. W wystąpieniach łączy wiedzę psychologiczną z doświadczeniem biznesowym, poruszając tematy krytycznego myślenia, komunikacji i zarządzania zmianą.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/agnieszka-de-neve.webp",
        "linkedinUrl": "https://linkedin.com/in/agnieszka-de-neve-0a402521"
      },
      {
        "name": "Jacek Gwóźdź",
        "role": "CEO · JGBC&CO.",
        "bio": "Międzynarodowy ekspert przywództwa, strategii zarządzania i High Performance Mindset z ponad 25-letnim doświadczeniem biznesowym. Były Prezes Zarządu i CFO w globalnej korporacji motoryzacyjnej z listy Fortune Global 500, certyfikowany Executive i Performance Coach oraz mentor. CEO JGBC&CO. i współzałożyciel MINDSETUP SPORT+, marki łączącej świat sportu wyczynowego i biznesu.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/jacek-gwozdz.webp",
        "linkedinUrl": "https://linkedin.com/in/jacekgwozdz"
      },
      {
        "name": "Angelika Dąbek",
        "role": "Specjalistka social media · Niebieski Lis",
        "bio": "Od 11 lat związana z kreatywnym marketingiem w mediach społecznościowych, na co dzień współpracuje z agencją Niebieski Lis. Szkoli, występuje na wydarzeniach o marketingu i publikuje w magazynach branżowych, a także koordynuje i prowadzi eventy, m.in. FASHION_PL Conference i Socialove. Na Instagramie @ika__dabek opowiada, jak tworzyć skuteczne treści regularnie i bez zmęczenia.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/angelika-dabek.webp",
        "linkedinUrl": "https://linkedin.com/in/angelika-dabek"
      },
      {
        "name": "Kuba Masztalski",
        "role": "Automatyzacje i AI · proAutomator",
        "bio": "Soloprzedsiębiorca, który wzmacnia firmy z sektora MŚP, wdrażając automatyzacje i AI w procesach biznesowych. Zaprojektował i wdrożył od A do Z automatyzacje procesów i AI już u kilkudziesięciu klientów, uwalniając setki godzin pracy miesięcznie.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/kuba-masztalski.webp",
        "linkedinUrl": "https://linkedin.com/in/kuba-masztalski"
      },
      {
        "name": "Anna Ledwoń-Blacha",
        "role": "Strateżka marki, trenerka · Brand Witch",
        "bio": "Strateżka marki, trenerka i konsultantka działająca pod marką Brand Witch. Od 16 lat pracuje w marketingu, współtworzyła strategie i szkolenia m.in. dla mBanku, InPostu, Pandory i T-Mobile. Autorka trzech książek wydanych przez Onepress, prelegentka TEDx, wykładowczyni studiów podyplomowych i współzałożycielka CRASH Mondays.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/anna-ledwon-blacha.webp",
        "linkedinUrl": "https://www.linkedin.com/in/annaledwon"
      },
      {
        "name": "Aleksandra Kamińska",
        "role": "Biolożka i edukatorka · Mówczyni TEDx",
        "bio": "Biolożka z pasją do odkrywania tego, co sprawia, że jesteśmy ludźmi. Szczególnie interesują ją biologiczne i ewolucyjne podstawy naszych zachowań, relacji oraz sposobów komunikowania się i współpracy. Wierzy, że zrozumienie naszej natury pozwala lepiej rozumieć siebie i innych, a wiedza o człowieku jest równie ważna w świecie nowych technologii, jak wiedza o samych technologiach.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/aleksandra-kaminska.webp",
        "linkedinUrl": "https://www.linkedin.com/in/aleksandra-a-kaminska"
      }
    ],
    "localPartners": [],
    "venuePartners": [
      {
        "name": "Uniwersytet SWPS",
        "role": "Uczelnia wspierająca liderów",
        "url": "https://www.swps.pl/",
        "logoUrl": "https://liderzyjutra.com/partnerzy/uniwersytet-swps.png"
      }
    ]
  },
  {
    "order": 16,
    "slug": "zywiec",
    "city": "Żywiec",
    "dateLabel": "08.02",
    "isoDate": "2027-02-08",
    "week": 4,
    "voivodeship": "śląskie",
    "venue": "Akademia WSB, ul. KEN 3",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-zywiec/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/zywiec/",
    "checkinCode": "9ad2162684",
    "speakers": [
      {
        "name": "Brygida Janelli",
        "role": "Psycholog, przedsiębiorczyni · StAACja Motyl",
        "bio": "Psycholog, psychodietetyk, przedsiębiorczyni, prezes spółki Wspieram i założycielka przedszkola terapeutycznego StAACja Motyl. Od blisko dekady buduje zespół specjalistów i nim zarządza. Autorka modelu RKP: Relacja, Komunikacja, Potencjał. Pokazuje, jak dzięki budowaniu relacji, zaufaniu i otwartości na różne sposoby myślenia odkrywać potencjał w sobie i w innych.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/brygida-janelli.webp",
        "linkedinUrl": "https://www.linkedin.com/in/brygidajanelli"
      }
    ],
    "localPartners": [],
    "venuePartners": [
      {
        "name": "Akademia WSB",
        "role": "Uczelnia wspierająca liderów",
        "url": "https://wsb.edu.pl/",
        "logoUrl": "https://liderzyjutra.com/partnerzy/akademia-wsb.png"
      }
    ]
  },
  {
    "order": 17,
    "slug": "tarnow",
    "city": "Tarnów",
    "dateLabel": "09.02",
    "isoDate": "2027-02-09",
    "week": 4,
    "voivodeship": "małopolskie",
    "venue": "Akademia Tarnowska, Aula im. Szczepanika (C017), Mickiewicza 8",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-tarnow/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/tarnow/",
    "checkinCode": "5c55da4a94",
    "speakers": [
      {
        "name": "Damian Rogala",
        "role": "Założyciel UpCreUp · Praktyk sprzedaży B2B",
        "bio": "Praktyk sprzedaży B2B, założyciel UpCreUp, autor książki „Telefon do sukcesu” i prelegent TEDxMościce 2026. Zaczynał w call center banku, od rozmowy, która trwała trzydzieści sekund. Cztery miesiące później pobił rekordy zespołu, bo zamiast liczyć na talent, siadał obok najlepszych i spisywał, co robią.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/damian-rogala.webp",
        "linkedinUrl": "https://linkedin.com/in/damianrogala"
      },
      {
        "name": "Maja Heller",
        "role": "Specjalistka social media · MUSTHAVE.MEDIA",
        "bio": "Specjalistka social media z Krakowa, współtwórczyni agencji contentowej MUSTHAVE.MEDIA. Od ponad 10 lat pomaga markom w komunikacji online, łącząc strategię, copywriting i reklamy Meta Ads. Ma za sobą kilkadziesiąt prelekcji i warsztatów, między innymi na Crash Mondays, w IMOK i w ramach cyklu Laboratorium Dobrej Marki.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/maja-heller.webp",
        "linkedinUrl": "https://linkedin.com/in/maja-kaczor"
      },
      {
        "name": "Agnieszka Poliwka",
        "role": "Coachka i trenerka wystąpień publicznych",
        "bio": "Coachka i trenerka wystąpień publicznych. Wspiera przedsiębiorców i przedsiębiorczynie, ekspertów i ekspertki oraz liderów i liderki w przygotowaniu do wystąpień: od konferencji TEDx, przez duże wydarzenia branżowe, po kameralne prezentacje. Prowadzi firmę Agnieszka Poliwka Public Speaking & Relations, w której pomaga mówić z autentycznością, pewnością siebie i realnym wpływem.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/agnieszka-poliwka.webp",
        "linkedinUrl": "https://www.linkedin.com/in/agnieszka-poliwka1"
      }
    ],
    "localPartners": [],
    "venuePartners": []
  },
  {
    "order": 18,
    "slug": "rzeszow",
    "city": "Rzeszów",
    "dateLabel": "10.02",
    "isoDate": "2027-02-10",
    "week": 4,
    "voivodeship": "podkarpackie",
    "venue": "Kino Zorza, sala widowiskowa, 3 Maja 28",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-rzeszow/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/rzeszow/",
    "checkinCode": "0ceee9f336",
    "speakers": [
      {
        "name": "Justyna Kurek-Wdowiak",
        "role": "Coachka talentów Gallupa, konsultantka kariery",
        "bio": "Od 20 lat zajmuje się HR. Pomaga organizacjom budować strategie zarządzania ludźmi i dobre miejsca pracy. Jest coachką talentów Gallupa, konsultantką kariery i trenerką pracującą z modelem Insights Discovery. Najbardziej lubi pomagać ludziom odkrywać ich talenty i odnajdywać własną drogę zawodową, zgodną z ich wartościami i mocnymi stronami.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/justyna-kurek-wdowiak.webp",
        "linkedinUrl": "https://www.linkedin.com/in/justynakurekwdowiak"
      },
      {
        "name": "Katarzyna Leszczyńska-Bohdan",
        "role": "Psycholog biznesu, coach i mentorka",
        "bio": "Zaczynała w marketingu i IT, potem odpowiadała za ludzi i zespoły. Dziś jako psycholog biznesu, coach i mentorka pracuje z założycielami startupów i liderami firm. Pomaga im zrozumieć, co dzieje się w głowie, gdy odpowiedzialności przybywa szybciej niż doświadczenia. Wykłada na AGH i występuje na scenach TEDx, Infoshare i Devoxx.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/katarzyna-leszczynska-bohdan.webp",
        "linkedinUrl": "https://www.linkedin.com/in/kalebo"
      }
    ],
    "localPartners": [],
    "venuePartners": [
      {
        "name": "Kino Zorza",
        "role": "Partner sali",
        "url": null,
        "logoUrl": "https://liderzyjutra.com/partnerzy/kino-zorza-70.png"
      }
    ]
  },
  {
    "order": 19,
    "slug": "lodz",
    "city": "Łódź",
    "dateLabel": "11.02",
    "isoDate": "2027-02-11",
    "week": 4,
    "voivodeship": "łódzkie",
    "venue": "ASP w Łodzi, Akademickie Centrum Designu, Księży Młyn 13/15",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-lodz/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/lodz/",
    "checkinCode": "4e5e0f578d",
    "speakers": [
      {
        "name": "Sebastian Szubartowski",
        "role": "Inicjator projektu Ogólnopolska Strefa Talentu",
        "bio": "Inicjator projektu Ogólnopolska Strefa Talentu Z wykształcenia finansista. Od ponad 20 lat związany z branżą ICT, szczególnie w sferze edukacji. Koordynator projektów edukacyjnych. Lider projektu rozwoju i skalowania Metody Szubartowskiego opartej o praktykę profesora oświaty Ryszarda Szubartowskiego, inicjator Ogólnopolskiej Strefy Talentu – programu mającego na celu stworzenie skutecznego modelu wyszukiwania i rozwijania potencjału uczniów i uczennic. Odpowiada za strategię, partnerstwa oraz współpracę z biznesem, fundacjami i środowiskiem naukowym na rzecz wdrożenia innowacyjnych rozwiązań w polskiej edukacji. Dzięki jego obecności obecni w przystępny poznają zarysy sposobu w jaki od ponad 30 lat naucza profesor Szubartowski.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/sebastian-szubartowski.webp",
        "linkedinUrl": "https://www.linkedin.com/in/sebastian-szubartowski-073780236/"
      },
      {
        "name": "Dominika Kaczorowska-Spychalska",
        "role": "Dr, prof. UŁ · Doradczyni Dziekana WZ UŁ ds. AI",
        "bio": "Doradca Dziekana Wydziału Zarządzania Uniwersytetu Łódzkiego ds. AI i edukacji cyfrowej. Członkini Grupy Roboczej ds. Sztucznej Inteligencji przy Ministerstwie Cyfryzacji i Sekcji Edukacji Cyfrowej Komitetu Informatyki Polskiej Akademii Nauk. W 2025 roku znalazła się w rankingu ekspertów kształtujących polski ekosystem AI opublikowanym przez Marketing i Rynek.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/dominika-kaczorowska-spychalska.webp",
        "linkedinUrl": "https://linkedin.com/in/dr-dominika-kaczorowska-spychalska-prof-uł-25916a172"
      },
      {
        "name": "Jakub Buczko",
        "role": "Komunikacja marki w InPost · Mówca TEDx",
        "bio": "Psycholog z wykształcenia, marketer z wyboru. Na co dzień zajmuje się komunikacją marki w InPost, a doświadczenie zdobywał m.in. w Biedronce, Ringier Axel Springer Polska i Wydawnictwie Znak. Pasjonat psychologii i wystąpień publicznych: mówca TEDx, zwycięzca International Speech Contest Toastmasters 2024 oraz Wicemistrz Polski 2024 w mowach humorystycznych.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/jakub-buczko.webp",
        "linkedinUrl": "https://linkedin.com/in/buczko-jakub"
      },
      {
        "name": "Szymon Kapturkiewicz",
        "role": "Przedsiębiorca technologiczny · CEO InterSynergy",
        "bio": "Przedsiębiorca technologiczny, programista i mentor startupów. Od ponad 20 lat tworzy produkty cyfrowe: założył InterSynergy Software House, współtworzył startupy SWAPP i Andy, pracował przy projektach m.in. dla Disneya, Orange i Siemensa. Pomaga młodym firmom przejść drogę od pomysłu do gotowego produktu.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/szymon-kapturkiewicz.webp",
        "linkedinUrl": "https://www.linkedin.com/in/szymon-kapturkiewicz"
      }
    ],
    "localPartners": [],
    "venuePartners": []
  },
  {
    "order": 20,
    "slug": "bialystok",
    "city": "Białystok",
    "dateLabel": "12.02",
    "isoDate": "2027-02-12",
    "week": 4,
    "voivodeship": "podlaskie",
    "venue": "Uniwersytet Medyczny, CDE „Abecadło Medycyny”, aule 201–202, Szpitalna 37a",
    "confirmed": true,
    "agendaUrl": "https://qr.tapdesk.app/k/lj-bialystok/agenda",
    "pageUrl": "https://liderzyjutra.com/trasa/bialystok/",
    "checkinCode": "4acb459c3b",
    "speakers": [
      {
        "name": "Jakub Szpunar",
        "role": "Psycholog organizacji i zarządzania · Trener",
        "bio": "Psycholog organizacji i zarządzania oraz trener. Od ponad 10 lat prowadzi szkolenia i wspiera menedżerów w rozwijaniu zespołów, m.in. w KRUK, Rossmannie i Media Expert. Pomaga zespołom rozmawiać o tym, co utrudnia im współpracę, i szukać rozwiązań, gdy różnią się zdaniem.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/jakub-szpunar.webp",
        "linkedinUrl": "https://linkedin.com/in/jakub-szpunar-1755b24b"
      },
      {
        "name": "Sebastian Dąbkowski",
        "role": "Założyciel i CEO · Arpeggia Studio",
        "bio": "Przedsiębiorca i architekt oprogramowania, od 2010 roku związany z branżą IT. Specjalizuje się w projektowaniu systemów informatycznych i wykorzystaniu sztucznej inteligencji w biznesie. Prelegent konferencji technologicznych, trener i konsultant, który pomaga organizacjom budować przewagę konkurencyjną dzięki innowacjom.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/sebastian-dabkowski.webp",
        "linkedinUrl": "https://linkedin.com/in/sebastiandabkowski"
      },
      {
        "name": "Artur Małek",
        "role": "Ekspert marki osobistej na LinkedInie",
        "bio": "Pomaga przedsiębiorcom budować markę osobistą na LinkedInie. Prowadził media społecznościowe PayPala w Europie Środkowo-Wschodniej i wygrał dwa globalne konkursy dla startupów. Pracuje zdalnie z Podlasia.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/artur-malek.webp",
        "linkedinUrl": "https://linkedin.com/in/malekartur"
      },
      {
        "name": "Elena Pawęta",
        "role": "Dr · Założycielka IDEAS+LEADERS",
        "bio": "Ekspertka w dziedzinie komunikacji i przywództwa, wykładowczyni Szkoły Głównej Handlowej w Warszawie oraz założycielka firmy szkoleniowej IDEAS+LEADERS. Przez ponad 10 lat organizowała konferencje TEDx i przygotowywała mówców do wystąpień na międzynarodowych scenach. Prowadzi szkolenia dla liderów i zespołów na całym świecie oraz podcast IDEAS+LEADERS o komunikacji, przywództwie i rozwoju osobistym.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/elena-paweta.webp",
        "linkedinUrl": "https://linkedin.com/in/elena-paweta"
      },
      {
        "name": "Paulina Podolak",
        "role": "Marketing i rozwój · Arpeggia Studio",
        "bio": "Pomaga firmom zdobywać klientów, łącząc marketing ze sprzedażą. Przez 8 lat budowała od zera dział marketingu w firmie technologicznej. Obecnie odpowiada za rozwój firmy Arpeggia Studio. Pokaże, jak działa marketing od środka i jak przekonać innych do swojego pomysłu, czy to projektu w szkole, czy własnego biznesu.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/paulina-podolak.webp",
        "linkedinUrl": "https://linkedin.com/in/paulina-podolak"
      },
      {
        "name": "Monika Kamińska",
        "role": "Head of Operations · Eurowool.eu",
        "bio": "",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/monika-kaminska.webp",
        "linkedinUrl": "https://www.linkedin.com/in/monika-kaminska-bia"
      },
      {
        "name": "Maciej Aniserowicz",
        "role": "Przedsiębiorca · Założyciel devstyle",
        "bio": "Przedsiębiorca i były programista z Białegostoku. Założył devstyle i slowbiz, firmy edukacyjne, które bez żadnego inwestora sprzedały kursy online za ponad 80 mln zł. Autor książki „Zawód: Programista” i podcastu DevTalk. Dziś prowadzi swoje firmy razem z zespołem agentów AI.",
        "photoUrl": "https://liderzyjutra.com/prelegenci/duze/maciej-aniserowicz.webp",
        "linkedinUrl": "https://www.linkedin.com/in/maciejaniserowicz"
      }
    ],
    "localPartners": [],
    "venuePartners": []
  }
];

export function getTrasaCityBySlug(slug: string | null | undefined): TrasaCity | undefined {
  if (!slug) return undefined;
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return undefined;
  return TRASA_CITIES.find((item) => item.slug === normalized);
}

export function isValidCityCheckinCode(slug: string, code: string | null | undefined): boolean {
  if (!code) return false;
  const city = getTrasaCityBySlug(slug);
  if (!city) return false;
  return city.checkinCode === code.trim().toLowerCase();
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  started: boolean;
}

export function getCountdownToTrasa(nowMs: number): CountdownParts {
  const targetMs = new Date(TRASA_START_ISO).getTime();
  const diff = targetMs - nowMs;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, started: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, started: false };
}
