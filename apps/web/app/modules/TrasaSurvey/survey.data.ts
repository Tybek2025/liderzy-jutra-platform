export type SurveyQuestionType = "likert" | "single" | "multi" | "open" | "sentences";

export interface TourCity {
  slug: string;
  name: string;
  date: string;
  venue: string;
  week: 1 | 2 | 3 | 4 | 0;
}

export interface SurveyOption {
  value: string;
  label: string;
  hasOther?: boolean;
}

export interface LikertItem {
  key: string;
  label: string;
}

export interface SentenceItem {
  key: "q15a" | "q15b" | "q15c";
  prefix: string;
}

export interface SurveyQuestion {
  id: string;
  number: string;
  text: string;
  type: SurveyQuestionType;
  helper?: string;
  maxSelect?: number;
  options?: readonly SurveyOption[];
  likertItems?: readonly LikertItem[];
  likertScaleLow?: string;
  likertScaleHigh?: string;
  sentenceItems?: readonly SentenceItem[];
  otherKey?: string;
}

export interface SurveySection {
  id: string;
  roman: string;
  title: string;
  description: string;
  questions: readonly SurveyQuestion[];
}

export interface SurveySummaryCity {
  city: string;
  count: number;
}

export interface SurveySummaryBucket {
  label: string;
  count: number;
}

export interface SurveyLikertAvg {
  sum: number;
  count: number;
  avg: number;
}

export interface SurveyOpenAnswerEntry {
  city: string;
  createdAt: string;
  q9?: string;
  q10?: string;
  q13?: string;
  q14?: string;
  q15a?: string;
  q15b?: string;
  q15c?: string;
  q26?: string;
}

export interface SurveySummaryData {
  totalResponses: number;
  todayResponses: number;
  selectedCity: string;
  byCity: SurveySummaryCity[];
  byAgeGroup: SurveySummaryBucket[];
  bySchoolType: SurveySummaryBucket[];
  optionCounts: Record<string, Record<string, number>>;
  likertAverages: Record<string, SurveyLikertAvg>;
  recentOpenAnswers: SurveyOpenAnswerEntry[];
}

export interface SurveySubmitPayload {
  city: string;
  ageGroup?: string;
  schoolType?: string;
  answers: Record<string, unknown>;
}

export const TOUR_CITIES: readonly TourCity[] = [
  { slug: "krakow", name: "Kraków", date: "18.01.2027", venue: "Uniwersytet SWPS", week: 1 },
  { slug: "kielce", name: "Kielce", date: "19.01.2027", venue: "Kieleckie Centrum Kultury", week: 1 },
  { slug: "lublin", name: "Lublin", date: "20.01.2027", venue: "Lokalizacja w potwierdzeniu", week: 1 },
  { slug: "warszawa", name: "Warszawa", date: "21.01.2027", venue: "Uniwersytet SWPS, S201", week: 1 },
  { slug: "olsztyn", name: "Olsztyn", date: "22.01.2027", venue: "Lokalizacja w potwierdzeniu", week: 1 },
  { slug: "trojmiasto", name: "Trójmiasto", date: "25.01.2027", venue: "Lokalizacja w potwierdzeniu", week: 2 },
  { slug: "bydgoszcz", name: "Bydgoszcz", date: "26.01.2027", venue: "Uniwersytet WSB Merito", week: 2 },
  { slug: "torun", name: "Toruń", date: "27.01.2027", venue: "Aula WNEiZ UMK", week: 2 },
  { slug: "poznan", name: "Poznań", date: "28.01.2027", venue: "Uniwersytet SWPS, A201", week: 2 },
  { slug: "szczecin", name: "Szczecin", date: "29.01.2027", venue: "Uniwersytet WSB Merito", week: 2 },
  { slug: "kalisz", name: "Kalisz", date: "01.02.2027", venue: "Uniwersytet Kaliski", week: 3 },
  { slug: "zielona-gora", name: "Zielona Góra", date: "02.02.2027", venue: "Lokalizacja w potwierdzeniu", week: 3 },
  { slug: "wroclaw", name: "Wrocław", date: "03.02.2027", venue: "Uniwersytet Ekonomiczny", week: 3 },
  { slug: "opole", name: "Opole", date: "04.02.2027", venue: "Politechnika Opolska", week: 3 },
  { slug: "katowice", name: "Katowice", date: "05.02.2027", venue: "Uniwersytet SWPS, Aula", week: 3 },
  { slug: "zywiec", name: "Żywiec", date: "08.02.2027", venue: "Akademia WSB", week: 4 },
  { slug: "tarnow", name: "Tarnów", date: "09.02.2027", venue: "Akademia Tarnowska", week: 4 },
  { slug: "rzeszow", name: "Rzeszów", date: "10.02.2027", venue: "Kino Zorza", week: 4 },
  { slug: "lodz", name: "Łódź", date: "11.02.2027", venue: "ASP Akademickie Centrum Designu", week: 4 },
  { slug: "bialystok", name: "Białystok", date: "12.02.2027", venue: "Uniwersytet Medyczny CDE", week: 4 },
  { slug: "cala-polska", name: "Cała Polska (Online)", date: "2027", venue: "Udział online", week: 0 },
];

export const AGE_GROUPS = ["15 lat", "16 lat", "17 lat", "18 lat", "19 lat"] as const;

export const SCHOOL_TYPES = [
  "Liceum ogólnokształcące",
  "Technikum",
  "Szkoła branżowa",
  "Inna",
] as const;

export const SURVEY_SECTIONS: readonly SurveySection[] = [
  {
    id: "sec-1",
    roman: "I",
    title: "Jak postrzegasz siebie i swoje możliwości?",
    description: "Nie ma dobrych ani złych odpowiedzi — liczy się Twoje autentyczne zdanie.",
    questions: [
      {
        id: "q1",
        number: "1",
        text: "Na ile zgadzasz się z poniższymi stwierdzeniami?",
        type: "likert",
        likertScaleLow: "1 – zdecydowanie nie",
        likertScaleHigh: "5 – zdecydowanie tak",
        likertItems: [
          { key: "q1_1", label: "Mam wpływ na to, jak będzie wyglądała moja przyszłość." },
          { key: "q1_2", label: "Nie boję się wyrażać własnego zdania." },
          { key: "q1_3", label: "Wierzę, że mogę zmieniać rzeczy wokół siebie." },
          { key: "q1_4", label: "Czuję, że dorośli traktują poważnie opinie młodych ludzi." },
          { key: "q1_5", label: "Mam pomysły, które chciałbym/chciałabym zrealizować." },
          { key: "q1_6", label: "Wiem, gdzie i jak mogę zaangażować się w ważne dla mnie sprawy." },
        ],
      },
      {
        id: "q2",
        number: "2",
        text: "Co najbardziej dodaje Ci odwagi i wiary we własne możliwości?",
        type: "multi",
        helper: "Wybierz maksymalnie 3 odpowiedzi.",
        maxSelect: 3,
        otherKey: "q2_other",
        options: [
          { value: "rodzina", label: "Wsparcie rodziny." },
          { value: "przyjaciele", label: "Przyjaciele i rówieśnicy." },
          { value: "nauczyciele", label: "Nauczyciele i mentorzy." },
          { value: "sukcesy", label: "Sukcesy i własne doświadczenia." },
          { value: "pomysly", label: "Możliwość realizowania własnych pomysłów." },
          { value: "inspiracje", label: "Inspirujące osoby, które osiągnęły coś ważnego." },
          { value: "inne", label: "Coś innego — napisz co:", hasOther: true },
        ],
      },
      {
        id: "q3",
        number: "3",
        text: "Co najczęściej powstrzymuje Cię przed zabieraniem głosu lub działaniem?",
        type: "multi",
        helper: "Wybierz maksymalnie 3 odpowiedzi.",
        maxSelect: 3,
        options: [
          { value: "ocena", label: "Strach przed oceną i krytyką." },
          { value: "osmieszenie", label: "Obawa przed ośmieszeniem." },
          { value: "brak-wiary", label: "Brak wiary we własne możliwości." },
          { value: "nic-nie-zmienie", label: "Przekonanie, że i tak niczego nie zmienię." },
          { value: "brak-wsparcia", label: "Brak wsparcia ze strony dorosłych." },
          { value: "brak-czasu", label: "Brak czasu." },
          { value: "nie-wiem", label: "Nie wiem." },
          { value: "nic", label: "Nic mnie nie powstrzymuje." },
        ],
      },
    ],
  },
  {
    id: "sec-2",
    roman: "II",
    title: "Szkoła i świat dorosłych",
    description: "Jak oceniasz przestrzeń do współdecydowania i praktycznej nauki?",
    questions: [
      {
        id: "q4",
        number: "4",
        text: "Czy w Twojej szkole uczniowie mają rzeczywisty wpływ na podejmowane decyzje?",
        type: "single",
        options: [
          { value: "zdecydowanie-tak", label: "Zdecydowanie tak." },
          { value: "raczej-tak", label: "Raczej tak." },
          { value: "trudno-powiedziec", label: "Trudno powiedzieć." },
          { value: "raczej-nie", label: "Raczej nie." },
          { value: "zdecydowanie-nie", label: "Zdecydowanie nie." },
        ],
      },
      {
        id: "q5",
        number: "5",
        text: "W jakich sprawach chciałbyś/chciałabyś mieć większy wpływ?",
        type: "multi",
        helper: "Możesz wybrać kilka odpowiedzi.",
        otherKey: "q5_other",
        options: [
          { value: "program", label: "Program nauczania i sposób prowadzenia lekcji." },
          { value: "atmosfera", label: "Atmosfera i relacje w szkole." },
          { value: "organizacja", label: "Organizacja życia szkolnego." },
          { value: "tematy", label: "Wybór tematów, które są omawiane na zajęciach." },
          { value: "ekologia", label: "Działania społeczne i ekologiczne." },
          { value: "ai-edukacja", label: "Wykorzystanie nowych technologii i AI w edukacji." },
          { value: "inne", label: "Inne decyzje dotyczące młodych ludzi:", hasOther: true },
        ],
      },
      {
        id: "q6",
        number: "6",
        text: "Czego najbardziej brakuje Ci w obecnej edukacji?",
        type: "multi",
        helper: "Wybierz maksymalnie 3 odpowiedzi.",
        maxSelect: 3,
        options: [
          { value: "praktyczna-wiedza", label: "Praktycznej wiedzy o świecie." },
          { value: "kreatywnosc", label: "Rozwijania kreatywności i samodzielnego myślenia." },
          { value: "dyskusja", label: "Umiejętności rozmawiania i dyskutowania." },
          { value: "dorosle-zycie", label: "Przygotowania do dorosłego życia." },
          { value: "finanse", label: "Wiedzy o finansach i przedsiębiorczości." },
          { value: "ai-cyfrowe", label: "Kompetencji cyfrowych i wiedzy o AI." },
          { value: "projekty", label: "Możliwości realizowania własnych projektów." },
          { value: "emocje", label: "Rozmów o emocjach, relacjach i zdrowiu psychicznym." },
          { value: "kontakt-ludzie", label: "Kontaktu z ludźmi, którzy robią ciekawe rzeczy." },
        ],
      },
    ],
  },
  {
    id: "sec-3",
    roman: "III",
    title: "Przyszłość – nadzieje i obawy",
    description: "Jak widzisz najbliższe 10–15 lat?",
    questions: [
      {
        id: "q7",
        number: "7",
        text: "Co najbardziej niepokoi Cię, kiedy myślisz o swojej przyszłości?",
        type: "multi",
        helper: "Wybierz maksymalnie 3 odpowiedzi.",
        maxSelect: 3,
        options: [
          { value: "praca", label: "Trudności ze znalezieniem dobrej pracy." },
          { value: "ekonomia", label: "Niepewność ekonomiczna i koszty życia." },
          { value: "wojny", label: "Wojny i konflikty międzynarodowe." },
          { value: "klimat", label: "Kryzys klimatyczny." },
          { value: "ai", label: "Rozwój sztucznej inteligencji i jego konsekwencje." },
          { value: "ambicje", label: "Brak możliwości realizacji własnych ambicji." },
          { value: "samotnosc", label: "Samotność i trudności w relacjach." },
          { value: "presja", label: "Presja społeczna i oczekiwania innych." },
          { value: "brak-obaw", label: "Nie mam szczególnych obaw." },
        ],
      },
      {
        id: "q8",
        number: "8",
        text: "Co daje Ci największą nadzieję na przyszłość?",
        type: "multi",
        helper: "Wybierz maksymalnie 3 odpowiedzi.",
        maxSelect: 3,
        options: [
          { value: "technologie", label: "Rozwój nowych technologii." },
          { value: "globalny-swiat", label: "Możliwości, jakie daje globalny świat." },
          { value: "mlodzi", label: "Młodzi ludzie i ich pomysły." },
          { value: "wiedza", label: "Możliwość zdobywania wiedzy i nowych kompetencji." },
          { value: "otwartosc", label: "Otwartość i różnorodność." },
          { value: "determinacja", label: "Własna determinacja i samodzielność." },
          { value: "trudno-powiedziec", label: "Trudno powiedzieć." },
        ],
      },
      {
        id: "q9",
        number: "9",
        text: "Jakie trzy umiejętności będą Twoim zdaniem najważniejsze dla młodych ludzi w najbliższych 10–15 latach?",
        type: "open",
        helper: "Pytanie otwarte (opcjonalne).",
      },
    ],
  },
  {
    id: "sec-4",
    roman: "IV",
    title: "Młodzi i ich wpływ na świat",
    description: "Co warto zmienić w Polsce i jakimi tematami żyjesz?",
    questions: [
      {
        id: "q10",
        number: "10",
        text: "Gdybyś miał/miała możliwość zmienić coś w Polsce, co by to było?",
        type: "open",
        helper: "Pytanie otwarte (opcjonalne).",
      },
      {
        id: "q11",
        number: "11",
        text: "Czy chciałbyś/chciałabyś uczestniczyć w projektach, w których młodzi ludzie wspólnie z rówieśnikami z innych krajów (np. z Europy i Afryki) pracują nad rozwiązaniami ważnych problemów społecznych?",
        type: "single",
        options: [
          { value: "zdecydowanie-tak", label: "Zdecydowanie tak." },
          { value: "raczej-tak", label: "Raczej tak." },
          { value: "nie-wiem", label: "Nie wiem." },
          { value: "raczej-nie", label: "Raczej nie." },
          { value: "zdecydowanie-nie", label: "Zdecydowanie nie." },
        ],
      },
      {
        id: "q12",
        number: "12",
        text: "Które z poniższych tematów najbardziej Cię interesują?",
        type: "multi",
        helper: "Wybierz maksymalnie 3 odpowiedzi.",
        maxSelect: 3,
        otherKey: "q12_other",
        options: [
          { value: "ai-tech", label: "Sztuczna inteligencja i technologie przyszłości." },
          { value: "biznes", label: "Przedsiębiorczość i własny biznes." },
          { value: "demokracja", label: "Demokracja, prawa człowieka i społeczeństwo." },
          { value: "klimat", label: "Klimat i ochrona środowiska." },
          { value: "media", label: "Media, komunikacja i walka z dezinformacją." },
          { value: "sztuka", label: "Sztuka, kultura i kreatywność." },
          { value: "przywodztwo", label: "Przywództwo i wpływ na otoczenie." },
          { value: "afryka", label: "Afryka i współczesne wyzwania globalne." },
          { value: "relacje", label: "Relacje międzyludzkie i psychologia." },
          { value: "nauka", label: "Nauka i odkrywanie świata." },
          { value: "inne", label: "Inne — jakie:", hasOther: true },
        ],
      },
    ],
  },
  {
    id: "sec-5",
    roman: "V",
    title: "Twoje pomysły – Twoja przyszłość",
    description: "To serce raportu i manifestu młodego pokolenia.",
    questions: [
      {
        id: "q13",
        number: "13",
        text: "Wyobraź sobie, że dostajesz środki, wsparcie ekspertów i rok czasu na realizację własnego projektu. Co chciałbyś/chciałabyś zrobić?",
        type: "open",
        helper: "Pytanie otwarte (opcjonalne).",
      },
      {
        id: "q14",
        number: "14",
        text: "Czego najbardziej chciałbyś/chciałabyś nauczyć się poza szkołą, a czego obecnie nie masz okazji się nauczyć?",
        type: "open",
        helper: "Pytanie otwarte (opcjonalne).",
      },
      {
        id: "q15",
        number: "15",
        text: "Dokończ trzy zdania:",
        type: "sentences",
        sentenceItems: [
          { key: "q15a", prefix: "Młodzi ludzie powinni mieć prawo do..." },
          { key: "q15b", prefix: "Najbardziej chciałbym/chciałabym, żeby dorośli zrozumieli, że..." },
          { key: "q15c", prefix: "Gdybym nie bał/bała się porażki, to..." },
        ],
      },
    ],
  },
  {
    id: "sec-6",
    roman: "VI",
    title: "Autorytety, przywództwo i sukces",
    description: "Ostatni krok — poznajmy model współpracy i sukcesu Twojego pokolenia.",
    questions: [
      {
        id: "q16",
        number: "16",
        text: "Kogo dzisiaj najbardziej cenisz i uznajesz za autorytet?",
        type: "multi",
        helper: "Wybierz maksymalnie 3 odpowiedzi.",
        maxSelect: 3,
        options: [
          { value: "rodzice", label: "Rodziców i członków rodziny." },
          { value: "nauczyciele", label: "Nauczycieli i wykładowców." },
          { value: "naukowcy", label: "Naukowców i ekspertów." },
          { value: "przedsiebiorcy", label: "Przedsiębiorców i ludzi biznesu." },
          { value: "sportowcy", label: "Sportowców." },
          { value: "artysci", label: "Artystów, muzyków i twórców kultury." },
          { value: "tworcy-net", label: "Twórców internetowych, influencerów i youtuberów." },
          { value: "dzialacze", label: "Działaczy społecznych i ludzi pomagających innym." },
          { value: "liderzy-pub", label: "Przywódców i liderów życia publicznego." },
          { value: "przyjaciele", label: "Przyjaciół i osoby z najbliższego otoczenia." },
          { value: "brak", label: "Nie mam obecnie żadnego autorytetu." },
        ],
      },
      {
        id: "q17",
        number: "17",
        text: "Co sprawia, że dana osoba staje się dla Ciebie autorytetem?",
        type: "multi",
        helper: "Wybierz maksymalnie 3 odpowiedzi.",
        maxSelect: 3,
        options: [
          { value: "wiedza", label: "Wiedza i kompetencje." },
          { value: "uczciwosc", label: "Uczciwość i wiarygodność." },
          { value: "odwaga", label: "Odwaga w głoszeniu własnych poglądów." },
          { value: "sukces-fin", label: "Sukces zawodowy i finansowy." },
          { value: "inspirowanie", label: "Umiejętność inspirowania innych." },
          { value: "wrazliwosc", label: "Wrażliwość społeczna i pomaganie innym." },
          { value: "niezaleznosc", label: "Niezależność i podążanie własną drogą." },
          { value: "autentycznosc", label: "Autentyczność i zgodność słów z czynami." },
          { value: "popularnosc", label: "Popularność i rozpoznawalność." },
        ],
      },
      {
        id: "q18",
        number: "18",
        text: "Która z poniższych ról najbardziej Ci odpowiada?",
        type: "single",
        options: [
          { value: "lider", label: "Chciałbym/chciałabym być liderem i podejmować decyzje." },
          { value: "ekspert", label: "Wolę być ekspertem i odpowiadać za konkretną dziedzinę." },
          { value: "czlonek", label: "Najlepiej czuję się jako członek zespołu, bez kierowania innymi." },
          { value: "wspoldecydujacy", label: "Lubię współdecydować, ale niekoniecznie przewodzić." },
          { value: "zalezy", label: "To zależy od sytuacji i ludzi, z którymi pracuję." },
        ],
      },
      {
        id: "q19",
        number: "19",
        text: "Jaki model kierowania zespołem najbardziej Ci odpowiada?",
        type: "single",
        options: [
          { value: "jeden-lider", label: "Jeden lider wyznacza kierunek i podejmuje decyzje." },
          { value: "koordynator", label: "Lider koordynuje pracę, ale decyzje podejmowane są wspólnie." },
          { value: "rowny-glos", label: "Wszyscy mają równy głos i wspólnie decydują o wszystkim." },
          { value: "rotacyjny", label: "Lider zmienia się w zależności od zadania i kompetencji." },
          { value: "bez-hierarchii", label: "Najlepiej pracuje mi się bez formalnego lidera i hierarchii." },
        ],
      },
      {
        id: "q20",
        number: "20",
        text: "Czy chciałbyś/chciałabyś w przyszłości pełnić funkcję lidera (zespół, firma, organizacja)?",
        type: "single",
        options: [
          { value: "zdecydowanie-tak", label: "Zdecydowanie tak." },
          { value: "raczej-tak", label: "Raczej tak." },
          { value: "nie-wiem", label: "Nie wiem, jeszcze o tym nie myślę." },
          { value: "raczej-nie", label: "Raczej nie." },
          { value: "zdecydowanie-nie", label: "Zdecydowanie nie." },
        ],
      },
      {
        id: "q21",
        number: "21",
        text: "Czym jest dla Ciebie sukces życiowy?",
        type: "multi",
        helper: "Wybierz maksymalnie 3 odpowiedzi.",
        maxSelect: 3,
        options: [
          { value: "zarobki", label: "Wysokie zarobki i niezależność finansowa." },
          { value: "praca", label: "Ciekawa i satysfakcjonująca praca." },
          { value: "dobrostan", label: "Poczucie szczęścia i dobrostan psychiczny." },
          { value: "relacje", label: "Dobre relacje z rodziną i przyjaciółmi." },
          { value: "pasje", label: "Możliwość realizowania własnych pasji i zainteresowań." },
          { value: "prestiz", label: "Rozpoznawalność i prestiż." },
          { value: "wplyw", label: "Wpływ na innych ludzi i otaczający świat." },
          { value: "sens", label: "Poczucie sensu i robienie czegoś ważnego." },
          { value: "wolnosc", label: "Wolność, niezależność i decydowanie o sobie." },
          { value: "stabilnosc", label: "Stabilność i bezpieczeństwo." },
        ],
      },
      {
        id: "q22",
        number: "22",
        text: "Co wybrałbyś/wybrałabyś między trzema ścieżkami zawodowymi?",
        type: "single",
        options: [
          { value: "wysokie-zarobki", label: "Bardzo dobrze płatna praca, ale duża presja i mało czasu wolnego." },
          { value: "rownowaga", label: "Praca dająca satysfakcję i równowagę, ale przeciętne zarobki." },
          { value: "wplyw-spoleczny", label: "Praca umożliwiająca realny wpływ społeczny, bez gwarancji wysokich dochodów." },
        ],
      },
      {
        id: "q23",
        number: "23",
        text: "Jak najchętniej realizujesz zadania i projekty?",
        type: "single",
        options: [
          { value: "samodzielnie", label: "Samodzielnie, najlepiej na własnych zasadach." },
          { value: "maly-zespol", label: "W małym, zgranym zespole." },
          { value: "duzy-zespol", label: "W dużym zespole, w którym każdy ma określoną rolę." },
          { value: "wspolne-decyzje", label: "W zespole, w którym wszyscy wspólnie podejmują decyzje." },
          { value: "zalezy", label: "To zależy od zadania." },
        ],
      },
      {
        id: "q24",
        number: "24",
        text: "Czy Twoim zdaniem szkoła dobrze przygotowuje Cię do pracy zespołowej?",
        type: "single",
        options: [
          { value: "zdecydowanie-tak", label: "Zdecydowanie tak." },
          { value: "raczej-tak", label: "Raczej tak." },
          { value: "trudno-powiedziec", label: "Trudno powiedzieć." },
          { value: "raczej-nie", label: "Raczej nie." },
          { value: "zdecydowanie-nie", label: "Zdecydowanie nie." },
        ],
      },
      {
        id: "q25",
        number: "25",
        text: "W jakim stopniu szkoła pomaga Ci rozwijać następujące umiejętności?",
        type: "likert",
        likertScaleLow: "1 – wcale",
        likertScaleHigh: "5 – w bardzo dużym stopniu",
        likertItems: [
          { key: "q25_1", label: "Krytyczne i samodzielne myślenie" },
          { key: "q25_2", label: "Kreatywność i rozwiązywanie problemów" },
          { key: "q25_3", label: "Praca zespołowa" },
          { key: "q25_4", label: "Komunikacja i argumentowanie" },
          { key: "q25_5", label: "Przywództwo i podejmowanie decyzji" },
          { key: "q25_6", label: "Radzenie sobie z konfliktami" },
          { key: "q25_7", label: "Przedsiębiorczość i inicjatywa" },
          { key: "q25_8", label: "Korzystanie z AI i nowych technologii" },
          { key: "q25_9", label: "Adaptacja do zmian i uczenie się nowych rzeczy" },
        ],
      },
      {
        id: "q26",
        number: "26",
        text: "Jakich trzech kompetencji najbardziej brakuje Ci w szkole, a uważasz je za niezbędne w dorosłym życiu?",
        type: "open",
        helper: "Pytanie otwarte (opcjonalne).",
      },
      {
        id: "q27",
        number: "27",
        text: "Czy uważasz, że młodzi ludzie mają dziś wystarczająco dużo możliwości, aby współdecydować o sprawach dotyczących ich przyszłości?",
        type: "single",
        options: [
          { value: "realny-wplyw", label: "Tak, mamy realny wpływ." },
          { value: "najblizsze-otoczenie", label: "Mamy wpływ, ale głównie na najbliższe otoczenie." },
          { value: "rzadko-uwzgledniaja", label: "Dorośli deklarują, że słuchają, ale rzadko uwzględniają nasze zdanie." },
          { value: "brak-wplywu", label: "Nie mamy rzeczywistego wpływu na ważne decyzje." },
          { value: "nie-zastanawialem", label: "Nie zastanawiałem/am się nad tym." },
        ],
      },
    ],
  },
];

export const EMPTY_SURVEY_SUMMARY: SurveySummaryData = {
  totalResponses: 0,
  todayResponses: 0,
  selectedCity: "all",
  byCity: [],
  byAgeGroup: [],
  bySchoolType: [],
  optionCounts: {},
  likertAverages: {},
  recentOpenAnswers: [],
};

export function getCityBySlug(slug: string): TourCity | undefined {
  return TOUR_CITIES.find((item) => item.slug === slug);
}

export function getCityLabel(slug: string): string {
  if (slug === "all") return "Wszystkie miasta";
  return getCityBySlug(slug)?.name ?? slug;
}

export function getQuestionById(id: string): SurveyQuestion | undefined {
  for (const section of SURVEY_SECTIONS) {
    const found = section.questions.find((q) => q.id === id);
    if (found) return found;
  }
  return undefined;
}

export function getSurveyExportUrl(format: "csv" | "json", city: string): string {
  const params = new URLSearchParams({ format });
  if (city && city !== "all") {
    params.set("city", city);
  }
  return `/api/trasa-survey/export?${params.toString()}`;
}

export interface PendingTrasaClaim {
  token: string;
  city: string;
}

export interface UserTrasaBadgeItem {
  city: string;
  claimedAt: string;
}

export const PENDING_TRASA_CLAIM_KEY = "lj_pending_trasa_claim_v1";

export function savePendingTrasaClaim(claim: PendingTrasaClaim): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PENDING_TRASA_CLAIM_KEY, JSON.stringify(claim));
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function readPendingTrasaClaim(): PendingTrasaClaim | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PENDING_TRASA_CLAIM_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingTrasaClaim>;
    if (typeof parsed.token === "string" && parsed.token.length >= 16 && typeof parsed.city === "string") {
      return { token: parsed.token, city: parsed.city };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearPendingTrasaClaim(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PENDING_TRASA_CLAIM_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export async function submitSurveyResponse(
  payload: SurveySubmitPayload,
): Promise<{ ok: true; id: string; claimToken: string } | { ok: false; error: string }> {
  try {
    const response = await fetch("/api/trasa-survey/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      return { ok: false, error: "Nie udało się zapisać odpowiedzi. Spróbuj ponownie za chwilę." };
    }
    const json = (await response.json()) as { data?: { id?: string; claimToken?: string } };
    return {
      ok: true,
      id: json.data?.id ?? "ok",
      claimToken: json.data?.claimToken ?? "",
    };
  } catch {
    return {
      ok: false,
      error: "Brak połączenia z serwerem ankiety. Sprawdź internet i spróbuj ponownie.",
    };
  }
}

export async function claimTrasaBadge(
  token: string,
): Promise<{ ok: true; badge: UserTrasaBadgeItem; allBadges: UserTrasaBadgeItem[] } | { ok: false; error: string }> {
  try {
    const response = await fetch("/api/trasa-survey/claim-badge", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ token }),
    });
    if (!response.ok) {
      return { ok: false, error: "Nie udało się przypisać odznaki do konta." };
    }
    const json = (await response.json()) as {
      data?: { badge: UserTrasaBadgeItem; allBadges: UserTrasaBadgeItem[] };
    };
    if (!json.data?.badge) {
      return { ok: false, error: "Nieprawidłowa odpowiedź serwera." };
    }
    return { ok: true, badge: json.data.badge, allBadges: json.data.allBadges ?? [json.data.badge] };
  } catch {
    return { ok: false, error: "Błąd sieci podczas odbierania odznaki." };
  }
}

export interface PendingTrasaCheckin {
  city: string;
  code: string;
}

export const PENDING_TRASA_CHECKIN_KEY = "lj_pending_trasa_checkin_v1";

export function savePendingTrasaCheckin(checkin: PendingTrasaCheckin): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PENDING_TRASA_CHECKIN_KEY, JSON.stringify(checkin));
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function readPendingTrasaCheckin(): PendingTrasaCheckin | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PENDING_TRASA_CHECKIN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingTrasaCheckin>;
    if (
      typeof parsed.city === "string" &&
      parsed.city.trim().length > 0 &&
      typeof parsed.code === "string" &&
      parsed.code.trim().length >= 8
    ) {
      return {
        city: parsed.city.trim().toLowerCase(),
        code: parsed.code.trim().toLowerCase(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearPendingTrasaCheckin(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PENDING_TRASA_CHECKIN_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export async function checkinTrasaBadge(
  city: string,
  code: string,
): Promise<
  | {
      ok: true;
      badge: UserTrasaBadgeItem;
      allBadges: UserTrasaBadgeItem[];
      newlyUnlocked: boolean;
    }
  | { ok: false; error: string }
> {
  try {
    const response = await fetch("/api/trasa-survey/checkin-badge", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        city: city.trim().toLowerCase(),
        code: code.trim().toLowerCase(),
      }),
    });
    if (!response.ok) {
      return { ok: false, error: "Nie udało się potwierdzić obecności w mieście." };
    }
    const json = (await response.json()) as {
      data?: {
        badge: UserTrasaBadgeItem;
        allBadges: UserTrasaBadgeItem[];
        newlyUnlocked: boolean;
      };
    };
    if (!json.data?.badge) {
      return { ok: false, error: "Nieprawidłowa odpowiedź serwera." };
    }
    return {
      ok: true,
      badge: json.data.badge,
      allBadges: json.data.allBadges ?? [json.data.badge],
      newlyUnlocked: Boolean(json.data.newlyUnlocked),
    };
  } catch {
    return { ok: false, error: "Błąd sieci podczas zapisywania odznaki miasta." };
  }
}

export async function fetchMyTrasaBadges(): Promise<UserTrasaBadgeItem[]> {
  try {
    const response = await fetch("/api/trasa-survey/my-badges", {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return [];
    const json = (await response.json()) as { data?: { badges?: UserTrasaBadgeItem[] } };
    return Array.isArray(json.data?.badges) ? json.data.badges : [];
  } catch {
    return [];
  }
}

export async function fetchSurveySummary(city: string): Promise<SurveySummaryData | null> {
  try {
    const query = city && city !== "all" ? `?city=${encodeURIComponent(city)}` : "?city=all";
    const response = await fetch(`/api/trasa-survey/summary${query}`, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    const json = (await response.json()) as { data?: SurveySummaryData };
    return json.data ?? null;
  } catch {
    return null;
  }
}
