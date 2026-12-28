import {
  LESSON_TYPES,
  SUPPORTED_LANGUAGES,
  SYSTEM_ROLE_SLUGS,
  requireDefined,
  validateMicroActivityConfig,
} from "@repo/shared";
import * as dotenv from "dotenv";
import { and, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import {
  categories,
  chapters,
  courses,
  lessons,
  permissionRoles,
  permissionUserRoles,
  tenants,
  users,
} from "../storage/schema";

import { LIDERZY_JUTRA_CATEGORIES, liderzyJutraCourses } from "./liderzy-jutra-courses";
import {
  createNiceCourses,
  ensureSeedCategories,
  refreshSeedSearchDocuments,
} from "./seed-helpers";

import type { DatabasePg } from "../common";
import type { MicroActivityConfig } from "@repo/shared";

dotenv.config({ path: "./.env" });

if (!("DATABASE_URL" in process.env) && !("MIGRATOR_DATABASE_URL" in process.env)) {
  throw new Error("MIGRATOR_DATABASE_URL or DATABASE_URL not found on .env");
}

const connectionString = requireDefined(
  process.env.MIGRATOR_DATABASE_URL || process.env.DATABASE_URL,
  "MIGRATOR_DATABASE_URL or DATABASE_URL is required",
);

const sqlConnect = postgres(connectionString);
const db = drizzle(sqlConnect) as DatabasePg;

interface OlderCourseMicroActivityEntry {
  matchCourseTitle: (normalizedTitle: string) => boolean;
  courseLabel: string;
  chapterDisplayOrder: number;
  title: string;
  description: string;
  estimatedMinutes: number;
  config: MicroActivityConfig;
}

function normalizePolishTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

const OLDER_COURSE_MICRO_ACTIVITIES: OlderCourseMicroActivityEntry[] = [
  // Founder Starter - Chapter 2
  {
    courseLabel: "Founder Starter",
    matchCourseTitle: (t) => t === "founder starter" || t === "founders starter",
    chapterDisplayOrder: 2,
    title: "Dylematy foundera: ICP, PMF i pierwsza sprzedaż",
    description:
      "Przeanalizuj 4 realne sytuacje ze startu startupu i sprawdź, jak Twoje decyzje wpływają na budżet, PMF, sprzedaż i fokus zespołu.",
    estimatedMinutes: 4,
    config: {
      activityType: "dilemma_swipe",
      intro:
        "Wcielasz się w foundera na wczesnym etapie. Każda decyzja zmienia balans między budżetem, PMF, sprzedażą i fokusem.",
      estimatedMinutes: 4,
      summaryTitle: "Podsumowanie Twoich decyzji foundera",
      meters: [
        { id: "cash", label: "Budżet", emoji: "💰", initialValue: 50 },
        { id: "pmf", label: "PMF", emoji: "🎯", initialValue: 50 },
        { id: "sales", label: "Sprzedaż", emoji: "📈", initialValue: 50 },
        { id: "focus", label: "Fokus", emoji: "🧠", initialValue: 50 },
      ],
      cards: [
        {
          id: "fs-d1",
          speaker: "Marek",
          role: "Współzałożyciel produktu",
          emoji: "🧑‍💻",
          situation:
            "Mamy 2 tygodnie do premiery MVP. Jedna firma spoza naszego ICP oferuje mały kontrakt, jeśli dorobimy dla niej 3 niestandardowe funkcje.",
          leftChoice: {
            label: "Bierzemy kontrakt i robimy funkcje",
            effects: { cash: 20, pmf: -15, sales: 5, focus: -20 },
            consequence:
              "Konto się ucieszyło, ale roadmapa rozjechała się w stronę agencji softwareowej zamiast produktu.",
          },
          rightChoice: {
            label: "Odmawiamy i trzymamy się ICP",
            effects: { cash: -5, pmf: 15, sales: 5, focus: 20 },
            consequence:
              "Oszczędziliście czas zespołu na funkcje, których naprawdę szuka główna grupa klientów.",
          },
        },
        {
          id: "fs-d2",
          speaker: "Julia",
          role: "Customer Discovery",
          emoji: "🗣️",
          situation:
            "Zebraliśmy 12 wywiadów. Użytkownicy mówią, że pomysł jest fajny, ale nikt jeszcze nie zapłacił ani złotówki ani nie dał terminu pilotażu.",
          leftChoice: {
            label: "Kodujemy kolejną wersję przed sprzedażą",
            effects: { cash: -15, pmf: -10, sales: -15, focus: -10 },
            consequence:
              "Bez twardego zobowiązania budujesz w ciemno i palisz czas na funkcje bez potwierdzonego popytu.",
          },
          rightChoice: {
            label: "Prosimy o płatny pilotaż na prostym MVP",
            effects: { cash: 10, pmf: 20, sales: 20, focus: 10 },
            consequence:
              "Płatny pilotaż błyskawicznie oddziela uprzejme komplementy od realnego problemu.",
          },
        },
        {
          id: "fs-d3",
          speaker: "Tomek",
          role: "Growth",
          emoji: "📣",
          situation:
            "Chcesz ruszyć z pierwszą sprzedażą. Masz ostatnie 2 000 zł na ten miesiąc: reklamy na wszystkie grupy albo osobisty outreach do 40 dopasowanych firm.",
          leftChoice: {
            label: "Puszczamy szerokie reklamy",
            effects: { cash: -20, pmf: -5, sales: -5, focus: -10 },
            consequence:
              "Kliknięcia są, ale bez zawężonego komunikatu budżet zniknął bez rozmów sprzedażowych.",
          },
          rightChoice: {
            label: "Robimy outreach do 40 firm z ICP",
            effects: { cash: 5, pmf: 15, sales: 20, focus: 15 },
            consequence:
              "Bezpośrednie rozmowy dały pierwsze demo i bezcenny feedback o obiekcjach klientów.",
          },
        },
        {
          id: "fs-d4",
          speaker: "Ania",
          role: "Pierwsza klientka",
          emoji: "⭐",
          situation:
            "Klientka z testów prosi o 90% zniżki na rok, bo mówi, że wtedy chętnie poleci Was znajomym z branży.",
          leftChoice: {
            label: "Zgadzamy się na prawie darmowy rok",
            effects: { cash: -15, pmf: -5, sales: 5, focus: -5 },
            consequence:
              "Nie sprawdziliście realnej gotowości do płacenia, a obsługa wciąż zajmuje czas zespołu.",
          },
          rightChoice: {
            label: "Proponujemy uczciwą cenę i 30-dniowy test",
            effects: { cash: 15, pmf: 10, sales: 15, focus: 10 },
            consequence:
              "Jasne warunki chronią wartość produktu i filtrują klientów, którzy naprawdę go potrzebują.",
          },
        },
      ],
    },
  },
  // Founder Starter - Chapter 3
  {
    courseLabel: "Founder Starter",
    matchCourseTitle: (t) => t === "founder starter" || t === "founders starter",
    chapterDisplayOrder: 3,
    title: "Mity o rolach w startupie: Tech, Sales i Marketing",
    description:
      "Sprawdź 4 popularne stwierdzenia o kompetencjach founderów i zdemaskuj ukryte uproszczenia.",
    estimatedMinutes: 4,
    config: {
      activityType: "fact_check",
      mode: "social_feed",
      intro:
        "Kliknij podejrzane fragmenty w każdym wpisie i porównaj je ze źródłami poniżej. Szukaj uproszczeń i mitów o rolach w startupie.",
      estimatedMinutes: 4,
      items: [
        {
          id: "fs-fc1",
          headerTitle: "Tech-driven Founder",
          headerMeta: "Wpis w sieci startupowej",
          promptOrContext: "Czy samo świetne programowanie wystarczy do sukcesu startupu?",
          segments: [
            {
              id: "s1",
              text: "Dobry produkt techniczny skraca czas wdrażania poprawek i ułatwia eksperymentowanie.",
              isSuspicious: false,
            },
            {
              id: "s2",
              text: "Jeśli kod jest perfekcyjny, klienci zawsze sami znajdą produkt bez żadnej sprzedaży.",
              isSuspicious: true,
              issueLabel: "Mit produktu samograja",
              correction:
                "Nawet najlepszy produkt potrzebuje dystrybucji, komunikacji i aktywnego kontaktu z użytkownikami.",
              explanation:
                "Brak rozmów z rynkiem sprawia, że zespół buduje rozwiązania, których nikt nie szuka.",
            },
          ],
          sources: [
            {
              title: "Notatka z lekcji: Tech-driven Founder",
              snippet:
                "Przewaga technologiczna działa dopiero wtedy, gdy łączy się z regularnym testowaniem hipotez u klientów.",
            },
            {
              title: "Obserwacja z akceleratorów",
              snippet:
                "Większość wczesnych porażek wynika z braku popytu i dystrybucji, nie z jakości kodu.",
            },
          ],
          fallacyQuestion: {
            question: "Jaki błąd myślowy kryje się w zdaniu o perfekcyjnym kodzie?",
            options: [
              "Założenie, że jakość techniczna zastępuje dystrybucję",
              "Zbyt szybkie zatrudnianie działu HR",
              "Przesadne badanie potrzeb klientów",
            ],
            correctIndex: 0,
            explanation:
              "Technologia to środek do rozwiązania problemu, ale bez dotarcia do klienta nie powstaje biznes.",
          },
        },
        {
          id: "fs-fc2",
          headerTitle: "Sales-driven Founder",
          headerMeta: "Komentarz pod artykułem",
          promptOrContext: "Czy sprzedaż na wczesnym etapie to tylko gadanie i zamykanie deali?",
          segments: [
            {
              id: "s1",
              text: "Founder sprzedażowy rozmawia z klientami jeszcze zanim powstanie pełna wersja aplikacji.",
              isSuspicious: false,
            },
            {
              id: "s2",
              text: "W sprzedaży B2B najważniejsze to mówić 90% czasu i nie słuchać obiekcji klienta.",
              isSuspicious: true,
              issueLabel: "Błędny obraz sprzedaży",
              correction:
                "Skuteczna sprzedaż konsultacyjna polega głównie na słuchaniu, zadawaniu pytań i rozumieniu problemu.",
              explanation:
                "Obiekcje klienta to darmowa mapa tego, czego brakuje w produkcie lub przekazie.",
            },
          ],
          sources: [
            {
              title: "Praktyka discovery calls",
              snippet:
                "Najlepsze rozmowy sprzedażowe na starcie to 70% słuchania klienta i 30% doprecyzowania oferty.",
            },
            {
              title: "Notatka z lekcji: Sales-driven Founder",
              snippet:
                "Sprzedaż na wczesnym etapie jest jednocześnie najważniejszym badaniem rynku.",
            },
          ],
        },
        {
          id: "fs-fc3",
          headerTitle: "Marketing-driven Founder",
          headerMeta: "Post influencera biznesowego",
          promptOrContext: "Co naprawdę buduje marketing na początku drogi?",
          segments: [
            {
              id: "s1",
              text: "Jasne pozycjonowanie pomaga odbiorcom w 5 sekund zrozumieć, dla kogo jest produkt.",
              isSuspicious: false,
            },
            {
              id: "s2",
              text: "Jeśli post ma 100 tysięcy wyświetleń, produkt automatycznie osiągnie rentowność.",
              isSuspicious: true,
              issueLabel: "Pułapka vanity metrics",
              correction:
                "Wyświetlenia bez dopasowanej grupy docelowej i konwersji nie przekładają się na przychód.",
              explanation:
                "Ważniejsze od zasięgu są aktywacja, retencja i liczba osób wracających do produktu.",
            },
          ],
          sources: [
            {
              title: "Metryki produktowe",
              snippet:
                "Wskaźniki próżności (zasięg, lajki) nie dowodzą, że klienci realnie korzystają z rozwiązania.",
            },
            {
              title: "Notatka z lekcji: Marketing-driven Founder",
              snippet:
                "Dobry marketing przyciąga właściwych użytkowników i wspiera cały lejek, nie tylko zasięg.",
            },
          ],
        },
        {
          id: "fs-fc4",
          headerTitle: "Równowaga ról w zespole",
          headerMeta: "Wątek na forum młodych liderów",
          promptOrContext: "Czy solo founder musi być mistrzem w każdej dziedzinie?",
          segments: [
            {
              id: "s1",
              text: "Na starcie wystarczy mieć jedną mocną kompetencję wiodącą i uczyć się pozostałych w praktyce.",
              isSuspicious: false,
            },
            {
              id: "s2",
              text: "Startupy zakładane przez ludzi bez dyplomu z zarządzania nie mają szans na pierwszy przychód.",
              isSuspicious: true,
              issueLabel: "Fałszywa bariera wejścia",
              correction:
                "Pierwszy przychód zależy od rozwiązania konkretnego problemu i wykonania, nie od tytułu na dyplomie.",
              explanation:
                "Wielu founderów zaczyna od prostego MVP i uzupełnia brakujące kompetencje mentorami lub współzałożycielami.",
            },
          ],
          sources: [
            {
              title: "Case studies młodych founderów",
              snippet:
                "Najważniejsze na starcie są szybkie uczenie się, rozmowa z użytkownikiem i konsekwentne testy.",
            },
            {
              title: "Zasada komplementarności",
              snippet:
                "Zespoły często łączą osobę techniczną z osobą od sprzedaży lub marketingu.",
            },
          ],
        },
      ],
    },
  },
  // Kogito Ventures x Liderzy Jutra - Chapter 2
  {
    courseLabel: "Kogito Ventures x Liderzy Jutra",
    matchCourseTitle: (t) => t.startsWith("kogito ventures"),
    chapterDisplayOrder: 2,
    title: "Jak myśli fundusz VC? Prawda czy mit",
    description:
      "Zdemaskuj 4 najczęstsze mity o funduszach Venture Capital i sprawdź, jak naprawdę działa model inwestycyjny VC.",
    estimatedMinutes: 4,
    config: {
      activityType: "fact_check",
      mode: "social_feed",
      intro:
        "Przeczytaj krótkie wpisy o Venture Capital i wskaż zdania niezgodne z tym, jak działają fundusze VC.",
      estimatedMinutes: 4,
      items: [
        {
          id: "vc-fc1",
          headerTitle: "Model portfelowy VC",
          headerMeta: "Mit nr 1",
          promptOrContext: "Jak fundusz VC patrzy na potencjalną firmę?",
          segments: [
            {
              id: "s1",
              text: "Fundusze VC inwestują w firmy, które potrafią szybko skalować się na duży rynek.",
              isSuspicious: false,
            },
            {
              id: "s2",
              text: "Każdy dochodowy lokalny biznes z zyskiem 10% rocznie to idealny cel dla funduszu VC.",
              isSuspicious: true,
              issueLabel: "Niezrozumienie power law",
              correction:
                "VC potrzebuje potencjału wielokrotnego wzrostu (często 10x+), aby kilka zwycięzców pokryło straty z pozostałych inwestycji.",
              explanation:
                "Świetna lokalna firma może być wspaniałym biznesem bez VC, ale nie spełnia matematyki funduszu.",
            },
          ],
          sources: [
            {
              title: "Matematyka Venture Capital",
              snippet:
                "W portfelu VC duża część startupów nie zwraca kapitału, a główny wynik generują pojedynczy liderzy.",
            },
            {
              title: "Skalowalność vs rentowność",
              snippet:
                "Biznesy usługowe rosnące liniowo lepiej finansować z przychodów lub kredytu.",
            },
          ],
        },
        {
          id: "vc-fc2",
          headerTitle: "Czy VC kradnie pomysły?",
          headerMeta: "Mit nr 2",
          promptOrContext: "Czy warto wymagać NDA przed pierwszym pitchowaniem do funduszu?",
          segments: [
            {
              id: "s1",
              text: "Inwestorzy oglądają setki pitch decków rocznie i porównują trendy w branży.",
              isSuspicious: false,
            },
            {
              id: "s2",
              text: "Głównym zadaniem funduszy VC jest przejmowanie pomysłów ze slajdów i zakładanie własnych startupów.",
              isSuspicious: true,
              issueLabel: "Przesadzony lęk o pomysł",
              correction:
                "Fundusze zarabiają na inwestowaniu w zespoły, które potrafią pomysł zrealizować, a nie na kopiowaniu slajdów.",
              explanation:
                "Sam pomysł jest wart niewiele bez egzekucji, zespołu i dystrybucji. Reputacja funduszu jest dla niego kluczowa.",
            },
          ],
          sources: [
            {
              title: "Standard rynkowy",
              snippet:
                "Większość funduszy nie podpisuje NDA na etapie pierwszego spotkania z uwagi na liczbę ocenianych projektów.",
            },
            {
              title: "Wartość egzekucji",
              snippet:
                "Inwestorzy szukają unikalnego zespołu i trakcji, nie tajemnicy na jednym slajdzie.",
            },
          ],
        },
        {
          id: "vc-fc3",
          headerTitle: "Rola pieniędzy z rundy",
          headerMeta: "Mit nr 3",
          promptOrContext: "Czy pozyskanie rundy oznacza już wygraną?",
          segments: [
            {
              id: "s1",
              text: "Kapitał od inwestora daje startupowi czas (runway) na przyspieszenie rozwoju produktu i sprzedaży.",
              isSuspicious: false,
            },
            {
              id: "s2",
              text: "Pozyskanie finansowania gwarantuje sukces startupu i zwalnia z pilnowania wydatków.",
              isSuspicious: true,
              issueLabel: "Mylenie paliwa z celem",
              correction:
                "Runda to dopiero paliwo i większa odpowiedzialność za tempo wzrostu oraz realizację kamieni milowych.",
              explanation:
                "Zbyt szybkie palenie gotówki (wysoki burn rate) bez potwierdzonego PMF jest jedną z głównych przyczyn upadku startupów.",
            },
          ],
          sources: [
            {
              title: "Zasada runway",
              snippet:
                "Większość rund planuje się na 18 do 24 miesięcy pracy do osiągnięcia kolejnych wskaźników.",
            },
            {
              title: "Dyscyplina kosztowa",
              snippet:
                "Pieniądze inwestorów nie są przychodem, lecz zobowiązaniem do zbudowania większej wartości firmy.",
            },
          ],
        },
        {
          id: "vc-fc4",
          headerTitle: "Skąd VC ma pieniądze?",
          headerMeta: "Mit nr 4",
          promptOrContext: "Czy partnerzy funduszu rozdają wyłącznie własną gotówkę?",
          segments: [
            {
              id: "s1",
              text: "Fundusz VC zbiera kapitał od tzw. LP (Limited Partners), np. funduszy emerytalnych czy instytucji.",
              isSuspicious: false,
            },
            {
              id: "s2",
              text: "Fundusz nie ma żadnego horyzontu czasowego i może czekać na zwrot inwestycji bez ograniczeń.",
              isSuspicious: true,
              issueLabel: "Brak wiedzy o cyklu funduszu",
              correction:
                "Typowy fundusz działa zwykle około 10 lat i musi zwrócić kapitał z zyskiem swoim inwestorom (LP).",
              explanation:
                "Dlatego fundusze pytają o potencjalną ścieżkę wyjścia (exit) i tempo wzrostu w kolejnych latach.",
            },
          ],
          sources: [
            {
              title: "Struktura funduszu VC",
              snippet:
                "Partnerzy zarządzający (GP) inwestują powierzony kapitał i rozliczają się z wyników przed LP.",
            },
            {
              title: "Horyzont czasowy",
              snippet:
                "Zwykle pierwsze 3 do 5 lat to inwestowanie, a kolejne lata to wsparcie i wyjścia z inwestycji.",
            },
          ],
        },
      ],
    },
  },
  // Kogito Ventures x Liderzy Jutra - Chapter 7
  {
    courseLabel: "Kogito Ventures x Liderzy Jutra",
    matchCourseTitle: (t) => t.startsWith("kogito ventures"),
    chapterDisplayOrder: 7,
    title: "Decyzje założyciela przy rundzie inwestycyjnej",
    description:
      "Przejdź przez 4 dylematy term-sheetowe i balansuj runway, udziały, kontrolę oraz tempo wzrostu.",
    estimatedMinutes: 4,
    config: {
      activityType: "dilemma_swipe",
      intro:
        "Negocjujesz rundę Seed. Każda decyzja przy stole inwestorskim wpływa na runway, udziały, kontrolę i tempo wzrostu.",
      estimatedMinutes: 4,
      summaryTitle: "Twój styl negocjacji rundy",
      meters: [
        { id: "runway", label: "Runway", emoji: "⏳", initialValue: 50 },
        { id: "equity", label: "Udziały", emoji: "🍰", initialValue: 50 },
        { id: "control", label: "Kontrola", emoji: "🧭", initialValue: 50 },
        { id: "growth", label: "Wzrost", emoji: "🚀", initialValue: 50 },
      ],
      cards: [
        {
          id: "vc-d1",
          speaker: "Piotr",
          role: "Partner w funduszu",
          emoji: "💼",
          situation:
            "Masz dwie oferty: wyższa wycena od funduszu bez doświadczenia w branży albo o 20% niższa od inwestora ze świetnym networkingiem (smart money).",
          leftChoice: {
            label: "Wyższa wycena bez wsparcia",
            effects: { runway: 10, equity: 15, control: 5, growth: -15 },
            consequence:
              "Zachowaliście więcej udziałów na papierze, ale kolejne drzwi sprzedażowe otwieracie zupełnie sami.",
          },
          rightChoice: {
            label: "Smart money z niższą wyceną",
            effects: { runway: 5, equity: -10, control: -5, growth: 20 },
            consequence:
              "Mniejsza wycena na start, ale szybkie introsy do klientów przyspieszyły wzrost przed kolejną rundą.",
          },
        },
        {
          id: "vc-d2",
          speaker: "Kasia",
          role: "Prawniczka startupowa",
          emoji: "📜",
          situation:
            "W term sheecie pojawia się zapis o podwojonym pierwszeństwie zwrotu (2x liquidation preference) przy sprzedaży firmy.",
          leftChoice: {
            label: "Podpisujemy, bo zależy nam na czasie",
            effects: { runway: 15, equity: -15, control: -10, growth: 5 },
            consequence:
              "Gotówka wpłynęła szybko, ale przy umiarkowanym exicie prawie cała kwota trafiłaby najpierw do inwestora.",
          },
          rightChoice: {
            label: "Negocjujemy standardowe 1x",
            effects: { runway: -5, equity: 15, control: 10, growth: 5 },
            consequence:
              "Rozmowa trwała dłużej, lecz tabela udziałów i przyszła motywacja zespołu pozostały zdrowe.",
          },
        },
        {
          id: "vc-d3",
          speaker: "Dawid",
          role: "CFO / Doradca",
          emoji: "📊",
          situation:
            "Po zamknięciu rundy macie 18 miesięcy runway. Zespół kusi, żeby od razu zatrudnić 5 osób i podwoić budżet marketingowy.",
          leftChoice: {
            label: "Zatrudniamy szybko całą piątkę",
            effects: { runway: -25, equity: 0, control: -5, growth: 15 },
            consequence:
              "Wzrost przyspieszył, ale runway skurczył się do 9 miesięcy bez marginesu na błędy.",
          },
          rightChoice: {
            label: "Zatrudniamy etapami po wynikach",
            effects: { runway: 20, equity: 0, control: 10, growth: 5 },
            consequence:
              "Zachowaliście bezpieczny zapas gotówki i lepszą pozycję negocjacyjną przed kolejną rundą.",
          },
        },
        {
          id: "vc-d4",
          speaker: "Marta",
          role: "Współzałożycielka",
          emoji: "🤝",
          situation:
            "Inwestor proponuje rundę pomostową (bridge), ale pod warunkiem zmiany strategii na bardziej przewidywalny segment B2B.",
          leftChoice: {
            label: "Tniemy koszty i zostajemy przy wizji",
            effects: { runway: -10, equity: 10, control: 20, growth: -10 },
            consequence:
              "Pełna niezależność decyzyjna, ale trzeba szybko udowodnić trakcję przy małym budżecie.",
          },
          rightChoice: {
            label: "Bierzemy bridge i testujemy B2B",
            effects: { runway: 20, equity: -10, control: -10, growth: 15 },
            consequence:
              "Zyskaliście czas i większy średni przychód z klienta, oddając część swobody strategicznej.",
          },
        },
      ],
    },
  },
  // Digital Wellness Academy - Chapter 4
  {
    courseLabel: "Zatrzymaj się. Zauważ. Wybierz. Digital Wellness Academy",
    matchCourseTitle: (t) => t.startsWith("zatrzymaj sie. zauwaz. wybierz."),
    chapterDisplayOrder: 4,
    title: "Nawyki cyfrowe: Zawsze, Czasami czy Nigdy?",
    description:
      "Przypisz 6 codziennych nawyków ekranowych do właściwego koszyka i zwróć uwagę na sytuacje wyjątkowe.",
    estimatedMinutes: 3,
    config: {
      activityType: "always_sometimes_never",
      intro:
        "Oceń 6 nawyków cyfrowych młodzieży: czy to zasada na Zawsze, Czasami (zależy od sytuacji) czy Nigdy?",
      estimatedMinutes: 3,
      statements: [
        {
          id: "dw-st1",
          text: "Włączanie trybu skupienia lub wyciszenie zbędnych powiadomień podczas nauki do sprawdzianu.",
          correctBucket: "always",
          explanation:
            "Każde powiadomienie wybija uwagę z głębokiej pracy i wydłuża czas nauki.",
        },
        {
          id: "dw-st2",
          text: "Korzystanie z telefonu przed snem w łóżku, aby przeglądać krótkie rolki.",
          correctBucket: "never",
          explanation:
            "Silne bodźce i światło ekranu opóźniają zasypianie oraz obniżają jakość regeneracji.",
        },
        {
          id: "dw-st3",
          text: "Oglądanie krótkich filmów dla rozrywki w ciągu dnia.",
          correctBucket: "sometimes",
          explanation:
            "Rozrywka online jest w porządku, dopóki jest świadomą przerwą, a nie ucieczką od ważnych zadań.",
          conditionPrompt: "Kiedy taki odpoczynek online służy dobrostanowi?",
          conditionOptions: [
            "Gdy ma ustalony limit czasu po zakończeniu nauki",
            "Gdy zastępuje sen lub rozmowę z bliskimi",
          ],
          correctConditionIndex: 0,
        },
        {
          id: "dw-st4",
          text: "Zostawianie telefonu w innym pokoju lub w plecaku podczas spotkania na żywo z przyjaciółmi.",
          correctBucket: "always",
          explanation:
            "Sama obecność ekranu na stole obniża poczucie uważności i jakość rozmowy.",
        },
        {
          id: "dw-st5",
          text: "Sprawdzanie telefonu od razu po przebudzeniu w pierwszych 10 minutach dnia.",
          correctBucket: "sometimes",
          explanation:
            "Wyjątkiem są sytuacje pilne (np. ważny kontakt lub budzik), ale poranne scrollowanie podbija stres już na starcie.",
          conditionPrompt: "Kiedy poranne sięgnięcie po telefon ma sens?",
          conditionOptions: [
            "Gdy czekasz na pilną informację od rodzica lub szkoły",
            "Aby bez celu przewijać feed jeszcze przed wstaniem z łóżka",
          ],
          correctConditionIndex: 0,
        },
        {
          id: "dw-st6",
          text: "Udostępnianie w sieci prywatnego zdjęcia znajomego lub kompromitującego nagrania bez jego zgody.",
          correctBucket: "never",
          explanation:
            "Szanowanie prywatności innych to fundament bezpieczeństwa cyfrowego i dobrych relacji.",
        },
      ],
    },
  },
  // Digital Wellness Academy - Chapter 11
  {
    courseLabel: "Zatrzymaj się. Zauważ. Wybierz. Digital Wellness Academy",
    matchCourseTitle: (t) => t.startsWith("zatrzymaj sie. zauwaz. wybierz."),
    chapterDisplayOrder: 11,
    title: "Codzienne dylematy ekranowe",
    description:
      "Sprawdź w 4 krótkich scenariuszach, jak małe codzienne wybory wpływają na skupienie, sen, relacje i nastrój.",
    estimatedMinutes: 4,
    config: {
      activityType: "dilemma_swipe",
      intro:
        "Każdy dzień to dziesiątki mikro-wyborów wokół telefonu. Przesuń karty i zobacz, jak zmieniają się Twoje 4 zasoby.",
      estimatedMinutes: 4,
      summaryTitle: "Twój bilans cyfrowego dobrostanu",
      meters: [
        { id: "focus", label: "Skupienie", emoji: "🎯", initialValue: 50 },
        { id: "sleep", label: "Sen", emoji: "😴", initialValue: 50 },
        { id: "relations", label: "Relacje", emoji: "🤝", initialValue: 50 },
        { id: "mood", label: "Nastrój", emoji: "🙂", initialValue: 50 },
      ],
      cards: [
        {
          id: "dw-d1",
          speaker: "Ty o 23:15",
          role: "Wieczór przed sprawdzianem",
          emoji: "🌙",
          situation:
            "Jutro ważna klasówka, a w aplikacji właśnie pojawiła się seria śmiesznych rolek od znajomych.",
          leftChoice: {
            label: "Jeszcze tylko 15 minut scrollowania",
            effects: { focus: -15, sleep: -20, relations: 5, mood: -5 },
            consequence:
              "Z 15 minut zrobiła się godzina, a rano trudniej było się skoncentrować na zadaniach.",
          },
          rightChoice: {
            label: "Odkładam telefon poza zasięg łóżka",
            effects: { focus: 15, sleep: 20, relations: 0, mood: 15 },
            consequence:
              "Szybsze zaśnięcie i spokojna głowa rano dały dużo lepszy start przed sprawdzianem.",
          },
        },
        {
          id: "dw-d2",
          speaker: "Czat klasowy",
          role: "Czas na naukę",
          emoji: "💬",
          situation:
            "W trakcie pisania projektu ekran co chwilę rozświetla się nowymi wiadomościami z grupy.",
          leftChoice: {
            label: "Odpisuję na bieżąco w trakcie nauki",
            effects: { focus: -20, sleep: -5, relations: 10, mood: -5 },
            consequence:
              "Zadanie zajęło dwa razy więcej czasu, a zmęczenie wzrosło przez ciągłe przełączanie uwagi.",
          },
          rightChoice: {
            label: "Wyciszam grupę na 45 min i wracam potem",
            effects: { focus: 20, sleep: 5, relations: 5, mood: 10 },
            consequence:
              "Skończyłeś szybciej i później rozmawiałeś na spokojnie bez poczucia winy.",
          },
        },
        {
          id: "dw-d3",
          speaker: "Spotkanie offline",
          role: "Kawiarnia ze znajomymi",
          emoji: "☕",
          situation:
            "Siedzicie razem przy stole, ale na chwilę zapadła cisza. Kusi Cię, żeby zerknąć na feed.",
          leftChoice: {
            label: "Sięgam odruchowo po telefon",
            effects: { focus: -5, sleep: 0, relations: -15, mood: -5 },
            consequence:
              "Rozmowa się urwała, a każdy ze znajomych chwilę później też schował się w swoim ekranie.",
          },
          rightChoice: {
            label: "Zostawiam telefon i pytam, co u nich",
            effects: { focus: 10, sleep: 0, relations: 20, mood: 15 },
            consequence:
              "Chwila ciszy zamieniła się w jedną z najlepszych rozmów w tym tygodniu.",
          },
        },
        {
          id: "dw-d4",
          speaker: "Algorytm",
          role: "Wieczorne wiadomości",
          emoji: "📱",
          situation:
            "Feed podsuwa Ci kolejne sensacyjne i negatywne nagłówki ze świata, choć czujesz już napięcie.",
          leftChoice: {
            label: "Czytam dalej, żeby niczego nie przegapić",
            effects: { focus: -10, sleep: -10, relations: 0, mood: -20 },
            consequence:
              "Doomscrolling podbił bezsilność i niepokój, choć nie dał żadnej konkretnej sprawczości.",
          },
          rightChoice: {
            label: "Zamykam aplikację i idę na krótki spacer",
            effects: { focus: 10, sleep: 10, relations: 5, mood: 20 },
            consequence:
              "Ruch i oddech szybko obniżyły napięcie i przywróciły poczucie kontroli nad uwagą.",
          },
        },
      ],
    },
  },
];

function extractRows(result: unknown): Record<string, unknown>[] {
  if (Array.isArray(result)) {
    return result.filter(
      (item): item is Record<string, unknown> => typeof item === "object" && item !== null,
    );
  }
  if (typeof result === "object" && result !== null && "rows" in result) {
    const rows = (result as { rows: unknown }).rows;
    if (Array.isArray(rows)) {
      return rows.filter(
        (item): item is Record<string, unknown> => typeof item === "object" && item !== null,
      );
    }
  }
  return [];
}

export async function enrichOlderCoursesWithMicroActivities(
  database: DatabasePg,
  tenantId: string,
): Promise<number> {
  const tenantCourses = await database
    .select({
      id: courses.id,
      title: sql<string>`COALESCE(${courses.title}->>${courses.baseLanguage}, ${courses.title}->>'pl', ${courses.title}->>'en', '')`,
    })
    .from(courses)
    .where(and(eq(courses.tenantId, tenantId), eq(courses.isArchived, false)));

  let insertedCount = 0;

  for (const entry of OLDER_COURSE_MICRO_ACTIVITIES) {
    const validation = validateMicroActivityConfig(entry.config);
    if (!validation.valid) {
      throw new Error(
        `Invalid micro-activity config for "${entry.title}": ${validation.errors.join("; ")}`,
      );
    }

    const course = tenantCourses.find((c) => entry.matchCourseTitle(normalizePolishTitle(c.title)));
    if (!course) {
      console.warn(
        `[enrich] Course "${entry.courseLabel}" not found for tenant ${tenantId}; skipping "${entry.title}".`,
      );
      continue;
    }

    const [chapter] = await database
      .select({ id: chapters.id, lessonCount: chapters.lessonCount })
      .from(chapters)
      .where(
        and(
          eq(chapters.tenantId, tenantId),
          eq(chapters.courseId, course.id),
          eq(chapters.displayOrder, entry.chapterDisplayOrder),
        ),
      )
      .limit(1);

    if (!chapter) {
      console.warn(
        `[enrich] Chapter ${entry.chapterDisplayOrder} not found in "${entry.courseLabel}"; skipping "${entry.title}".`,
      );
      continue;
    }

    const existingLessons = await database.execute(sql`
      SELECT id
      FROM lessons
      WHERE tenant_id = ${tenantId}::uuid
        AND chapter_id = ${chapter.id}::uuid
        AND LOWER(COALESCE(title->>'pl', title->>'en', '')) = LOWER(${entry.title})
      LIMIT 1
    `);

    if (extractRows(existingLessons).length > 0) {
      continue;
    }

    const maxOrderRes = await database.execute(sql`
      SELECT COALESCE(MAX(display_order), 0)::int AS max_order, COUNT(*)::int AS total_count
      FROM lessons
      WHERE tenant_id = ${tenantId}::uuid
        AND chapter_id = ${chapter.id}::uuid
    `);
    const statsRow = extractRows(maxOrderRes)[0];
    const maxOrder = typeof statsRow?.max_order === "number" ? statsRow.max_order : 0;
    const totalCount = typeof statsRow?.total_count === "number" ? statsRow.total_count : 0;

    await database.insert(lessons).values({
      chapterId: chapter.id,
      type: LESSON_TYPES.MICRO_ACTIVITY,
      title: { [SUPPORTED_LANGUAGES.PL]: entry.title },
      description: { [SUPPORTED_LANGUAGES.PL]: `<p>${entry.description}</p>` },
      displayOrder: maxOrder + 1,
      isExternal: false,
      durationEstimates: { [SUPPORTED_LANGUAGES.PL]: { totalSeconds: entry.estimatedMinutes * 60 } },
      microActivityConfig: entry.config,
      tenantId,
    });

    await database
      .update(chapters)
      .set({ lessonCount: totalCount + 1 })
      .where(eq(chapters.id, chapter.id));

    insertedCount += 1;
    console.log(
      `[enrich] Added micro-activity "${entry.title}" to "${entry.courseLabel}" ch ${entry.chapterDisplayOrder}.`,
    );
  }

  return insertedCount;
}

/**
 * Idempotent seeder for Liderzy Jutra courses & categories.
 * Safe to run on an existing database: only inserts categories and courses that do not yet exist.
 */
export async function seedLiderzyJutraCourses() {
  try {
    const allTenants = await db.select().from(tenants);

    if (allTenants.length === 0) {
      throw new Error(
        "No tenants found in database. Run `pnpm db:seed` or `pnpm db:seed-prod` first.",
      );
    }

    for (const tenant of allTenants) {
      // Remove legacy "Program Ambasadorski" course and "Wyciskarka Potencjału" category if present
      const deletedCourses = await db
        .delete(courses)
        .where(
          and(
            eq(courses.tenantId, tenant.id),
            sql`(
              LOWER(COALESCE(${courses.title}->>${courses.baseLanguage}, ${courses.title}->>'pl', ${courses.title}->>'en', '')) = 'program ambasadorski'
              OR LOWER(COALESCE(${courses.title}->>'pl', '')) LIKE '%wyciskarka%'
            )`,
          ),
        )
        .returning({ id: courses.id });

      const deletedCategories = await db
        .delete(categories)
        .where(
          and(
            eq(categories.tenantId, tenant.id),
            sql`LOWER(COALESCE(${categories.title}->>${categories.baseLanguage}, ${categories.title}->>'pl', ${categories.title}->>'en', '')) LIKE '%wyciskarka%'`,
          ),
        )
        .returning({ id: categories.id });

      if (deletedCourses.length || deletedCategories.length) {
        console.log(
          `Tenant ${tenant.host}: removed ${deletedCourses.length} Wyciskarka/Ambasadorski course(s) and ${deletedCategories.length} category(ies).`,
        );
      }

      const ensuredCategories = Array.from(
        new Set([...LIDERZY_JUTRA_CATEGORIES, "Rozwój osobisty i mindset"]),
      );
      await ensureSeedCategories(db, ensuredCategories, tenant.id, SUPPORTED_LANGUAGES.PL);

      // Prefer a content creator or admin as course author
      const authorRows = await db
        .select({ id: users.id, roleSlug: permissionRoles.slug })
        .from(users)
        .innerJoin(permissionUserRoles, eq(permissionUserRoles.userId, users.id))
        .innerJoin(permissionRoles, eq(permissionRoles.id, permissionUserRoles.roleId))
        .where(
          and(
            eq(users.tenantId, tenant.id),
            sql`${permissionRoles.slug} IN (${SYSTEM_ROLE_SLUGS.CONTENT_CREATOR}, ${SYSTEM_ROLE_SLUGS.ADMIN})`,
          ),
        );

      const preferredAuthors = [
        ...authorRows
          .filter((r) => r.roleSlug === SYSTEM_ROLE_SLUGS.CONTENT_CREATOR)
          .map((r) => r.id),
        ...authorRows.filter((r) => r.roleSlug === SYSTEM_ROLE_SLUGS.ADMIN).map((r) => r.id),
      ];

      if (preferredAuthors.length === 0) {
        const [anyUser] = await db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.tenantId, tenant.id))
          .limit(1);

        if (!anyUser) {
          console.warn(`Skipping tenant ${tenant.host}: no users found to own courses.`);
          continue;
        }
        preferredAuthors.push(anyUser.id);
      }

      const existingCourses = await db
        .select({
          id: courses.id,
          title: sql<string>`COALESCE(${courses.title}->>${courses.baseLanguage}, ${courses.title}->>'pl', ${courses.title}->>'en')`,
          thumbnailS3Key: courses.thumbnailS3Key,
        })
        .from(courses)
        .where(eq(courses.tenantId, tenant.id));

      // Idempotently restore Founder Starter original S3 WebP cover if replaced by the temporary local JPG.
      const legacyFounderStarterCover = "/course-covers/founders-starter.jpg";
      const originalFounderStarterCover =
        "ff489e76-d992-428b-984a-911e59dde5c7/course/variants/6ab83452-3dae-4b02-bc6b-fedcdcc046b8.webp";
      const restoredFounderStarter = await db
        .update(courses)
        .set({
          thumbnailS3Key: originalFounderStarterCover,
          thumbnailPositionY: 50,
        })
        .where(
          and(
            eq(courses.tenantId, tenant.id),
            sql`(
              EXISTS (
                SELECT 1
                FROM course_slugs cs
                WHERE cs.course_short_id = ${courses.shortId}
                  AND cs.slug = 'founder-starter'
              )
              OR LOWER(COALESCE(${courses.title}->>${courses.baseLanguage}, ${courses.title}->>'pl', ${courses.title}->>'en', '')) IN ('founder starter', 'founders starter')
            )`,
            eq(courses.thumbnailS3Key, legacyFounderStarterCover),
          ),
        )
        .returning({ id: courses.id });

      if (restoredFounderStarter.length > 0) {
        console.log(
          `Tenant ${tenant.host}: restored Founder Starter cover -> ${originalFounderStarterCover} (${restoredFounderStarter.length} row(s)).`,
        );
      }

      // Backfill cover thumbnails for existing seeded courses that don't have one yet
      for (const courseData of liderzyJutraCourses) {
        if (!courseData.thumbnailS3Key) continue;
        const existing = existingCourses.find((c) => c.title === courseData.title);
        if (existing && !existing.thumbnailS3Key) {
          await db
            .update(courses)
            .set({
              thumbnailS3Key: courseData.thumbnailS3Key,
              thumbnailPositionY: courseData.thumbnailPositionY ?? 50,
            })
            .where(eq(courses.id, existing.id));
          console.log(
            `Tenant ${tenant.host}: backfilled thumbnail for "${courseData.title}" -> ${courseData.thumbnailS3Key}.`,
          );
        }
      }

      const existingTitles = new Set(existingCourses.map((c) => c.title));
      const coursesToCreate = liderzyJutraCourses.filter((c) => !existingTitles.has(c.title));

      if (coursesToCreate.length === 0) {
        console.log(`Tenant ${tenant.host}: all Liderzy Jutra courses already exist.`);
      } else {
        await createNiceCourses(preferredAuthors, db, coursesToCreate, tenant.id);
        console.log(
          `Tenant ${tenant.host}: seeded ${coursesToCreate.length} Liderzy Jutra courses (${coursesToCreate.map((c) => c.title).join(", ")}).`,
        );
      }

      const enrichedCount = await enrichOlderCoursesWithMicroActivities(db, tenant.id);
      if (enrichedCount > 0 || coursesToCreate.length > 0) {
        await refreshSeedSearchDocuments(db, tenant.id);
      }
      if (enrichedCount > 0) {
        console.log(
          `Tenant ${tenant.host}: enriched older courses with ${enrichedCount} micro-activity lesson(s).`,
        );
      }
    }
  } finally {
    await sqlConnect.end();
  }
}

if (require.main === module) {
  seedLiderzyJutraCourses()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("Seeding Liderzy Jutra courses failed:", error);
      process.exit(1);
    });
}
