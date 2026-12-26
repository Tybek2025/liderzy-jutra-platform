import { LESSON_TYPES, MICRO_ACTIVITY_TYPES } from "@repo/shared";

import type { NiceCourseData } from "src/utils/types/test-types";

export const liderzyJutraMicroCourses: NiceCourseData[] = [
  // =========================================================================
  // KURS 1: Budowanie Modeli Biznesowych
  // =========================================================================
  {
    title: "Budowanie Modeli Biznesowych",
    description:
      "<p>Masz pomysł na projekt, aplikację albo lokalną inicjatywę, ale nie wiesz, <strong>jak sprawdzić, czy ktoś za to zapłaci</strong>? Ten kurs zamienia teorię Business Model Canvas w serię krótkich, interaktywnych sesji po 3–5 minut (zero ścian tekstu!).</p><p>W środku czekają: <strong>Talia Stories</strong>, symulacja decyzji <strong>Swipe</strong>, <strong>Macierz 4×4</strong>, sortownik <strong>Zawsze / Czasem / Nigdy</strong>, <strong>Audytor Modeli</strong> oraz zadanie <strong>Zdemaskuj Halucynację AI</strong>.</p>",
    status: "published",
    priceInCents: 0,
    currency: "pln",
    category: "Innowacyjność biznesowa",
    language: "pl",
    hasCertificate: true,
    thumbnailS3Key: "/course-covers/budowanie-modeli-biznesowych.jpg",
    thumbnailPositionY: 50,
    chapters: [
      {
        title: "Rozdział 1: Fundamenty na jednej kartce",
        isFreemium: true,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "9 klocków Business Model Canvas w 3 minuty",
            description: "Poznaj anatomię modelu biznesowego w formacie pionowej talii kart z mikro-pytaniami.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.STORY_DECK,
              subtitle: "Krótka mapa Twojego pierwszego biznesu lub startupu",
              estimatedMinutes: 3,
              cards: [
                {
                  id: "bmc-1",
                  badge: "Karta 1/6",
                  emoji: "🧩",
                  accentColor: "#6C5CFF",
                  title: "Model biznesowy to nie biznesplan",
                  body: "Nikt nie czyta 40 stron założeń, które zdezaktualizują się po pierwszej rozmowie z klientem. Model biznesowy to prosta odpowiedź na pytanie: dla kogo tworzysz wartość, jak ją dostarczasz i jak na tym zarabiasz.",
                  bullets: [
                    "Business Model Canvas mieści się na 1 kartce A4",
                    "Zmieniasz go po każdym teście z realnymi ludźmi",
                  ],
                  takeaway: "Dobry model to hipoteza do przetestowania, nie wyrok.",
                },
                {
                  id: "bmc-2",
                  badge: "Karta 2/6",
                  emoji: "🎯",
                  accentColor: "#FFA6CC",
                  title: "Prawa strona: Klient i Wartość",
                  body: "Zanim zbudujesz aplikację, nazwij konkretnego odbiorcę i jego ból. „Dla wszystkich nastolatków” to nie jest segment klienta — „maturzyści z matematyki rozszerzonej” już tak.",
                  bullets: [
                    "Segmenty klientów (kto ma problem?)",
                    "Propozycja wartości (dlaczego wybierze Ciebie?)",
                    "Kanały i relacje (jak do niego dotrzesz i zatrzymasz?)",
                  ],
                },
                {
                  id: "bmc-3",
                  badge: "Karta 3/6",
                  emoji: "💰",
                  accentColor: "#10B981",
                  title: "Strumienie przychodów — sprawdź test",
                  body: "Pieniądze nie zawsze płyną z jednorazowej sprzedaży. Czasem klient płaci co miesiąc (SaaS), czasem bierzesz prowizję od transakcji (marketplace), a czasem sprzedajesz plan Pro obok darmowego (freemium).",
                  microCheck: {
                    question: "Które zdanie najlepiej opisuje propozycję wartości?",
                    options: [
                      "„Nasza aplikacja ma nowoczesny design i działa na Androidzie”",
                      "„Oszczędzasz 3 godziny tygodniowo na szukaniu sprawdzonych notatek do matury”",
                      "„Chcemy zarabiać 50 000 zł miesięcznie po pierwszym roku”",
                    ],
                    correctIndex: 1,
                    explanation:
                      "Propozycja wartości opisuje mierzalną korzyść lub rozwiązany problem klienta — nie listę funkcji ani cele finansowe firmy.",
                  },
                },
                {
                  id: "bmc-4",
                  badge: "Karta 4/6",
                  emoji: "⚙️",
                  accentColor: "#6C5CFF",
                  title: "Lewa strona: Silnik pod maską",
                  body: "To, czego klient nie widzi, ale za co musisz zapłacić, żeby obietnica działała. Jeśli nie masz kluczowych zasobów lub partnerów, nawet świetny marketing tylko przyspieszy kryzys.",
                  bullets: [
                    "Kluczowe działania (co robisz codziennie?)",
                    "Kluczowe zasoby (ludzie, dane, społeczność, kod)",
                    "Kluczowi partnerzy (np. szkoły, fundacje, dostawcy)",
                  ],
                },
                {
                  id: "bmc-5",
                  badge: "Karta 5/6",
                  emoji: "📉",
                  accentColor: "#EF4444",
                  title: "Struktura kosztów: uważaj na LTV vs CAC",
                  body: "Koszt pozyskania jednego klienta (CAC) musi być wyraźnie niższy niż wartość, jaką ten klient zostawi w całym okresie korzystania z produktu (LTV). W przeciwnym razie im szybciej rośniesz, tym szybciej tracisz pieniądze.",
                  takeaway: "Złota zasada SaaS: celuj w LTV przynajmniej 3× większe niż CAC.",
                },
                {
                  id: "bmc-6",
                  badge: "Karta 6/6",
                  emoji: "✅",
                  accentColor: "#10B981",
                  title: "Twój pierwszy eksperyment",
                  body: "Nie pisz kodu przez pół roku. Pokaż prosty landing page lub prototyp w Figmie 10 osobom z grupy docelowej i zobacz, kto naprawdę zapisze się na listę lub zapłaci za pilotaż.",
                  microCheck: {
                    question: "Jaki jest najsilniejszy dowód na to, że model ma sens?",
                    options: [
                      "Znajomi powiedzieli: „Fajny pomysł, na pewno wypali!”",
                      "Post na TikToku zebrał 200 polubień",
                      "Pierwsze osoby zostawiły realny depozyt lub regularnie wracają co tydzień",
                    ],
                    correctIndex: 2,
                    explanation:
                      "Komplementy są darmowe. Prawdziwą walidacją jest zmiana zachowania: powroty, czas lub płatność klienta.",
                  },
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.CONTENT,
            title: "Walidacja problemu zanim napiszesz linijkę kodu",
            description:
              "<p>Zanim wydasz pieniądze na aplikację albo kampanię reklamową, zrób <strong>10 krótkich rozmów</strong> z ludźmi, którzy naprawdę mają problem, jaki chcesz rozwiązać.</p><h3>Zasada „The Mom Test” w 3 zdaniach</h3><ul><li>Nie pytaj: <em>„Czy kupiłbyś moją aplikację?”</em> (ludzie skłamią z grzeczności).</li><li>Pytaj o przeszłość: <em>„Kiedy ostatnio miałeś ten problem? Jak go wtedy rozwiązałeś?”</em></li><li>Jeśli ktoś nie próbował go jeszcze rozwiązać, prawdopodobnie nie jest to dla niego bolesne.</li></ul><p>Sprawdź poniżej 3 <strong>punkty kontrolne</strong>, które pomogą Ci przemyśleć kolejną decyzję na etapie walidacji.</p>",
            interactiveCheckpoints: [
              {
                id: "bmc-cp-1",
                timestampSec: 20,
                question: "Rozmawiasz z kolegą o pomyśle na aplikację do dzielenia się notatkami. Które pytanie jest najlepsze?",
                options: [
                  "„Czy korzystałbyś z aplikacji, która ma ładne notatki?”",
                  "„Opowiedz, jak dokładnie przygotowywałeś się do ostatniego sprawdzianu z historii i co Cię najbardziej wkurzało?”",
                  "„Ile maksymalnie zapłaciłbyś za nasz abonament?”",
                ],
                correctOptionIndex: 1,
                explanation:
                  "Pytanie o realne zachowanie z przeszłości ujawnia prawdziwe nawyki i bolączki zamiast hipotetycznych obietnic.",
              },
              {
                id: "bmc-cp-2",
                timestampSec: 55,
                question: "Zbudowałeś prosty formularz zapisu na testy (waitlistę) i wysłałeś go do 30 maturzystów. Jak ocenić wynik: 0 zapisów?",
                options: [
                  "To cenny sygnał — wróć do rozmów i sprawdź, czy problem lub komunikat nie są obok ich realnej potrzeby.",
                  "To na pewno wina koloru przycisku; dodaj kolejne 5 funkcji i wyślij jeszcze raz.",
                  "Pomiń testy i od razu zacznij pisać pełną aplikację mobilną.",
                ],
                correctOptionIndex: 0,
                explanation:
                  "Brak konwersji przed napisaniem kodu oszczędza miesiące pracy. Najpierw sprawdź problem i obietnicę wartości.",
              },
              {
                id: "bmc-cp-3",
                timestampSec: 90,
                question: "Co najlepiej przetestować jako pierwsze w nowym modelu biznesowym?",
                options: [
                  "Logo i nazwę spółki w KRS",
                  "Najbardziej ryzykowną hipotezę (np. czy klient naprawdę chce za to płacić)",
                  "Projekt naklejek i bluz dla zespołu",
                ],
                correctOptionIndex: 1,
                explanation:
                  "Zawsze zaczynaj od „najbardziej ryzykownego założenia” — jeśli ono upadnie, reszta nie ma znaczenia.",
              },
            ],
          },
        ],
      },
      {
        title: "Rozdział 2: Symulacja decyzji i język biznesu",
        isFreemium: false,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Swipe: Prowadzisz pierwszy startup SaaS",
            description: "8 realistycznych dylematów. Balansuj Gotówkę, Produkt, Zespół i Etykę.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.DILEMMA_SWIPE,
              intro:
                "Masz 4 miesiące do startu roku szkolnego i pierwszy prototyp aplikacji dla licealistów. Każda decyzja przesuwa 4 wskaźniki — utrzymaj równowagę!",
              estimatedMinutes: 4,
              summaryTitle: "Podsumowanie Twojego kwartału jako Founder",
              meters: [
                { id: "cash", label: "Gotówka", emoji: "💰", initialValue: 50 },
                { id: "product", label: "Produkt", emoji: "🛠️", initialValue: 50 },
                { id: "team", label: "Zespół", emoji: "🤝", initialValue: 50 },
                { id: "ethics", label: "Zaufanie", emoji: "⚖️", initialValue: 50 },
              ],
              cards: [
                {
                  id: "sw-1",
                  speaker: "Tomek",
                  role: "Współzałożyciel (Tech)",
                  emoji: "👨‍💻",
                  situation: "Mamy 10 zgłoszeń od szkół, ale chcą jednej funkcji, której jeszcze nie napisaliśmy. Możemy obiecać, że już działa.",
                  leftChoice: {
                    label: "Obiecujemy, że jest",
                    effects: { cash: 15, product: -10, team: -10, ethics: -20 },
                    consequence: "Podpisaliście 2 listy intencyjne, ale zespół pracuje po nocach, a pierwsza szkoła wykryła brak funkcji.",
                  },
                  rightChoice: {
                    label: "Mówimy szczerze: za 4 tyg.",
                    effects: { cash: 0, product: 10, team: 5, ethics: 15 },
                    consequence: "Jedna szkoła poczekała, a dwie zgodziły się na wspólne testy w zamian za rabat.",
                  },
                },
                {
                  id: "sw-2",
                  speaker: "Julia",
                  role: "Wzrost & Marketing",
                  emoji: "📣",
                  situation: "Influencer proponuje płatną promocję za połowę naszego budżetu. Brak gwarancji efektu, ale duże zasięgi.",
                  leftChoice: {
                    label: "Płacimy całość",
                    effects: { cash: -25, product: 0, team: 0, ethics: 5 },
                    consequence: "Duży ruch na stronie przez 24h, ale tylko 1,5% osób wróciło kolejnego dnia.",
                  },
                  rightChoice: {
                    label: "Proponujemy prowizję",
                    effects: { cash: 5, product: 5, team: 5, ethics: 10 },
                    consequence: "Influencer się wahał, ale wynegocjowaliście test na 1 rolce plus rozliczenie za aktywnych użytkowników.",
                  },
                },
                {
                  id: "sw-3",
                  speaker: "Michał",
                  role: "Doradca finansowy",
                  emoji: "📊",
                  situation: "Użytkownicy darmowi chwalą aplikację, ale nikt nie kupuje planu Pro za 39 zł/mies.",
                  leftChoice: {
                    label: "Zostawiamy za darmo",
                    effects: { cash: -20, product: 0, team: -5, ethics: 10 },
                    consequence: "Baza użytkowników rośnie, ale rachunki za serwery kurczą budżet coraz szybciej.",
                  },
                  rightChoice: {
                    label: "Badamy barierę ceny",
                    effects: { cash: 15, product: 10, team: 5, ethics: 5 },
                    consequence: "Okazało się, że uczniowie chcą pakietu na 1 miesiąc przed egzaminem za 19 zł — pojawiły się pierwsze płatności.",
                  },
                },
                {
                  id: "sw-4",
                  speaker: "Kasia",
                  role: "Product Design",
                  emoji: "🎨",
                  situation: "W zespole rośnie zmęczenie przed premierą. Jedna osoba prosi o wolny piątek przed deadline’em.",
                  leftChoice: {
                    label: "Odmawiamy — deadline!",
                    effects: { cash: 5, product: 5, team: -25, ethics: -5 },
                    consequence: "Dowozicie wersję na czas, ale w poniedziałek atmosfera jest napięta i spada jakość pomysłów.",
                  },
                  rightChoice: {
                    label: "Dajemy odpoczynek",
                    effects: { cash: -5, product: 5, team: 20, ethics: 10 },
                    consequence: "Przesunęliście drobne poprawki wizualne, ale zespół wrócił ze świeżą energią i bez wypalenia.",
                  },
                },
                {
                  id: "sw-5",
                  speaker: "Partner B2B",
                  role: "Sieć korepetycji",
                  emoji: "🏢",
                  situation: "Duża firma oferuje 40 000 zł za wersję dopasowaną wyłącznie pod nich. To zatrzyma rozwój głównego produktu na 2 miesiące.",
                  leftChoice: {
                    label: "Bierzemy kontrakt",
                    effects: { cash: 25, product: -15, team: -5, ethics: 0 },
                    consequence: "Kasa na koncie uratowała płynność, ale ryzykujecie stanie się agencją zamiast skalowalnym produktem.",
                  },
                  rightChoice: {
                    label: "Odrzucamy / dajemy MVP",
                    effects: { cash: -10, product: 20, team: 10, ethics: 10 },
                    consequence: "Trzymacie kurs na skalowalny produkt. Partner nie kupił teraz, ale zapisał się na kolejną wersję.",
                  },
                },
                {
                  id: "sw-6",
                  speaker: "Użytkownik",
                  role: "Opinia z Discorda",
                  emoji: "💬",
                  situation: "Ktoś znalazł lukę, która pozwala ominąć limit darmowego planu, i chwali się tym na forum.",
                  leftChoice: {
                    label: "Kasujemy komentarz",
                    effects: { cash: 5, product: -10, team: -5, ethics: -25 },
                    consequence: "Społeczność szybko wyczuła cenzurę — zaufanie gwałtownie spadło.",
                  },
                  rightChoice: {
                    label: "Dziękujemy i łatamy",
                    effects: { cash: 0, product: 15, team: 5, ethics: 20 },
                    consequence: "Szybka poprawka + publiczne podziękowanie zamieniły krytyka w ambasadora.",
                  },
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Macierz 4×4: Język modeli biznesowych",
            description: "Pogrupuj 16 pojęć w 4 ukryte kategorie i uważaj na zmyłki.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.CONNECTIONS_MATRIX,
              intro: "Wybierz 4 powiązane pojęcia i zatwierdź grupę. Masz 4 szanse na pomyłkę.",
              estimatedMinutes: 3,
              maxMistakes: 4,
              groups: [
                {
                  id: "g-rev",
                  title: "Modele przychodowe",
                  difficulty: 1,
                  explanation: "Sposoby, w jakie firma zamienia wartość w przychód.",
                  items: ["SaaS", "Freemium", "Prowizja", "Licencja"],
                },
                {
                  id: "g-metrics",
                  title: "Metryki zdrowia startupu",
                  difficulty: 2,
                  explanation: "Wskaźniki pokazujące wzrost i rentowność klienta.",
                  items: ["MRR", "CAC", "LTV", "Churn"],
                },
                {
                  id: "g-channels",
                  title: "Kanały pozyskiwania klientów",
                  difficulty: 3,
                  explanation: "Drogi, którymi odbiorcy dowiadują się o produkcie.",
                  items: ["SEO", "Cold mail", "Polecenia", "Wydarzenia"],
                },
                {
                  id: "g-traps",
                  title: "Pułapki na starcie",
                  difficulty: 4,
                  explanation: "Błędy, które potrafią spalić czas i budżet przed premierą.",
                  items: ["Overbuilding", "Brak wywiadów", "Złe ceny", "Przepalenie gotówki"],
                },
              ],
            },
          },
        ],
      },
      {
        title: "Rozdział 3: Krytyczna weryfikacja modeli i AI",
        isFreemium: false,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Zawsze, Czasem czy Nigdy? Fakty i mity o biznesie",
            description: "Sprawdź granice popularnych sloganów startupowych.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.ALWAYS_SOMETIMES_NEVER,
              intro: "Oceń każde twierdzenie. Jeśli wybierzesz „Czasem”, wskaż warunek, kiedy naprawdę działa.",
              estimatedMinutes: 3,
              statements: [
                {
                  id: "asn-1",
                  text: "Każdy nowy projekt powinien jak najszybciej pozyskać inwestora VC.",
                  correctBucket: "sometimes",
                  explanation: "Bootstrap daje kontrolę i wymusza szybką sprzedaż — inwestor ma sens tylko tam, gdzie kapitał kupuje przewagę skali.",
                  conditionPrompt: "Kiedy inwestor VC ma realny sens?",
                  conditionOptions: [
                    "Gdy rynek jest duży, liczy się szybkość i masz sprawdzoną trakcję",
                    "Gdy jeszcze nie wiesz, jaki problem rozwiązujesz",
                  ],
                  correctConditionIndex: 0,
                },
                {
                  id: "asn-2",
                  text: "Im więcej funkcji w pierwszej wersji (MVP), tym większa szansa na sukces.",
                  correctBucket: "never",
                  explanation: "Rozbudowane MVP opóźnia kontakt z rynkiem i utrudnia zrozumienie, co faktycznie działa dla klienta.",
                },
                {
                  id: "asn-3",
                  text: "Jedna dobrze opisana propozycja wartości wymaga konkretnego segmentu klienta.",
                  correctBucket: "always",
                  explanation: "Nie da się jednocześnie mówić do wszystkich i trafić w konkretny, pilny ból odbiorcy.",
                },
                {
                  id: "asn-4",
                  text: "Obniżenie ceny zwiększa liczbę płacących klientów.",
                  correctBucket: "sometimes",
                  explanation: "Zbyt niska cena potrafi obniżyć postrzeganą wartość produktu i uniemożliwić pokrycie kosztu pozyskania (CAC).",
                  conditionPrompt: "Kiedy niższa cena faktycznie pomaga?",
                  conditionOptions: [
                    "Gdy barierą jest budżet segmentu i nadal utrzymujesz dodatnią marżę",
                    "Gdy produkt nie rozwiązuje żadnego problemu",
                  ],
                  correctConditionIndex: 0,
                },
                {
                  id: "asn-5",
                  text: "Klient powinien móc zrozumieć, co sprzedajesz, w mniej niż 10 sekund na stronie głównej.",
                  correctBucket: "always",
                  explanation: "Jeśli odbiorca musi zgadywać, czym jest Twój produkt, zamyka kartę w przeglądarce.",
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Audytor Modeli Biznesowych",
            description: "Wciel się w mentora: zastosuj 3 reguły i postaw pieczęć OK albo ODRZUĆ.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.DOCUMENT_AUDITOR,
              intro: "Oceniasz krótkie karty pomysłów zgłoszonych do inkubatora młodzieżowego. Stosuj dokładnie 3 zasady powyżej.",
              estimatedMinutes: 4,
              rules: [
                { id: "r1", code: "R1", text: "Konkretny odbiorca (nie „dla wszystkich”)." },
                { id: "r2", code: "R2", text: "Jasny model zarabiania / źródło finansowania." },
                { id: "r3", code: "R3", text: "Pierwszy kanał dotarcia jest wykonalny w 14 dni." },
              ],
              cases: [
                {
                  id: "c1",
                  title: "StudySwap — wymiana podręczników",
                  subtitle: "Projekt zespołu z Krakowa",
                  fields: [
                    { label: "Odbiorca", value: "Uczniowie LO w Krakowie przed wrześniem" },
                    { label: "Przychód", value: "10% prowizji od sprzedaży + wyróżnienie oferty" },
                    { label: "Kanał", value: "Grupy klasowe na Messengerze i plakaty w 3 szkołach" },
                  ],
                  isValid: true,
                  explanation: "Odbiorca jest konkretny, model prowizyjny jasny, a dotarcie do 3 szkół jest realne w 2 tygodnie.",
                },
                {
                  id: "c2",
                  title: "HappyLife AI — lepsze życie",
                  subtitle: "Projekt indywidualny",
                  fields: [
                    { label: "Odbiorca", value: "Wszyscy ludzie korzystający z internetu" },
                    { label: "Przychód", value: "Subskrypcja 29 zł/mies. po 7-dniowym trialu" },
                    { label: "Kanał", value: "Współpraca z 5 mikro-twórcami z Instagrama" },
                  ],
                  isValid: false,
                  violatedRuleId: "r1",
                  explanation: "Narusza R1 — „wszyscy ludzie w internecie” to nie segment klienta, tylko puste hasło.",
                },
                {
                  id: "c3",
                  title: "GreenLunch — boxy do szkół",
                  subtitle: "Projekt zespołu z Gdańska",
                  fields: [
                    { label: "Odbiorca", value: "Rodzice uczniów klas 4–8 z 2 pobliskich szkół" },
                    { label: "Przychód", value: "Nie wiemy — może kiedyś reklamy od sponsorów" },
                    { label: "Kanał", value: "Ulotki przez radę rodziców i newsletter szkolny" },
                  ],
                  isValid: false,
                  violatedRuleId: "r2",
                  explanation: "Narusza R2 — przy kosztach jedzenia i dostawy „może kiedyś reklamy” nie stanowi realnego modelu przychodu.",
                },
                {
                  id: "c4",
                  title: "PitchMate — feedback do prezentacji",
                  subtitle: "Projekt zespołu z Poznania",
                  fields: [
                    { label: "Odbiorca", value: "Uczestnicy konkursów debat i Zwolnionych z Teorii" },
                    { label: "Przychód", value: "Pakiet 3 recenzji wideo za 49 zł" },
                    { label: "Kanał", value: "Kampania reklamowa w TV i billboardy w 10 miastach" },
                  ],
                  isValid: false,
                  violatedRuleId: "r3",
                  explanation: "Narusza R3 — kampania w TV i billboardy są nierealne dla zespołu uczniowskiego w 14 dni.",
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Zdemaskuj Halucynację AI: Analiza rynku",
            description: "Sprawdź, gdzie gładko brzmiąca odpowiedź chatbota mija się ze źródłami.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.FACT_CHECK,
              mode: "ai_hallucination",
              intro:
                "70% młodzieży używa AI do nauki i projektów. Przeczytaj 2 odpowiedzi chatbota, porównaj je ze źródłami i kliknij podejrzane fragmenty.",
              estimatedMinutes: 3,
              items: [
                {
                  id: "ai-1",
                  headerTitle: "Analiza konwersji aplikacji edukacyjnej",
                  headerMeta: "Symulowana odpowiedź chatbota (do weryfikacji)",
                  promptOrContext: "Jaka jest typowa konwersja freemium w aplikacjach dla uczniów?",
                  segments: [
                    {
                      id: "s1",
                      text: "Model freemium pozwala obniżyć barierę wejścia i zebrać pierwsze opinie użytkowników bez dużych wydatków na reklamę.",
                      isSuspicious: false,
                    },
                    {
                      id: "s2",
                      text: "Według oficjalnych danych globalnych średnio 42% darmowych użytkowników aplikacji edukacyjnych kupuje plan płatny już pierwszego dnia.",
                      isSuspicious: true,
                      issueLabel: "Zmyślona statystyka (halucynacja)",
                      correction: "Typowa konwersja z darmowego planu na płatny to zwykle ok. 2–5% w skali miesięcy, nie 42% pierwszego dnia.",
                      explanation: "Opieranie budżetu startupu na 42% konwersji spowoduje natychmiastowy błąd finansowy.",
                    },
                    {
                      id: "s3",
                      text: "Warto więc testować płatność wcześnie, zamiast zakładać, że liczba pobrań automatycznie zamieni się w przychód.",
                      isSuspicious: false,
                    },
                  ],
                  sources: [
                    {
                      title: "Notatka z benchmarków SaaS/EdTech",
                      snippet: "Średnia konwersja freemium → płatny wynosi zazwyczaj 2–5%, a dla planów konsumenckich bywa jeszcze niższa.",
                    },
                    {
                      title: "Zasada Lean Startup",
                      snippet: "Liczba pobrań to tzw. vanity metric — kluczowa jest retencja oraz gotowość do zapłaty.",
                    },
                  ],
                  fallacyQuestion: {
                    question: "Dlaczego halucynacja AI w tym przykładzie jest szczególnie groźna?",
                    options: [
                      "Brzmi pewnie i używa konkretnej liczby, więc łatwo wkleić ją bez sprawdzania do arkusza finansowego",
                      "Jest napisana zbyt krótkimi zdaniami",
                      "Nie zawiera emoji",
                    ],
                    correctIndex: 0,
                    explanation: "Pewny ton + zmyślona liczba budują złudne poczucie wiarygodności.",
                  },
                },
                {
                  id: "ai-2",
                  headerTitle: "Szacowanie wielkości rynku (TAM/SAM/SOM)",
                  headerMeta: "Symulowana odpowiedź chatbota (do weryfikacji)",
                  promptOrContext: "Jak pokazać inwestorowi rynek dla korepetycji z chemii w Polsce?",
                  segments: [
                    {
                      id: "s21",
                      text: "Podziel rynek na TAM (cały potencjał), SAM (część osiągalna Twoim produktem) i SOM (realny udział na start).",
                      isSuspicious: false,
                    },
                    {
                      id: "s22",
                      text: "Najlepiej założyć, że w pierwszym roku zdobędziesz 15% całego rynku europejskiego, bo wystarczy zaledwie mały budżet w social media.",
                      isSuspicious: true,
                      issueLabel: "Nierealne założenie bottom-up",
                      correction: "Zbuduj SOM oddolnie (liczba uczniów × realistyczna konwersja × cena), np. 200–500 klientów w 1. roku.",
                      explanation: "„Wystarczy zdobyć 1% (lub 15%) wielkiego rynku” to klasyczna czerwona flaga dla każdego inwestora.",
                    },
                  ],
                  sources: [
                    {
                      title: "Poradnik Pitch Deck (VC)",
                      snippet: "Inwestorzy odrzucają podejście „zdobędziemy 1% Chin” — wymagają kalkulacji oddolnej (bottom-up).",
                    },
                  ],
                },
              ],
            },
          },
        ],
      },
      {
        title: "Rozdział 4: Szybki sprawdzian końcowy",
        isFreemium: false,
        lessons: [
          {
            type: LESSON_TYPES.QUIZ,
            title: "Sprawdzian: Modele Biznesowe",
            description: "Krótki test podsumowujący — próg zaliczenia do certyfikatu to 75%.",
            thresholdScore: 75,
            attemptsLimit: null,
            quizCooldownInHours: null,
            questions: [
              {
                type: "single_choice",
                title: "Co oznacza zdrowa relacja LTV do CAC w powtarzalnym modelu biznesowym?",
                language: "pl",
                correctFeedback: "Tak! LTV powinno wyraźnie przewyższać koszt pozyskania klienta.",
                incorrectFeedback: "Sprawdź kartę 5 z Talii Stories: klient musi wygenerować więcej wartości, niż kosztowało jego pozyskanie.",
                options: [
                  { optionText: "CAC jest 3× większe niż LTV", isCorrect: false, language: "pl" },
                  { optionText: "LTV jest wyraźnie większe niż CAC (np. ok. 3:1)", isCorrect: true, language: "pl" },
                  { optionText: "CAC i LTV zawsze muszą być równe zero", isCorrect: false, language: "pl" },
                ],
              },
              {
                type: "single_choice",
                title: "Jakie pytanie najlepiej zadawać w wywiadzie walidacyjnym (The Mom Test)?",
                language: "pl",
                options: [
                  { optionText: "„Jak ostatnio radziłeś sobie z tym problemem i ile Cię to kosztowało czasu?”", isCorrect: true, language: "pl" },
                  { optionText: "„Czy podoba Ci się mój pomysł na aplikację?”", isCorrect: false, language: "pl" },
                  { optionText: "„Czy dasz mi 5 gwiazdek, jak ją wypuszczę?”", isCorrect: false, language: "pl" },
                ],
              },
              {
                type: "single_choice",
                title: "Który zapis segmentu klienta jest najbardziej użyteczny na start?",
                language: "pl",
                options: [
                  { optionText: "Wszyscy uczniowie w Europie", isCorrect: false, language: "pl" },
                  { optionText: "Każdy, kto ma smartfon", isCorrect: false, language: "pl" },
                  { optionText: "Maturzyści zdający chemię rozszerzoną, którzy uczą się samodzielnie z telefonu", isCorrect: true, language: "pl" },
                ],
              },
              {
                type: "single_choice",
                title: "Czym jest kalkulacja SOM metodą bottom-up?",
                language: "pl",
                options: [
                  { optionText: "Wymyśleniem, że zdobędziesz 1% światowego rynku", isCorrect: false, language: "pl" },
                  { optionText: "Wyliczeniem realnego przychodu: osiągalna liczba klientów × konwersja × cena", isCorrect: true, language: "pl" },
                  { optionText: "Losowym podzieleniem wartości TAM przez 10", isCorrect: false, language: "pl" },
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // KURS 2: Wystąpienia Publiczne w Stylu TED
  // =========================================================================
  {
    title: "Wystąpienia Publiczne w Stylu TED",
    description:
      "<p>Nie musisz rodzić się charyzmatycznym mówcą, żeby utrzymać uwagę pełnej sali. Ten kurs rozkłada <strong>wystąpienia w stylu TED</strong> na konkretne narzędzia: hak w pierwszych 15 sekundach, jedna główna idea, pauza i czysta narracja.</p><p>Przećwiczysz je w <strong>Talii Stories</strong>, <strong>Znajdź i Napraw Błąd</strong>, <strong>Fikcyjnym Czacie za kulisami TEDx</strong>, <strong>Audytorze Konspektów</strong>, <strong>Sortowniku mitów</strong> oraz <strong>Macierzy 4×4</strong>.</p>",
    status: "published",
    priceInCents: 0,
    currency: "pln",
    category: "Wystąpienia publiczne",
    language: "pl",
    hasCertificate: true,
    thumbnailS3Key: "/course-covers/wystapienia-ted.jpg",
    thumbnailPositionY: 50,
    chapters: [
      {
        title: "Rozdział 1: Anatomia idei wartej udostępnienia",
        isFreemium: true,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Anatomia wystąpienia TED: 1 idea, 15 sekund na hak",
            description: "Krótka talia zasad, które odróżniają porywający TED Talk od szkolnego referatu.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.STORY_DECK,
              subtitle: "6 zasad, które działają na każdej scenie",
              estimatedMinutes: 3,
              cards: [
                {
                  id: "ted-1",
                  badge: "Zasada 1/6",
                  emoji: "💡",
                  accentColor: "#6C5CFF",
                  title: "Jedna idea — nie dziesięć tematów",
                  body: "Referat szkolny streszcza cały rozdział. Wystąpienie TED niesie jedną, ostry jak brzytwa myśl, którą słuchacz umie powtórzyć koledze jednym zdaniem po wyjściu z sali.",
                  takeaway: "Test: Czy Twoja idea mieści się w maks. 15 słowach?",
                },
                {
                  id: "ted-2",
                  badge: "Zasada 2/6",
                  emoji: "🪝",
                  accentColor: "#FFA6CC",
                  title: "Pierwsze 15 sekund = hak (hook)",
                  body: "Zamiast „Dzień dobry, nazywam się X i opowiem o...”, wrzuć widownię prosto w scenę, zaskakujący fakt lub niewygodne pytanie.",
                  bullets: [
                    "Historia z konkretnym momentem",
                    "Statystyka, która przeczy intuicji",
                    "Pytanie, na które każdy w sali ma odpowiedź",
                  ],
                },
                {
                  id: "ted-3",
                  badge: "Zasada 3/6",
                  emoji: "🎢",
                  accentColor: "#10B981",
                  title: "Kontrast: to, co jest vs. to, co może być",
                  body: "Dobre wystąpienie buduje napięcie między stanem obecnym (jak dziś działamy) a nową perspektywą (jak mogłoby być lepiej). Ten ruch utrzymuje ciekawość do końca.",
                  microCheck: {
                    question: "Które otwarcie jest najmocniejsze w stylu TED?",
                    options: [
                      "„Dziś zaprezentuję 4 główne przyczyny prokrastynacji według psychologii.”",
                      "„Wczoraj o 23:40 otworzyłem notatki... i przez 20 minut wybierałem czcionkę do tytułu.”",
                      "„Przepraszam, trochę się stresuję, mam nadzieję, że nie będzie nudno.”",
                    ],
                    correctIndex: 1,
                    explanation:
                      "Konkretna, relatable scena natychmiast uruchamia wyobraźnię i emocje widowni.",
                  },
                },
                {
                  id: "ted-4",
                  badge: "Zasada 4/6",
                  emoji: "🖼️",
                  accentColor: "#6C5CFF",
                  title: "Slajd to billboard, nie dokument Worda",
                  body: "Jeśli na slajdzie jest więcej niż jedno zdanie tekstu, widownia czyta zamiast Cię słuchać. Używaj obrazu, jednej liczby albo maksymalnie 5–7 słów.",
                },
                {
                  id: "ted-5",
                  badge: "Zasada 5/6",
                  emoji: "🤫",
                  accentColor: "#FFA6CC",
                  title: "Pauza jest głośniejsza niż „yyyy”",
                  body: "Kiedy gubisz wątek albo właśnie powiedziałeś ważne zdanie — zamilknij na 2 pełne sekundy. Cisza daje słuchaczom czas na zrozumienie, a Tobie — kontrolę i spokój.",
                },
                {
                  id: "ted-6",
                  badge: "Zasada 6/6",
                  emoji: "🎬",
                  accentColor: "#10B981",
                  title: "Finał: klamra + mikro-wyzwanie",
                  body: "Nie kończ zdaniem „To już wszystko, dziękuję”. Wróć do obrazu lub pytania z pierwszych 15 sekund i zostaw widownię z jedną konkretną rzeczą do sprawdzenia dziś wieczorem.",
                  microCheck: {
                    question: "Co najlepiej zrobić, gdy zapomnisz kolejnego zdania na scenie?",
                    options: [
                      "Szybko przeprosić i zacząć czytać z telefonu",
                      "Zrobić spokojną 2-sekundową pauzę, złapać oddech i przejść do następnej myśli",
                      "Zacząć mówić głośniej i szybciej, wypełniając ciszę słowem „yyy”",
                    ],
                    correctIndex: 1,
                    explanation:
                      "Dla publiczności 2 sekundy ciszy wyglądają jak pewność siebie i świadome podkreślenie sensu.",
                  },
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Znajdź i napraw błąd: Słabe otwarcie i slajd",
            description: "Diagnoza dwóch najczęstszych błędów początkujących mówców (z podpowiedzią).",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.ERROR_HUNTER,
              intro: "Przeczytaj fragment wystąpienia, kliknij linijkę, która psuje odbiór, i wybierz najlepszą poprawkę.",
              estimatedMinutes: 3,
              challenges: [
                {
                  id: "eh-ted-1",
                  title: "Wystąpienie o cyfrowym zmęczeniu",
                  context: "Uczeń ma 6 minut na scenie. Oceń plan pierwszych 45 sekund:",
                  lines: [
                    { id: "l1", text: "„Dziś opowiem o historii smartfonów od 2007 roku i przeczytam definicję uwagi.”", isError: true },
                    { id: "l2", text: "„Ile razy dziś odblokowałeś telefon, zanim w ogóle wstałeś z łóżka?”", isError: false },
                    { id: "l3", text: "„Pokażę jeden 2-minutowy eksperyment, który zmienia poranki bez wyrzucania telefonu.”", isError: false },
                  ],
                  hintAfterFirstMiss: "Zastanów się, która linijka brzmi jak encyklopedia zamiast jak otwarcie TED.",
                  fixQuestion: "Czym zastąpić najsłabszą linijkę?",
                  fixOptions: [
                    {
                      id: "f1",
                      label: "Wytnij definicję z 2007 roku i przejdź od razu od pytania do krótkiej historii własnego poranka.",
                      isCorrect: true,
                      explanation: "Konkret z życia od razu łączy temat z doświadczeniem słuchaczy.",
                    },
                    {
                      id: "f2",
                      label: "Dodaj jeszcze 3 wykresy sprzedaży smartfonów z ostatnich 15 lat.",
                      isCorrect: false,
                      explanation: "Więcej danych na otwarciu jeszcze bardziej spowalnia wejście w temat.",
                    },
                  ],
                },
                {
                  id: "eh-ted-2",
                  title: "Slajd nr 3 w prezentacji",
                  context: "Sprawdź elementy zaplanowane na jednym slajdzie:",
                  lines: [
                    { id: "l21", text: "Duże zdjęcie pustej auli szkolnej w tle.", isError: false },
                    { id: "l22", text: "Pełny akapit 110 słów czcionką 14pt skopiowany z referatu.", isError: true },
                    { id: "l23", text: "Jedno mocne hasło: „Cisza przyciąga uwagę”.", isError: false },
                  ],
                  hintAfterFirstMiss: "Pomyśl, który element zmusza publiczność do czytania zamiast słuchania Ciebie.",
                  fixQuestion: "Jak naprawić ten slajd?",
                  fixOptions: [
                    {
                      id: "f21",
                      label: "Przenieś akapit do notatek mówcy i zostaw na slajdzie samo zdjęcie + krótkie hasło.",
                      isCorrect: true,
                      explanation: "Jeden slajd = jedna myśl. Publiczność ma słuchać Ciebie, nie czytać ściany tekstu.",
                    },
                    {
                      id: "f22",
                      label: "Zmniejsz czcionkę do 10pt i dodaj tło w neonowych kolorach.",
                      isCorrect: false,
                      explanation: "Mniejsza czcionka i jaskrawe tło jeszcze mocniej obniżają czytelność.",
                    },
                  ],
                },
              ],
            },
          },
        ],
      },
      {
        title: "Rozdział 2: Symulacja za kulisami sceny",
        isFreemium: false,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Czat: 10 minut przed wejściem na scenę TEDx",
            description: "Podejmuj decyzje w rozmowie z organizatorką i realizatorem dźwięku (Branch & Bottleneck).",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.CHAT_SCENARIO,
              channelName: "#tedx-kulisy",
              intro: "Zaraz Twoje wystąpienie na szkolnym TEDx Youth. Właśnie pojawił się niespodziewany problem techniczny.",
              estimatedMinutes: 4,
              characters: [
                { id: "ola", name: "Ola", role: "Kurator TEDx", avatarEmoji: "🎤" },
                { id: "kuba", name: "Kuba", role: "Realizator AV", avatarEmoji: "🎧" },
              ],
              startNodeId: "n1",
              nodes: [
                {
                  id: "n1",
                  messages: [
                    { senderId: "ola", text: "Hej! Wchodzisz za 10 minut. Kuba ma ważny komunikat 👇" },
                    { senderId: "kuba", text: "Adapter do Twojego laptopa właśnie padł — z 12 slajdów udało się przerzucić tylko obrazki w PDF. Brak animacji i notatek." },
                  ],
                  choices: [
                    {
                      id: "c1-ok",
                      label: "Spokojnie! Lecimy z PDF-u — znam strukturę 3 punktów z głowy, potrzebuję tylko pilota.",
                      nextNodeId: "n2",
                      setFlags: ["spokoj"],
                    },
                    {
                      id: "c1-bad",
                      label: "Nie wyjdę bez notatek i przejść! Przesuńcie moją kolejność albo odwołajcie.",
                      isMistake: true,
                      mistakeFeedback:
                        "Przełożenie wystąpienia rozwala harmonogram wydarzenia. Slajdy to tylko wsparcie — publiczność przyszła dla Ciebie i Twojej idei.",
                    },
                  ],
                },
                {
                  id: "n2",
                  messages: [
                    { senderId: "ola", text: "Super podejście 🙌 Aha — ze względu na poprzednią prelekcję masz zamiast 8 minut równo 6. Co robisz?" },
                  ],
                  choices: [
                    {
                      id: "c2-good",
                      label: "Wycinam środkowy dygresyjny przykład, ale zostawiam pełny hak, główny dowód i mocny finał.",
                      nextNodeId: "n3",
                      setFlags: ["dyscyplina_czasu"],
                    },
                    {
                      id: "c2-bad",
                      label: "Zostawiam wszystko i po prostu mówię o 30% szybciej.",
                      isMistake: true,
                      mistakeFeedback:
                        "Przyspieszanie niszczy pauzy i dykcję — widownia przestaje nadążać. Lepiej wyciąć 1 przykład i mówić spokojnie.",
                    },
                  ],
                },
                {
                  id: "n3",
                  messages: [
                    { senderId: "kuba", text: "Mikroport przypięty. Ostatnie pytanie: wchodzisz na scenę i w trakcie 2. minuty czujesz, że głos Ci lekko drży. Co robisz?" },
                  ],
                  choices: [
                    {
                      id: "c3-end",
                      label: "Spuszczam tempo, biorę wydech, robię 2-sek. pauzę i łapię wzrokiem 2 przyjazne osoby w sali.",
                      nextNodeId: "end",
                      setFlags: ["kontrola_stresu"],
                    },
                    {
                      id: "c3-bad",
                      label: "Mówię: „Sorki, ale mega się denerwuję” i patrzę w podłogę.",
                      isMistake: true,
                      mistakeFeedback:
                        "Nie tłumacz się z tremy — 80% publiczności w ogóle jej nie widzi, dopóki sam na nią nie wskażesz.",
                    },
                  ],
                },
                {
                  id: "end",
                  isEnding: true,
                  endingTitle: "Owacja po 6 minutach!",
                  endingSummary:
                    "Opanowanie bez notatek, cięcie dygresji zamiast przyspieszania i świadoma pauza uratowały wystąpienie przed każdą awarią.",
                  endingBadge: "Gotowy na czerwoną kropkę",
                  messages: [
                    { senderId: "ola", text: "Zeszłaś/zszedłeś ze sceny jak zawodowiec. Ludzie już pytają, gdzie obejrzeć nagranie!" },
                  ],
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Audytor Konspektów TED",
            description: "Sprawdź 4 konspekty według 3 żelaznych reguł sceny.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.DOCUMENT_AUDITOR,
              intro: "Jesteś w zespole kuratorskim TEDx Youth. Oceń zgłoszone konspekty: OK czy ODRZUĆ?",
              estimatedMinutes: 3,
              rules: [
                { id: "t1", code: "T1", text: "Jedna wyraźna idea przewodnia (nie zlepek tematów)." },
                { id: "t2", code: "T2", text: "Mocny hak w pierwszych 15 sekundach (scena/pytanie/fakt)." },
                { id: "t3", code: "T3", text: "Konkretne zakończenie (klamra lub działanie, nie „dziękuję”)." },
              ],
              cases: [
                {
                  id: "tc1",
                  title: "„Dlaczego cisza jest sekretem nauki”",
                  fields: [
                    { label: "Idea", value: "20 min bez bodźców podwaja jakość zapamiętywania przed snem" },
                    { label: "Start", value: "Pytanie: „Kto zasnął wczoraj ze słuchawkami w uszach?”" },
                    { label: "Finał", value: "„Spróbujcie dziś przez 10 minut położyć telefon poza pokojem.”" },
                  ],
                  isValid: true,
                  explanation: "Wszystkie 3 reguły spełnione — spójna idea, angażujący start i konkretne wyzwanie.",
                },
                {
                  id: "tc2",
                  title: "„Wszystko o sztucznej inteligencji i sporcie”",
                  fields: [
                    { label: "Idea", value: "AI w medycynie, e-sporcie, kosmosie i jak trenować bieganie" },
                    { label: "Start", value: "Krótka anegdota o pierwszym treningu z zegarkiem" },
                    { label: "Finał", value: "Powrót do anegdoty i 1 zasada pracy z danymi" },
                  ],
                  isValid: false,
                  violatedRuleId: "t1",
                  explanation: "Łamie T1 — za dużo niepowiązanych wątków w jednym wystąpieniu.",
                },
                {
                  id: "tc3",
                  title: "„Jak rozmawiać z rodzicami o wyborze studiów”",
                  fields: [
                    { label: "Idea", value: "Użyj pytań o obawy zamiast kłótni o kierunek" },
                    { label: "Start", value: "„Dzień dobry, jestem Ania z 3B i przeczytam spis treści mojej prezentacji.”" },
                    { label: "Finał", value: "Powrót do pytania o 3 najczęstsze obawy rodziców" },
                  ],
                  isValid: false,
                  violatedRuleId: "t2",
                  explanation: "Łamie T2 — przeczytanie spisu treści traci uwagę widowni już w 5. sekundzie.",
                },
                {
                  id: "tc4",
                  title: "„Małe projekty szkolne uczą odwagi”",
                  fields: [
                    { label: "Idea", value: "Nie musisz zmieniać świata — wystarczy poprawić jedną rzecz na korytarzu" },
                    { label: "Start", value: "Zdjęcie jedynej zepsutej ławki przy boisku i pytanie, kto się nią zajął" },
                    { label: "Finał", value: "„No to chyba wszystko, dziękuję za uwagę, oddaję mikrofon.”" },
                  ],
                  isValid: false,
                  violatedRuleId: "t3",
                  explanation: "Łamie T3 — zakończenie „to chyba wszystko” rozbraja całą siłę historii.",
                },
              ],
            },
          },
        ],
      },
      {
        title: "Rozdział 3: Mity sceniczne i warsztat mówcy",
        isFreemium: false,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Zawsze / Czasem / Nigdy: Stres i mowa ciała",
            description: "Rozdziel sprawdzone nawyki od scenicznych mitów.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.ALWAYS_SOMETIMES_NEVER,
              intro: "Jak naprawdę zachowywać się na scenie? Oceń 5 popularnych rad.",
              estimatedMinutes: 3,
              statements: [
                {
                  id: "ts1",
                  text: "Najlepszym sposobem na stres jest wyuczenie wystąpienia co do przecinka.",
                  correctBucket: "never",
                  explanation: "Gdy zapomnisz jedno słowo z pamięciowego tekstu, blokujesz się całkowicie. Ucz się struktury i kluczowych zdań.",
                },
                {
                  id: "ts2",
                  text: "Gestykulacja dłońmi pomaga odbiorcom lepiej zrozumieć Twój przekaz.",
                  correctBucket: "sometimes",
                  explanation: "Naturalne, otwarte gesty wzmacniają sens — chaotyczne machanie lub chowanie rąk w kieszeniach rozprasza.",
                  conditionPrompt: "Kiedy gesty naprawdę wspierają mówcę?",
                  conditionOptions: [
                    "Gdy ilustrują treść (np. wielkość, kontrast, kolejność) i są spokojne",
                    "Gdy nieustannie poprawiasz włosy albo pstrykasz długopisem",
                  ],
                  correctConditionIndex: 0,
                },
                {
                  id: "ts3",
                  text: "Warto głośno przećwiczyć początek (pierwsze 30 sekund) przed wejściem na scenę.",
                  correctBucket: "always",
                  explanation: "Pewny start błyskawicznie obniża stres i ustawia rytm całego wystąpienia.",
                },
                {
                  id: "ts4",
                  text: "Kontakt wzrokowy powinien trwać po 2–3 sekundy z konkretną osobą w różnych strefach sali.",
                  correctBucket: "always",
                  explanation: "Zamiast omiatać tłum jak reflektor, rozmawiaj z pojedynczymi słuchaczami.",
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Macierz 4×4: Warsztat mówcy",
            description: "Pogrupuj 16 elementów wystąpienia publicznego.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.CONNECTIONS_MATRIX,
              intro: "Połącz 16 haseł w 4 ukryte kategorie warsztatu scenicznego.",
              estimatedMinutes: 3,
              maxMistakes: 4,
              groups: [
                {
                  id: "tg1",
                  title: "Praca głosem",
                  difficulty: 1,
                  explanation: "Narzędzia modulujące brzmienie Twojej wypowiedzi.",
                  items: ["Pauza", "Tempo", "Akcent", "Intonacja"],
                },
                {
                  id: "tg2",
                  title: "Struktura opowieści",
                  difficulty: 2,
                  explanation: "Elementy szkieletu dobrego TED Talka.",
                  items: ["Hak", "Kontrast", "Punkt zwrotny", "Klamra"],
                },
                {
                  id: "tg3",
                  title: "Błędy na scenie",
                  difficulty: 3,
                  explanation: "Nawyki, które obniżają energię i autorytet.",
                  items: ["Czytanie ze slajdu", "Wypełniacze „yyy”", "Plecy do sali", "Przepraszanie"],
                },
                {
                  id: "tg4",
                  title: "Środki retoryczne",
                  difficulty: 4,
                  explanation: "Chwyty językowe ułatwiające zapamiętanie idei.",
                  items: ["Metafora", "Reguła trzech", "Anafora", "Pytanie retoryczne"],
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.QUIZ,
            title: "Sprawdzian: Wystąpienia w stylu TED",
            description: "Szybki test podsumowujący — próg zaliczenia 75%.",
            thresholdScore: 75,
            attemptsLimit: null,
            quizCooldownInHours: null,
            questions: [
              {
                type: "single_choice",
                title: "Ile głównych idei powinno nieść jedno wystąpienie w stylu TED?",
                language: "pl",
                options: [
                  { optionText: "Jedną wyraźną, możliwą do streszczenia w 1 zdaniu", isCorrect: true, language: "pl" },
                  { optionText: "Minimum 5–7 niezależnych wątków", isCorrect: false, language: "pl" },
                  { optionText: "Wszystkie fakty, jakie znalazłeś w Wikipedii", isCorrect: false, language: "pl" },
                ],
              },
              {
                type: "single_choice",
                title: "Co najlepiej zrobić, gdy dowiesz się, że masz 2 minuty mniej na scenie?",
                language: "pl",
                options: [
                  { optionText: "Mówić dwa razy szybciej bez przerw", isCorrect: false, language: "pl" },
                  { optionText: "Wyciąć jeden poboczny przykład, zachowując hak i mocny finał", isCorrect: true, language: "pl" },
                  { optionText: "Przeczytać same slajdy bez komentarza", isCorrect: false, language: "pl" },
                ],
              },
              {
                type: "single_choice",
                title: "Jaka jest rola 2-sekundowej pauzy po ważnym zdaniu?",
                language: "pl",
                options: [
                  { optionText: "Pokazuje brak przygotowania", isCorrect: false, language: "pl" },
                  { optionText: "Wzmacnia wagę zdania i pozwala publiczności je przyswoić", isCorrect: true, language: "pl" },
                  { optionText: "Zawsze oznacza błąd techniczny mikrofonu", isCorrect: false, language: "pl" },
                ],
              },
              {
                type: "single_choice",
                title: "Co powinno się znaleźć na dobrze zaprojektowanym slajdzie?",
                language: "pl",
                options: [
                  { optionText: "Cały tekst Twojego przemówienia", isCorrect: false, language: "pl" },
                  { optionText: "Obraz / wykres i maks. kilka słów kluczowych", isCorrect: true, language: "pl" },
                  { optionText: "6 różnych czcionek i animacji na każdym punkcie", isCorrect: false, language: "pl" },
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // KURS 3: Pitchowanie Pomysłu na Startup
  // =========================================================================
  {
    title: "Pitchowanie Pomysłu na Startup",
    description:
      "<p>Masz 60 sekund w windzie albo 3 minuty na Demo Day. Jak przekonać inwestora, jury albo partnera, żeby powiedział <strong>„Chcę wiedzieć więcej”</strong>? Ten kurs uczy pitchowania w nowoczesnych, interaktywnych formatach.</p><p>W środku: <strong>Elevator Pitch w Talii Stories</strong>, <strong>Q&A z Aniołem Biznesu (czat scenariuszowy)</strong>, <strong>Audytor Pitch Decków</strong>, <strong>Znajdź i napraw cold mail</strong>, <strong>Swipe: 48h do Demo Day</strong> oraz <strong>Feed Fact-Check</strong>.</p>",
    status: "published",
    priceInCents: 0,
    currency: "pln",
    category: "Innowacyjność biznesowa",
    language: "pl",
    hasCertificate: true,
    thumbnailS3Key: "/course-covers/pitchowanie-startupu.jpg",
    thumbnailPositionY: 50,
    chapters: [
      {
        title: "Rozdział 1: 60 sekund, które otwierają drzwi",
        isFreemium: true,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Elevator Pitch: Problem → Rozwiązanie → Dowód → Ask",
            description: "Prosta 4-elementowa formuła pitchu, którą zapamiętasz nawet w stresie.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.STORY_DECK,
              subtitle: "Jak opowiedzieć o startupie bez korpo-żargonu",
              estimatedMinutes: 3,
              cards: [
                {
                  id: "p1",
                  badge: "Krok 1/5",
                  emoji: "⏱️",
                  accentColor: "#6C5CFF",
                  title: "Celem pitchu nie jest sprzedaż — tylko kolejne spotkanie",
                  body: "Nikt nie podpisuje przelewu po 3 minutach na scenie. Twój cel to sprawić, żeby słuchacz pomyślał: „To konkretny zespół z ciekawym dowodem — chcę porozmawiać 20 minut”.",
                  takeaway: "Mierz sukces pitchu liczbą rozmów po zejściu ze sceny.",
                },
                {
                  id: "p2",
                  badge: "Krok 2/5",
                  emoji: "🔥",
                  accentColor: "#EF4444",
                  title: "Problem + liczba",
                  body: "Zamiast „Rynek edukacji jest nieefektywny”, powiedz: „W Polsce maturzyści tracą średnio 4 godziny tygodniowo na szukanie sprawdzonych zadań z rozwiązaniami”.",
                },
                {
                  id: "p3",
                  badge: "Krok 3/5",
                  emoji: "🚀",
                  accentColor: "#10B981",
                  title: "Rozwiązanie w jednym zdaniu",
                  body: "Użyj formuły: „Budujemy [co] dla [kogo], dzięki czemu [jaki mierzalny efekt], zamiast [obecny sposób]”.",
                  microCheck: {
                    question: "Który pitch rozwiązania jest najsilniejszy?",
                    options: [
                      "„Innowacyjny ekosystem AI zmieniający przyszłość pracy w 360 stopniach.”",
                      "„Prosta aplikacja dla uczniów technikum, która skraca naukę do egzaminu zawodowego z 3 tygodni do 5 dni.”",
                      "„Zrobimy lepszego Facebooka, tylko bez reklam.”",
                    ],
                    correctIndex: 1,
                    explanation: "Odbiorca od razu widzi: dla kogo, co robi i jaki jest konkretny efekt.",
                  },
                },
                {
                  id: "p4",
                  badge: "Krok 4/5",
                  emoji: "📈",
                  accentColor: "#FFA6CC",
                  title: "Trakcja = nawet mały, ale prawdziwy dowód",
                  body: "Nie masz jeszcze 100 tys. zł przychodu? Pokaż inny twardy dowód: 15 wywiadów, 80 osób na waitliście, 2 szkoły w pilotażu albo pierwszą sprzedaną sztukę.",
                },
                {
                  id: "p5",
                  badge: "Krok 5/5",
                  emoji: "🎯",
                  accentColor: "#6C5CFF",
                  title: "Jasne „Ask” na koniec",
                  body: "Zawsze kończ konkretną prośbą: kogo szukasz (np. pilotażu w 3 szkołach, współzałożyciela od technologii, mentoringu B2B) i na co to przeznaczycie.",
                  microCheck: {
                    question: "Które zakończenie pitchu daje największą szansę na odpowiedź?",
                    options: [
                      "„Jak ktoś chce pomóc, to niech da znać na LinkedIn.”",
                      "„Szukamy 2 szkół średnich w Warszawie do darmowego 30-dniowego pilotażu — podejdź po prezentacji.”",
                      "„To tyle z naszej strony, dziękujemy!”",
                    ],
                    correctIndex: 1,
                    explanation: "Konkretne Ask obniża wysiłek słuchacza — od razu wie, jak może Ci pomóc.",
                  },
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Czat: Q&A z Aniołem Biznesu",
            description: "Odpowiedz na 3 trudne pytania inwestora w strukturze Branch & Bottleneck.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.CHAT_SCENARIO,
              channelName: "#pitch-qa-investor",
              intro: "Po Twoim 3-minutowym pitchu na Demo Day podchodzi anioł biznesu i pisze na komunikatorze 3 konkretne pytania.",
              estimatedMinutes: 4,
              characters: [
                { id: "inv", name: "Marek", role: "Anioł Biznesu", avatarEmoji: "🦅" },
              ],
              startNodeId: "q1",
              nodes: [
                {
                  id: "q1",
                  messages: [
                    { senderId: "inv", text: "Ciekawy pomysł! Powiedz szczerze: kto jest Waszą konkurencją?" },
                  ],
                  choices: [
                    {
                      id: "q1-good",
                      label: "Nasz główny konkurent to arkusze PDF i grupy na Discordzie — rozwiązujemy ten chaos 5× szybciej i w jednym miejscu.",
                      nextNodeId: "q2",
                      setFlags: ["szczery"],
                    },
                    {
                      id: "q1-bad",
                      label: "Nie mamy żadnej konkurencji, nikt na świecie tego jeszcze nie wymyślił!",
                      isMistake: true,
                      mistakeFeedback:
                        "Zdanie „nie mamy konkurencji” to największa czerwona flaga. Jeśli nikt nie rozwiązuje problemu, może go nie być — konkurentem są też Excel i nawyki użytkownika.",
                    },
                  ],
                },
                {
                  id: "q2",
                  messages: [
                    { senderId: "inv", text: "Fajna odpowiedź. A co dokładnie zrobiliście w ostatnich 30 dniach, zanim zapytaliście o wsparcie?" },
                  ],
                  choices: [
                    {
                      id: "q2-good",
                      label: "Przeprowadziliśmy 18 wywiadów, zrobiliśmy klikalny prototyp i 2 klasy testują go przez ostatni tydzień (65% wróciło drugiego dnia).",
                      nextNodeId: "q3",
                      setFlags: ["trakcja"],
                    },
                    {
                      id: "q2-bad",
                      label: "Czekamy na pierwsze finansowanie, żeby zacząć badania i zatrudnić programistów.",
                      isMistake: true,
                      mistakeFeedback:
                        "Inwestorzy finansują tempo, nie sam pomysł na papierze. Najpierw pokaż mały dowód wykonany własnymi siłami.",
                    },
                  ],
                },
                {
                  id: "q3",
                  messages: [
                    { senderId: "inv", text: "Konkret! Ostatnia rzecz: jakie jest dziś największe ryzyko w Waszym projekcie?" },
                  ],
                  choices: [
                    {
                      id: "q3-end",
                      label: "Czy uczniowie zapłacą z własnego kieszonkowego, czy musimy sprzedawać pakiety szkołom — właśnie to testujemy w pilotażu.",
                      nextNodeId: "end",
                      setFlags: ["swiadomy"],
                    },
                    {
                      id: "q3-bad",
                      label: "Nie widzimy żadnych ryzyk, produkt sam się obroni.",
                      isMistake: true,
                      mistakeFeedback:
                        "Świadomość ryzyk buduje wiarygodność. Każdy doświadczony inwestor wie, że ryzyko istnieje — chce widzieć, jak je testujesz.",
                    },
                  ],
                },
                {
                  id: "end",
                  isEnding: true,
                  endingTitle: "Zaproszenie na 20-minutowy call!",
                  endingSummary:
                    "Nazwałeś realną konkurencję, pokazałeś mierzalny dowód z ostatnich 30 dni i otwarcie wskazałeś największe ryzyko do przetestowania.",
                  endingBadge: "Investor-Ready Q&A",
                  messages: [
                    { senderId: "inv", text: "Brzmisz jak founder, który naprawdę słucha rynku. Wrzuć link do decka — pogadajmy w czwartek." },
                  ],
                },
              ],
            },
          },
        ],
      },
      {
        title: "Rozdział 2: Pitch deck i cold outreach",
        isFreemium: false,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Audytor Pitch Decków (Oko Inwestora)",
            description: "Oceń 4 slajdy z punktu widzenia funduszu VC: OK czy ODRZUĆ.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.DOCUMENT_AUDITOR,
              intro: "Inwestor poświęca na pierwszy przegląd decka średnio 2–3 minuty. Sprawdź każdy slajd według 3 kryteriów.",
              estimatedMinutes: 4,
              rules: [
                { id: "p1", code: "P1", text: "Jedna główna liczba lub teza na slajdzie (czytelna w 5 sek.)." },
                { id: "p2", code: "P2", text: "Brak pustych haseł typu „brak konkurencji” czy „1% rynku Chin”." },
                { id: "p3", code: "P3", text: "Faktyczny dowód/źródło zamiast ogólnych obietnic." },
              ],
              cases: [
                {
                  id: "pd1",
                  title: "Slajd: Trakcja",
                  fields: [
                    { label: "Nagłówek", value: "420 aktywnych uczniów po 6 tygodniach" },
                    { label: "Dane", value: "Retencja D7: 38%, 0 zł wydanych na reklamę" },
                    { label: "Źródło", value: "Logi pilotażu w 3 poznańskich liceach" },
                  ],
                  isValid: true,
                  explanation: "Konkretny, szybki do przeskanowania i podparty realnym pilotażem.",
                },
                {
                  id: "pd2",
                  title: "Slajd: Konkurencja",
                  fields: [
                    { label: "Nagłówek", value: "Jesteśmy pierwsi na świecie" },
                    { label: "Dane", value: "Brak bezpośredniej i pośredniej konkurencji" },
                    { label: "Teza", value: "Użytkownicy będą skazani wyłącznie na nas" },
                  ],
                  isValid: false,
                  violatedRuleId: "p2",
                  explanation: "Łamie P2 — twierdzenie o zerowej konkurencji budzi natychmiastową nieufność.",
                },
                {
                  id: "pd3",
                  title: "Slajd: Rynek",
                  fields: [
                    { label: "Nagłówek", value: "Ogromny potencjał!" },
                    { label: "Dane", value: "Wystarczy, że przejmiemy tylko 1% rynku europejskiego" },
                    { label: "Źródło", value: "Własne oszacowania zespołu" },
                  ],
                  isValid: false,
                  violatedRuleId: "p2",
                  explanation: "Łamie P2 — klisza „wystarczy 1% rynku” bez kalkulacji oddolnej.",
                },
                {
                  id: "pd4",
                  title: "Slajd: Zespół",
                  fields: [
                    { label: "Nagłówek", value: "Dlaczego my?" },
                    { label: "Dane", value: "„Jesteśmy ambitni, pracowici i wierzymy w sukces”" },
                    { label: "Dowód", value: "Brak wcześniejszych projektów lub ról" },
                  ],
                  isValid: false,
                  violatedRuleId: "p3",
                  explanation: "Łamie P3 — przymiotniki nic nie mówią; pokaż konkretny zrealizowany projekt lub wynik.",
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Znajdź i napraw błąd: Cold mail do partnera",
            description: "Dlaczego 90% cold maili ląduje w koszu — znajdź słabe zdanie i popraw je.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.ERROR_HUNTER,
              intro: "Przeczytaj krótkiego maila wysyłanego do mentora lub sponsora i wskaż zdanie, które obniża szansę na odpowiedź.",
              estimatedMinutes: 3,
              challenges: [
                {
                  id: "eh-p1",
                  title: "Cold mail o pilotaż szkolny",
                  context: "Wysyłasz maila do dyrektorki liceum:",
                  lines: [
                    { id: "m1", text: "„Dzień dobry, organizujemy 4-tygodniowy pilotaż narzędzia do nauki dla klas maturalnych.”", isError: false },
                    { id: "m2", text: "„W załączniku przesyłam 14-stronicowy opis i proszę o 60 minut spotkania jutro, żebyśmy omówili wszystkie szczegóły.”", isError: true },
                    { id: "m3", text: "„Czy mogę podesłać 3-slajdowe podsumowanie dla nauczyciela historii?”", isError: false },
                  ],
                  hintAfterFirstMiss: "Zastanów się, które zdanie stawia zbyt wysoką barierę czasu dla zajętej osoby.",
                  fixQuestion: "Jak przeredagować problematyczne zdanie?",
                  fixOptions: [
                    {
                      id: "mf1",
                      label: "Poproś o 10-minutowy telefon lub wysłanie krótkiego 1-stronicowego podsumowania bez wielkiego załącznika.",
                      isCorrect: true,
                      explanation: "Niska bariera wejścia („10 min” lub „czy mogę wysłać 3 slajdy?”) wielokrotnie zwiększa liczbę odpowiedzi.",
                    },
                    {
                      id: "mf2",
                      label: "Dodaj jeszcze drugi załącznik w formacie Excel i dopisz „PILNE!!!” w temacie.",
                      isCorrect: false,
                      explanation: "Presja i ciężkie załączniki niemal gwarantują zignorowanie wiadomości.",
                    },
                  ],
                },
              ],
            },
          },
        ],
      },
      {
        title: "Rozdział 3: Próba generalna i Fact-Check",
        isFreemium: false,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Swipe: 48 godzin do Demo Day",
            description: "Ostatnie decyzje przed wejściem na scenę przed jury.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.DILEMMA_SWIPE,
              intro: "Do finału zostały 2 dni. Balansuj Jakość Pitchu, Produkt, Energię Zespołu i Wiarygodność.",
              estimatedMinutes: 3,
              meters: [
                { id: "pitch", label: "Pitch", emoji: "🎤", initialValue: 50 },
                { id: "product", label: "Produkt", emoji: "💻", initialValue: 50 },
                { id: "energy", label: "Energia", emoji: "⚡", initialValue: 50 },
                { id: "trust", label: "Wiarygodność", emoji: "🛡️", initialValue: 50 },
              ],
              cards: [
                {
                  id: "dd1",
                  speaker: "Zespół tech",
                  role: "48h przed",
                  emoji: "🛠️",
                  situation: "Chcą wrzucić ryzykowną nową funkcję tuż przed live demo na scenie.",
                  leftChoice: {
                    label: "Wrzucamy! Efekt WOW",
                    effects: { pitch: 10, product: -15, energy: -10, trust: -15 },
                    consequence: "Na próbie funkcja się zawiesiła — rośnie stres i ryzyko wpadki na żywo.",
                  },
                  rightChoice: {
                    label: "Zamrażamy kod + backup",
                    effects: { pitch: 10, product: 15, energy: 10, trust: 15 },
                    consequence: "Stabilna wersja i nagranie backup wideo dają 100% spokoju na scenie.",
                  },
                },
                {
                  id: "dd2",
                  speaker: "Kasia",
                  role: "Slajdy",
                  emoji: "📊",
                  situation: "Na prezentacji mamy 18 slajdów na 3 minuty — to 10 sekund na slajd.",
                  leftChoice: {
                    label: "Zostawiamy wszystkie",
                    effects: { pitch: -20, product: 0, energy: -5, trust: -5 },
                    consequence: "Jury ledwo zdążyło zerknąć, a już przełączyłeś dalej.",
                  },
                  rightChoice: {
                    label: "Tniemy do 7 slajdów",
                    effects: { pitch: 25, product: 0, energy: 5, trust: 10 },
                    consequence: "Każdy slajd oddycha i wzmacnia Twoją historię.",
                  },
                },
                {
                  id: "dd3",
                  speaker: "Mentor",
                  role: "Dzień przed",
                  emoji: "🌙",
                  situation: "O 23:00 proponujesz zrobić jeszcze 4 pełne próby zamiast iść spać.",
                  leftChoice: {
                    label: "Ćwiczymy do 2:00",
                    effects: { pitch: -5, product: 0, energy: -25, trust: -5 },
                    consequence: "Na scenie zabrakło świeżości i łatwo uciekły proste słowa.",
                  },
                  rightChoice: {
                    label: "1 próba rano + sen",
                    effects: { pitch: 15, product: 0, energy: 20, trust: 10 },
                    consequence: "Wypoczęty głos i spokojna głowa wypadły świetnie w Q&A.",
                  },
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Feed Fact-Check: Chwytliwe statystyki z sieci",
            description: "Sprawdź post z feedu startupowego — odróżnij realne dane od manipulacji.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.FACT_CHECK,
              mode: "social_feed",
              intro: "W social mediach łatwo trafić na napompowane „sukcesy”. Przeanalizuj wpis i porównaj ze źródłem.",
              estimatedMinutes: 3,
              items: [
                {
                  id: "sf-1",
                  headerTitle: "@startup_hype_pl",
                  headerMeta: "Post viralowy • 18,4 tys. wyświetleń",
                  promptOrContext: "„Jak nasz 17-letni zespół podbił rynek w tydzień! 🧵👇”",
                  segments: [
                    {
                      id: "sf1-1",
                      text: "Wystartowaliśmy z prostą stroną i zebraliśmy 500 kliknięć z posta na TikToku.",
                      isSuspicious: false,
                    },
                    {
                      id: "sf1-2",
                      text: "To oznacza, że mamy już 500 płacących klientów i nasz produkt jest wart 5 mln zł!",
                      isSuspicious: true,
                      issueLabel: "Błąd: kliknięcie ≠ klient płacący",
                      correction: "Kliknięcia mierzą zainteresowanie reklamą, nie przychód ani wycenę startupu.",
                      explanation: "Mylenie tzw. vanity metrics (zasięg, kliki) z realnym przychodem to najczęstsza manipulacja w sieci.",
                    },
                  ],
                  sources: [
                    {
                      title: "Podstawy analityki startupowej",
                      snippet: "500 kliknięć przy typowej konwersji 2% daje ok. 10 realnych transakcji, nie 500 klientów.",
                    },
                  ],
                  fallacyQuestion: {
                    question: "Jak nazwać ten błąd w poście?",
                    options: [
                      "Mylenie metryk próżności (vanity metrics) z wartością biznesową",
                      "Argument z autorytetu naukowego",
                      "Poprawna metoda wyceny DCF",
                    ],
                    correctIndex: 0,
                    explanation: "Zasięg i kliknięcia nie są przychodem ani dowodem Product-Market Fit.",
                  },
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.QUIZ,
            title: "Sprawdzian: Pitchowanie Startupu",
            description: "Krótki test zamykający — próg zaliczenia 75%.",
            thresholdScore: 75,
            attemptsLimit: null,
            quizCooldownInHours: null,
            questions: [
              {
                type: "single_choice",
                title: "Co jest głównym celem krótkiego 60-sekundowego Elevator Pitchu?",
                language: "pl",
                options: [
                  { optionText: "Wyrecytowanie całej historii firmy od dzieciństwa", isCorrect: false, language: "pl" },
                  { optionText: "Zainteresowanie słuchacza na tyle, żeby umówił dłuższą rozmowę", isCorrect: true, language: "pl" },
                  { optionText: "Użycie jak największej liczby angielskich skrótów", isCorrect: false, language: "pl" },
                ],
              },
              {
                type: "single_choice",
                title: "Które zdanie na slajdzie „Konkurencja” jest czerwoną flagą dla inwestora?",
                language: "pl",
                options: [
                  { optionText: "„Nie mamy żadnej konkurencji”", isCorrect: true, language: "pl" },
                  { optionText: "„Obecnie użytkownicy radzą sobie za pomocą Excela i grup na Discordzie”", isCorrect: false, language: "pl" },
                  { optionText: "„Porównaliśmy 3 rozwiązania pod kątem czasu i ceny”", isCorrect: false, language: "pl" },
                ],
              },
              {
                type: "single_choice",
                title: "Jak powinien kończyć się skuteczny pitch?",
                language: "pl",
                options: [
                  { optionText: "Ogólnym „Dziękuję, zapraszam do kontaktu”", isCorrect: false, language: "pl" },
                  { optionText: "Konkretnym „Ask” — np. kogo szukasz do pilotażu i w jakim terminie", isCorrect: true, language: "pl" },
                  { optionText: "Pytaniem „To kto daje kasę?”", isCorrect: false, language: "pl" },
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // KURS 4: Zarządzanie Stresem i Presją
  // =========================================================================
  {
    title: "Zarządzanie Stresem i Presją",
    description:
      "<p>Stres przed maturą, projektem albo wystąpieniem nie oznacza, że jesteś słaby — to naturalny <strong>system alarmowy organizmu</strong>. Problem zaczyna się wtedy, gdy alarm wyje przez cały tydzień i blokuje myślenie.</p><p>W tym kursie poznasz różnicę między presją, która napędza (eustres), a przeciążeniem. Przećwiczysz <strong>90-sekundowy reset ciała</strong>, stawianie granic w zespole i odróżnianie sprawdzonych metod od pseudonaukowych trików z sieci.</p>",
    status: "published",
    priceInCents: 0,
    currency: "pln",
    category: "Rozwój osobisty i mindset",
    language: "pl",
    hasCertificate: true,
    thumbnailS3Key: "/course-covers/zarzadzanie-stresem.jpg",
    thumbnailPositionY: 50,
    chapters: [
      {
        title: "Rozdział 1: Biologia stresu i szybki reset",
        isFreemium: true,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Stres pod maską: co dzieje się w Twojej głowie i jak to zresetować",
            description: "Krótka talia o biologii presji, eustresie i fizjologicznym westchnieniu.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.STORY_DECK,
              subtitle: "Konkretne narzędzia oparte na fizjologii, nie puste „nie stresuj się”",
              estimatedMinutes: 3,
              cards: [
                {
                  id: "str-1",
                  badge: "Karta 1/6",
                  emoji: "⚡",
                  accentColor: "#0EA5E9",
                  title: "Stres to paliwo — dopóki ma wyłącznik",
                  body: "Eustres to krótka mobilizacja przed ważnym sprawdzianem czy meczem: szybsze tętno, ostrzejsza uwaga. Problem pojawia się przy dystresie — gdy napięcie trwa dniami bez regeneracji.",
                  bullets: [
                    "Krótka presja poprawia koncentrację i reakcję",
                    "Przewlekły stres zawęża pamięć roboczą i psuje sen",
                  ],
                  takeaway: "Nie chodzi o zero stresu, tylko o szybki powrót do równowagi.",
                },
                {
                  id: "str-2",
                  badge: "Karta 2/6",
                  emoji: "🧠",
                  accentColor: "#6366F1",
                  title: "Reguła 90 sekund emocji",
                  body: "Pierwsza fala adrenaliny po trudnej wiadomości lub pytaniu nauczyciela trwa fizjologicznie ok. 90 sekund. To, co czujesz po 20 minutach, napędzasz już własnymi myślami i scenariuszami w głowie.",
                  takeaway: "Zanim odpiszesz w emocjach, daj układowi nerwowemu 90 sekund.",
                },
                {
                  id: "str-3",
                  badge: "Karta 3/6",
                  emoji: "🌬️",
                  accentColor: "#10B981",
                  title: "Fizjologiczne westchnienie (reset w 30 sek.)",
                  body: "Weź głęboki wdech nosem, potem krótki dodatkowy „dowdech” na szczycie płuc i bardzo długi, spokojny wydech ustami. Już 2–3 powtórzenia aktywują układ przywspółczulny i zwalniają tętno.",
                  microCheck: {
                    question: "Który element oddechu najmocniej obniża napięcie i tętno?",
                    options: [
                      "Jak najszybsze, płytkie wdechy przez usta",
                      "Wydech wyraźnie dłuższy od wdechu",
                      "Wstrzymywanie powietrza aż zakręci się w głowie",
                    ],
                    correctIndex: 1,
                    explanation:
                      "Dłuższy wydech wysyła przez nerw błędny sygnał do mózgu, że zagrożenie minęło i można zwolnić.",
                  },
                },
                {
                  id: "str-4",
                  badge: "Karta 4/6",
                  emoji: "🔄",
                  accentColor: "#F59E0B",
                  title: "Nazwij to, żeby to zmniejszyć",
                  body: "Badania nad emocjami pokazują, że samo konkretne nazwanie stanu („czuję napięcie, bo nie skończyłem slajdów”) wycisza aktywność ciała migdałowatego szybciej niż udawanie, że wszystko jest OK.",
                  bullets: [
                    "Zamiast: „Wszystko się sypie!”",
                    "Powiedz: „Boję się oceniania i potrzebuję 15 min na plan”",
                  ],
                },
                {
                  id: "str-5",
                  badge: "Karta 5/6",
                  emoji: "🛏️",
                  accentColor: "#6366F1",
                  title: "Zmęczenie udaje katastrofę",
                  body: "Po 5 godzinach snu mózg traktuje zwykłego maila jak kryzys egzystencjalny. Jedna pełna noc snu często rozwiązuje połowę „nieodwracalnych” problemów z wieczora.",
                },
                {
                  id: "str-6",
                  badge: "Karta 6/6",
                  emoji: "🧭",
                  accentColor: "#10B981",
                  title: "Krąg wpływu: odetnij szum",
                  body: "Podziel stresory na dwie listy: na co masz wpływ dziś (pierwszy krok, prośba o pomoc, sen) i na co nie masz (humor egzaminatora, opinie innych). Całą energię kieruj wyłącznie w pierwszą listę.",
                  microCheck: {
                    question: "Dzień przed ważną prezentacją zaczynasz panikować. Co realnie obniży stres najszybciej?",
                    options: [
                      "Zapisanie 1 konkretnego kroku, który możesz jeszcze zrobić, + 3 fizjologiczne westchnienia",
                      "Przewijanie TikToka przez 2 godziny, żeby „nie myśleć”",
                      "Sprawdzanie w głowie wszystkich możliwych kompromitacji na scenie",
                    ],
                    correctIndex: 0,
                    explanation:
                      "Połączenie krótkiego resetu ciała z jednym małym działaniem odzyskuje poczucie kontroli.",
                  },
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Zawsze, Czasem czy Nigdy? Fakty i mity o stresie",
            description: "Sprawdź, które popularne rady naprawdę działają, a które pogarszają sprawę.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.ALWAYS_SOMETIMES_NEVER,
              intro: "Posegreguj popularne twierdzenia o presji i odpoczynku.",
              estimatedMinutes: 3,
              statements: [
                {
                  id: "st-asn-1",
                  text: "Każdy stres jest szkodliwy i trzeba go całkowicie wyeliminować z życia.",
                  correctBucket: "never",
                  explanation: "Umiarkowana, krótkotrwała presja (eustres) pomaga się skupić i rozwijać odporność.",
                },
                {
                  id: "st-asn-2",
                  text: "Rozmowa o tym, co Cię przytłacza, z zaufaną osobą realnie obniża napięcie.",
                  correctBucket: "always",
                  explanation: "Wsparcie społeczne i nazwanie problemu redukują reakcję stresową organizmu.",
                },
                {
                  id: "st-asn-3",
                  text: "Kawa lub energetyk przed sprawdzianem poprawiają wynik.",
                  correctBucket: "sometimes",
                  explanation: "Zbyt duża dawka kofeiny przy wysokim stresie nasila drżenie rąk, kołatanie serca i pustkę w głowie.",
                  conditionPrompt: "Kiedy kofeina ma sens przed wysiłkiem?",
                  conditionOptions: [
                    "W małej dawce, gdy jesteś wyspany i nie reagujesz na nią lękiem",
                    "O 2:00 w nocy jako zamiennik snu przed porannym egzaminem",
                  ],
                  correctConditionIndex: 0,
                },
                {
                  id: "st-asn-4",
                  text: "Krótkie wyjście na spacer bez słuchawek potrafi rozładować napięcie szybciej niż scrollowanie.",
                  correctBucket: "always",
                  explanation: "Ruch i brak nadmiaru bodźców pozwalają mózgowi przetworzyć emocje i obniżyć kortyzol.",
                },
                {
                  id: "st-asn-5",
                  text: "Presja czasu zwiększa kreatywność i jakość pracy.",
                  correctBucket: "sometimes",
                  explanation: "Deadliny pomagają skończyć zadanie, ale zbyt ciasny termin powoduje błędy i panikę.",
                  conditionPrompt: "Kiedy presja czasu pomaga?",
                  conditionOptions: [
                    "Gdy zadanie jest dobrze zrozumiane i termin daje realną przestrzeń na wykonanie",
                    "Gdy zaczynasz cały projekt od zera o 23:30",
                  ],
                  correctConditionIndex: 0,
                },
              ],
            },
          },
        ],
      },
      {
        title: "Rozdział 2: Granice i presja otoczenia",
        isFreemium: false,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Swipe: Tydzień przed egzaminem i finałem projektu",
            description: "5 realnych decyzji — utrzymaj równowagę między Wynikami, Energią, Spokojem i Relacjami.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.DILEMMA_SWIPE,
              intro: "Masz przed sobą 7 intensywnych dni. Każda decyzja coś daje i coś zabiera — pilnuj, by żaden pasek nie spadł do zera.",
              estimatedMinutes: 3,
              summaryTitle: "Twój bilans odporności po ciężkim tygodniu",
              meters: [
                { id: "energy", label: "Energia", emoji: "🔋", initialValue: 50 },
                { id: "calm", label: "Spokój", emoji: "🧘", initialValue: 50 },
                { id: "results", label: "Wyniki", emoji: "🎯", initialValue: 50 },
                { id: "relations", label: "Relacje", emoji: "🤝", initialValue: 50 },
              ],
              cards: [
                {
                  id: "st-sw-1",
                  speaker: "Kolega z klasy",
                  role: "Wiadomość o 21:40",
                  emoji: "📱",
                  situation: "„Dasz radę ogarnąć dziś jeszcze moją część slajdów? Nie zdążyłem przez trening.”",
                  leftChoice: {
                    label: "Biorę to na siebie po nocy",
                    effects: { energy: -25, calm: -15, results: 10, relations: 5 },
                    consequence: "Slajdy są gotowe, ale wstałeś wykończony i coraz bardziej wkurzony na partnera.",
                  },
                  rightChoice: {
                    label: "Proponuję podział rano",
                    effects: { energy: 10, calm: 10, results: 5, relations: 10 },
                    consequence: "Ustaliliście prosty kompromis: on robi szkielet rano, Ty szlifujesz 2 kluczowe slajdy.",
                  },
                },
                {
                  id: "st-sw-2",
                  speaker: "Twój plan dnia",
                  role: "Sobota po południu",
                  emoji: "📚",
                  situation: "Czujesz, że po 4 godzinach nauki głowa już nic nie zapamiętuje, ale wyrzuty sumienia każą siedzieć dalej.",
                  leftChoice: {
                    label: "Cisnę jeszcze 2 godziny",
                    effects: { energy: -20, calm: -20, results: -5, relations: 0 },
                    consequence: "Czytałeś te same 3 strony w kółko i zamknąłeś dzień z jeszcze większym stresem.",
                  },
                  rightChoice: {
                    label: "45 min przerwy + spacer",
                    effects: { energy: 20, calm: 15, results: 10, relations: 5 },
                    consequence: "Po powrocie zamknąłeś powtórkę w 30 minut ze świeżą głową.",
                  },
                },
                {
                  id: "st-sw-3",
                  speaker: "Rodzic",
                  role: "Rozmowa przy obiedzie",
                  emoji: "🏠",
                  situation: "„Nie stresujesz się trochę za mało? Jak ja zdawałem, to uczyłem się od rana do nocy.”",
                  leftChoice: {
                    label: "Trzaskam drzwiami",
                    effects: { energy: -10, calm: -20, results: 0, relations: -25 },
                    consequence: "Napięcie w domu urosło i zamiast się uczyć, godzinę rozpamiętywałeś kłótnię.",
                  },
                  rightChoice: {
                    label: "Pokazuję konkretny plan",
                    effects: { energy: 0, calm: 15, results: 10, relations: 15 },
                    consequence: "Kiedy pokazujesz konkret (co dziś i co jutro), presja zamienia się we wsparcie.",
                  },
                },
                {
                  id: "st-sw-4",
                  speaker: "Grupa na Discordzie",
                  role: "Wieczór przed testem",
                  emoji: "💬",
                  situation: "20 osób pisze w panice, że „nic nie umie” i wrzuca kolejne trudne zadania, których nie przerabiałeś.",
                  leftChoice: {
                    label: "Czytam wszystko do północy",
                    effects: { energy: -15, calm: -25, results: -10, relations: 5 },
                    consequence: "Cudzy stres udzielił się Tobie i zasnąłeś z gonitwą myśli.",
                  },
                  rightChoice: {
                    label: "Wyciszam serwer do jutra",
                    effects: { energy: 15, calm: 20, results: 10, relations: 0 },
                    consequence: "Utrzymałeś spokój i powtórzyłeś dokładnie to, co zaplanowałeś.",
                  },
                },
                {
                  id: "st-sw-5",
                  speaker: "Nauczyciel / Mentor",
                  role: "Dzień prezentacji",
                  emoji: "🎤",
                  situation: "Okazuje się, że możesz poprosić o przesunięcie wystąpienia o 15 minut, żeby spokojnie podpiąć sprzęt i odetchnąć.",
                  leftChoice: {
                    label: "Milczę i wchodzę w biegu",
                    effects: { energy: -10, calm: -15, results: -10, relations: 0 },
                    consequence: "Zadyszka i stres na starcie sprawiły, że zgubiłeś pierwsze zdanie.",
                  },
                  rightChoice: {
                    label: "Spokojnie proszę o 15 min",
                    effects: { energy: 5, calm: 20, results: 15, relations: 5 },
                    consequence: "Miałeś czas na 3 głębokie wydechy i zacząłeś pewnie.",
                  },
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Czat: #ekipa-projekt o 23:15 przed oddaniem",
            description: "Postaw zdrową granicę bez konfliktu i uratuj termin (Branch & Bottleneck).",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.CHAT_SCENARIO,
              channelName: "#ekipa-projekt",
              intro: "Jest 23:15, jutro o 9:00 prezentujecie projekt. W czacie właśnie zaczyna się nocna panika.",
              estimatedMinutes: 3,
              characters: [
                { id: "majka", name: "Majka", role: "Design & slajdy", avatarEmoji: "🎨" },
                { id: "filip", name: "Filip", role: "Research", avatarEmoji: "🔎" },
              ],
              startNodeId: "s1",
              nodes: [
                {
                  id: "s1",
                  messages: [
                    { senderId: "majka", text: "Ej, w ogóle zmieńmy cały motyw kolorystyczny i przeróbmy 8 slajdów od zera! Możemy posiedzieć do 3:00." },
                    { senderId: "filip", text: "Eee… ja jutro mam pierwszą lekcję z matmy, ale nie chcę wyjść na lesera." },
                  ],
                  choices: [
                    {
                      id: "sc1-good",
                      label: "Doceniam pomysł, ale o 23:15 robimy tylko błędy. Poprawmy 2 literówki i idźmy spać — rano będziemy mieć świeże głowy.",
                      nextNodeId: "s2",
                      setFlags: ["granice"],
                    },
                    {
                      id: "sc1-bad",
                      label: "Dobra, lecimy do 3:00, potem wypiję dwa energetyki i jakoś będzie!",
                      isMistake: true,
                      mistakeFeedback:
                        "Przerabianie prezentacji w środku nocy psuje jakość, myślenie na Q&A i atmosferę w zespole następnego dnia.",
                    },
                  ],
                },
                {
                  id: "s2",
                  messages: [
                    { senderId: "majka", text: "No dobra, ale serio się boję, że to wygląda zbyt prosto i jury nas zje…" },
                  ],
                  choices: [
                    {
                      id: "sc2-good",
                      label: "Jury ocenia jasność pomysłu, nie gradienty. Zróbmy 15-min próbę rano o 8:15 i wyśpijmy się po 7 godzin.",
                      nextNodeId: "end",
                      setFlags: ["spokoj"],
                    },
                    {
                      id: "sc2-bad",
                      label: "Przesadzasz, nie wymyślaj dramatów o tej porze.",
                      isMistake: true,
                      mistakeFeedback:
                        "Bagatelizowanie czyjegoś lęku wywołuje opór. Nazwij obawę i zaproponuj konkretny, spokojny plan.",
                    },
                  ],
                },
                {
                  id: "end",
                  isEnding: true,
                  endingTitle: "Zespół wyspany i gotowy!",
                  endingSummary:
                    "Zatrzymałeś nocny perfekcjonizm, uznałeś obawę Majki i zamieniłeś chaos na krótki, wykonalny plan na rano.",
                  endingBadge: "Spokojny lider",
                  messages: [
                    { senderId: "filip", text: "Dzięki! Poważnie mi ulżyło. Widzimy się o 8:15." },
                    { senderId: "majka", text: "Racja, idę spać. Dobranoc ekipa 🙌" },
                  ],
                },
              ],
            },
          },
        ],
      },
      {
        title: "Rozdział 3: Weryfikacja porad i mapa odporności",
        isFreemium: false,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Feed Fact-Check: Virale o ‚szybkim pokonaniu stresu’",
            description: "Odróżnij sprawdzone techniki od szkodliwych mitów z social mediów.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.FACT_CHECK,
              mode: "social_feed",
              intro: "Algorytm kocha skróty i cudowne triki. Przeanalizuj 2 wpisy i kliknij podejrzane fragmenty.",
              estimatedMinutes: 3,
              items: [
                {
                  id: "st-fc-1",
                  headerTitle: "@biohack_10sek",
                  headerMeta: "Rolka • 240 tys. polubień",
                  promptOrContext: "„Jak całkowicie usunąć lęk przed maturą w 1 weekend!”",
                  segments: [
                    {
                      id: "stf1-1",
                      text: "Regularny sen 7–9 godzin i krótki spacer w ciągu dnia wspierają pamięć i obniżają napięcie.",
                      isSuspicious: false,
                    },
                    {
                      id: "stf1-2",
                      text: "Wystarczy przez 48 godzin nie wychodzić z łóżka i wyciąć wszystkie trudne tematy, a Twój kortyzol spadnie na zawsze do zera.",
                      isSuspicious: true,
                      issueLabel: "Mit + unikanie problemu",
                      correction: "Unikanie trudnych tematów obniża stres tylko na chwilę, a potem potęguje panikę. Kortyzol nigdy nie powinien wynosić zero.",
                      explanation: "Unikanie uczy mózg, że zagrożenie jest większe niż w rzeczywistości. Lepsze są małe, kontrolowane kroki.",
                    },
                  ],
                  sources: [
                    {
                      title: "Podstawy psychologii stresu",
                      snippet: "Kortyzol reguluje rytm dobowy i energię — zdrowa jest jego równowaga, nie poziom zerowy.",
                    },
                  ],
                  fallacyQuestion: {
                    question: "Dlaczego całkowite unikanie źródła stresu zwykle pogarsza sytuację?",
                    options: [
                      "Daje chwilową ulgę, ale problem rośnie i mózg dostaje sygnał, że sobie nie poradzisz",
                      "Bo w łóżku nie działa Wi-Fi",
                      "Bo zawsze lepiej nie spać",
                    ],
                    correctIndex: 0,
                    explanation: "Chwilowa ulga z unikania napędza jeszcze silniejszy stres tuż przed terminem.",
                  },
                },
                {
                  id: "st-fc-2",
                  headerTitle: "@hustle_mindset_daily",
                  headerMeta: "Post • 41 tys. udostępnień",
                  promptOrContext: "„Prawdziwi liderzy nie odpoczywają!”",
                  segments: [
                    {
                      id: "stf2-1",
                      text: "Konsekwencja i jasne priorytety pomagają dowozić ambitne projekty.",
                      isSuspicious: false,
                    },
                    {
                      id: "stf2-2",
                      text: "Jeśli potrzebujesz dnia wolnego albo snu dłuższego niż 4 godziny, po prostu nie masz charakteru i przegrasz ze wszystkimi.",
                      isSuspicious: true,
                      issueLabel: "Toksyczna kultura przepracowania",
                      correction: "Niedobór snu pogarsza podejmowanie decyzji, refleks i kreatywność jak łagodny stan upojenia.",
                      explanation: "Regeneracja to część wydajności, nie jej przeciwieństwo.",
                    },
                  ],
                  sources: [
                    {
                      title: "Badania nad snem i decyzjami",
                      snippet: "Długotrwały sen po 4–5 godz. kumuluje deficyt uwagi porównywalny z nieprzespaną nocą.",
                    },
                  ],
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Macierz 4×4: Mapa Twojej odporności",
            description: "Pogrupuj 16 elementów w 4 ukryte kategorie zarządzania stresem.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.CONNECTIONS_MATRIX,
              intro: "Połącz 16 haseł w 4 logiczne grupy. Uważaj na podchwytliwe skojarzenia!",
              estimatedMinutes: 3,
              maxMistakes: 4,
              groups: [
                {
                  id: "st-g1",
                  title: "Sygnały stresu w ciele",
                  difficulty: 1,
                  explanation: "Fizjologiczne objawy, że organizm wrzucił tryb alarmowy.",
                  items: ["Napięte barki", "Płytki oddech", "Szybkie tętno", "Ściśnięty żołądek"],
                },
                {
                  id: "st-g2",
                  title: "Szybkie resety (do 5 min)",
                  difficulty: 2,
                  explanation: "Techniki, które wyciszają układ nerwowy niemal od razu.",
                  items: ["Długi wydech", "Zimna woda na twarz", "Krótki spacer", "Nazwanie emocji"],
                },
                {
                  id: "st-g3",
                  title: "Pułapki, które nakręcają presję",
                  difficulty: 3,
                  explanation: "Nawyki dające pozorną ulgę, które podnoszą kortyzol.",
                  items: ["Doomscrolling", "Perfekcjonizm", "Zarwana noc", "Porównywanie się"],
                },
                {
                  id: "st-g4",
                  title: "Filary długofalowej odporności",
                  difficulty: 4,
                  explanation: "Nawykowe podstawy, które chronią przed wypaleniem.",
                  items: ["7–9 godz. snu", "Granice", "Ruch regularny", "Zaufani ludzie"],
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.QUIZ,
            title: "Sprawdzian: Zarządzanie Stresem i Presją",
            description: "Krótki test podsumowujący — próg zaliczenia 75%.",
            thresholdScore: 75,
            attemptsLimit: null,
            quizCooldownInHours: null,
            questions: [
              {
                type: "single_choice",
                title: "Co najszybciej wysyła do mózgu sygnał uspokojenia podczas techniki fizjologicznego westchnienia?",
                language: "pl",
                options: [
                  { optionText: "Wyraźnie wydłużony, spokojny wydech", isCorrect: true, language: "pl" },
                  { optionText: "Szybkie wstrzymywanie powietrza", isCorrect: false, language: "pl" },
                  { optionText: "Krótkie, głośne sapnięcia nosem", isCorrect: false, language: "pl" },
                ],
              },
              {
                type: "single_choice",
                title: "Czym różni się eustres od dystresu?",
                language: "pl",
                options: [
                  { optionText: "Eustres to krótka mobilizacja, dystres to przewlekłe przeciążenie bez regeneracji", isCorrect: true, language: "pl" },
                  { optionText: "Eustres występuje tylko w wakacje", isCorrect: false, language: "pl" },
                  { optionText: "Nie ma żadnej różnicy", isCorrect: false, language: "pl" },
                ],
              },
              {
                type: "single_choice",
                title: "Jaka reakcja na nocny pomysł przerobienia całej prezentacji o 23:15 jest najzdrowsza?",
                language: "pl",
                options: [
                  { optionText: "Siedzenie do 3:00 w nocy, żeby „nie wyjść na słabego”", isCorrect: false, language: "pl" },
                  { optionText: "Zaproponowanie poprawy tylko krytycznych błędów, snu i krótkiej próby rano", isCorrect: true, language: "pl" },
                  { optionText: "Zignorowanie zespołu bez żadnej odpowiedzi", isCorrect: false, language: "pl" },
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // KURS 5: Growth Mindset vs Fixed Mindset
  // =========================================================================
  {
    title: "Growth Mindset vs Fixed Mindset",
    description:
      "<p>„Nie mam głowy do matmy”, „Nie jestem typem lidera”, „On ma po prostu talent”. Takie zdania brzmią jak fakty, ale w rzeczywistości to nawyk <strong>Fixed Mindset</strong> — nastawienia, które blokuje naukę po pierwszej porażce.</p><p>Ten kurs pokazuje, jak działa <strong>neuroplastyczność</strong> i nastawienie na rozwój (Carol Dweck): siła słowa „jeszcze nie”, przyjmowanie feedbacku bez zamykania się oraz celowa praktyka zamiast czekania na wrodzony talent.</p>",
    status: "published",
    priceInCents: 0,
    currency: "pln",
    category: "Rozwój osobisty i mindset",
    language: "pl",
    hasCertificate: true,
    thumbnailS3Key: "/course-covers/growth-vs-fixed-mindset.jpg",
    thumbnailPositionY: 50,
    chapters: [
      {
        title: "Rozdział 1: Neuroplastyczność i magia ‚jeszcze nie’",
        isFreemium: true,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Talent to start, nie sufit: dwa systemy operacyjne w głowie",
            description: "Poznaj różnicę między Fixed a Growth Mindset w 6 dynamicznych kartach.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.STORY_DECK,
              subtitle: "Co naprawdę dzieje się w mózgu, kiedy robisz coś trudnego",
              estimatedMinutes: 3,
              cards: [
                {
                  id: "gm-1",
                  badge: "Karta 1/6",
                  emoji: "🌱",
                  accentColor: "#10B981",
                  title: "Fixed vs Growth — czym naprawdę się różnią?",
                  body: "Fixed Mindset zakłada, że Twoje umiejętności są stałą metką („jestem humanistą”). Growth Mindset traktuje je jak mięsień: dzisiejszy wynik to punkt startu, nie ostateczny wyrok.",
                  bullets: [
                    "Fixed: unika błędów, bo „udowadniają”, że jest słaby",
                    "Growth: używa błędów jako informacji, co poprawić",
                  ],
                  takeaway: "Nikt nie ma w 100% Growth Mindset — to tryb, który przełączasz w konkretnej chwili.",
                },
                {
                  id: "gm-2",
                  badge: "Karta 2/6",
                  emoji: "🧠",
                  accentColor: "#6C5CFF",
                  title: "Neuroplastyczność: mózg zmienia się w działaniu",
                  body: "Za każdym razem, gdy zmagasz się z trudnym zadaniem i sprawdzasz, gdzie był błąd, połączenia między neuronami wzmacniają się. Uczucie „to jest ciężkie” to dosłownie znak, że mózg buduje nową trasę.",
                },
                {
                  id: "gm-3",
                  badge: "Karta 3/6",
                  emoji: "➕",
                  accentColor: "#F59E0B",
                  title: "Jedno słowo, które zmienia perspektywę: „JESZCZE”",
                  body: "Zamień zamknięte zdanie na otwarte. Zamiast „nie umiem mówić po angielsku płynnie” powiedz „nie umiem mówić płynnie… jeszcze”. To zostawia drzwi uchylone dla strategii.",
                  microCheck: {
                    question: "Który komentarz po słabym sprawdzianie najlepiej wspiera Growth Mindset?",
                    options: [
                      "„Jesteś zdolny, ale miałeś po prostu pecha do pytań”",
                      "„Widzisz, gdzie uciekły punkty — sprawdźmy inną metodę powtórek przed następnym razem”",
                      "„Matematyka po prostu nie jest dla Ciebie, daj sobie spokój”",
                    ],
                    correctIndex: 1,
                    explanation:
                      "Skupienie na strategii i procesie pomaga się poprawić, zamiast przyklejać stałą etykietę (nawet pozytywną).",
                  },
                },
                {
                  id: "gm-4",
                  badge: "Karta 4/6",
                  emoji: "🪞",
                  accentColor: "#EC4899",
                  title: "Feedback to dane o pracy, nie o Tobie",
                  body: "Kiedy ktoś mówi „ten slajd jest nieczytelny”, nie mówi „jesteś beznadziejny”. Oddzielenie ego od projektu to jedna z najrzadszych i najcenniejszych supermocy w szkole i biznesie.",
                },
                {
                  id: "gm-5",
                  badge: "Karta 5/6",
                  emoji: "⚠️",
                  accentColor: "#EF4444",
                  title: "Uwaga na „False Growth Mindset”",
                  body: "Growth Mindset to nie powtarzanie „wystarczy się starać!”. Jeśli przez miesiąc uczysz się nieskuteczną metodą (np. samo zakreślanie tekstu), sam wysiłek bez zmiany strategii nic nie da.",
                  takeaway: "Wysiłek + dobra strategia + feedback = realny postęp.",
                },
                {
                  id: "gm-6",
                  badge: "Karta 6/6",
                  emoji: "🎯",
                  accentColor: "#10B981",
                  title: "Praktyka celowa zamiast autopilota",
                  body: "Granie 100 razy tej samej łatwej piosenki nie czyni Cię lepszym muzykiem. Rozwój dzieje się na granicy trudności — tam, gdzie robisz 20–30% błędów i od razu je korygujesz.",
                  microCheck: {
                    question: "Co najlepiej opisuje tzw. False Growth Mindset?",
                    options: [
                      "Chwalenie samego ślepego wysiłku bez sprawdzania strategii i efektów",
                      "Prośba o feedback po pierwszej wersji projektu",
                      "Przyznanie, że czegoś jeszcze nie potrafisz",
                    ],
                    correctIndex: 0,
                    explanation:
                      "Sama motywacja bez zmiany metody nauki szybko kończy się frustracją.",
                  },
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Znajdź i napraw błąd: Myśli po porażce",
            description: "Wyłap zdanie z trybu Fixed Mindset i przeformułuj je w konkretny plan.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.ERROR_HUNTER,
              intro: "Kliknij myśl, która zamyka dalszy rozwój, i zamień ją na zdanie dające pole do działania.",
              estimatedMinutes: 3,
              challenges: [
                {
                  id: "gm-eh-1",
                  title: "Po odrzuceniu pomysłu na konkurs",
                  context: "Zespół dostał informację, że projekt nie przeszedł do finału:",
                  lines: [
                    { id: "g1", text: "„Szkoda, że się nie udało — poprośmy jury o 2 zdania feedbacku.”", isError: false },
                    { id: "g2", text: "„To dowód, że po prostu nie nadajemy się do takich rzeczy i nie ma sensu startować za rok.”", isError: true },
                    { id: "g3", text: "„Sprawdźmy, który element opisu był najmniej zrozumiały.”", isError: false },
                  ],
                  hintAfterFirstMiss: "Szukaj zdania, które zamienia jedną porażkę w stały wyrok o całym zespole.",
                  fixQuestion: "Czym zastąpić błędne zdanie?",
                  fixOptions: [
                    {
                      id: "gf1",
                      label: "„Ta wersja projektu nie była jeszcze gotowa — z tego feedbacku wyciągniemy 2 konkretne poprawki do kolejnej edycji.”",
                      isCorrect: true,
                      explanation: "Konkretny wniosek odblokowuje działanie zamiast zamykać temat etykietą.",
                    },
                    {
                      id: "gf2",
                      label: "„Jury się po prostu nie zna, więc nie musimy niczego zmieniać.”",
                      isCorrect: false,
                      explanation: "Zrzucanie całej winy na innych blokuje naukę dokładnie tak samo jak obwinianie siebie.",
                    },
                  ],
                },
                {
                  id: "gm-eh-2",
                  title: "Pierwsza próba programowania / nowej umiejętności",
                  context: "Ktoś właśnie uczy się nowej rzeczy i utknął na błędzie:",
                  lines: [
                    { id: "g21", text: "„Kod się wywala — przeczytam dokładnie komunikat błędu.”", isError: false },
                    { id: "g22", text: "„Kuba ogarnął to w godzinę, a ja nadal nie — widocznie nie mam do tego mózgu.”", isError: true },
                    { id: "g23", text: "„Rozbiję ten problem na mniejszy kawałek i sprawdzę dokumentację.”", isError: false },
                  ],
                  hintAfterFirstMiss: "Zwróć uwagę na porównanie tempa i wniosek o „braku mózgu do tego”.",
                  fixQuestion: "Jak zmienić to zdanie na Growth Mindset?",
                  fixOptions: [
                    {
                      id: "gf21",
                      label: "„Kuba mógł już widzieć podobne zadania wcześniej — potrzebuję innej ścieżki i kolejnego małego kroku.”",
                      isCorrect: true,
                      explanation: "Porównuj swój dzisiejszy krok ze sobą sprzed tygodnia, nie z ukrytą historią ćwiczeń kogoś innego.",
                    },
                    {
                      id: "gf22",
                      label: "„Zostawię to i poczekam, aż nagle samo stanie się łatwe.”",
                      isCorrect: false,
                      explanation: "Umiejętności rosną dzięki próbom i korektom, nie od samego czekania.",
                    },
                  ],
                },
              ],
            },
          },
        ],
      },
      {
        title: "Rozdział 2: Feedback i praktyka celowa",
        isFreemium: false,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Czat: #feedback-room po ostrej uwadze mentora",
            description: "Odróżnij krytykę pracy od ataku na siebie i wyciągnij maksimum wartości.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.CHAT_SCENARIO,
              channelName: "#feedback-room",
              intro: "Właśnie wysłałeś swój pierwszy projekt aplikacji do mentorki. Jej odpowiedź jest szczera i dość krótka.",
              estimatedMinutes: 3,
              characters: [
                { id: "nina", name: "Nina", role: "Mentorka produktu", avatarEmoji: "🧭" },
              ],
              startNodeId: "f1",
              nodes: [
                {
                  id: "f1",
                  messages: [
                    { senderId: "nina", text: "Hej, przejrzałam prototyp. Ekran główny jest przeładowany i przez pierwsze 20 sekund nie wiedziałam, do czego służy aplikacja." },
                  ],
                  choices: [
                    {
                      id: "fc1-good",
                      label: "Dzięki za konkret! Które 2 elementy na ekranie głównym najbardziej odciągały Twoją uwagę?",
                      nextNodeId: "f2",
                      setFlags: ["ciekawosc"],
                    },
                    {
                      id: "fc1-bad",
                      label: "Włożyłem w to cały weekend! Wszystkim znajomym się podobało, może po prostu nie jesteś targetem.",
                      isMistake: true,
                      mistakeFeedback:
                        "Odruch obronny natychmiast odcina Cię od darmowej wiedzy. Pamiętaj: krytyka ekranu ≠ krytyka Ciebie.",
                    },
                  ],
                },
                {
                  id: "f2",
                  messages: [
                    { senderId: "nina", text: "Baner z 5 statystykami i dwa konkurujące przyciski CTA. Spróbuj zostawić jedną akcję na start." },
                  ],
                  choices: [
                    {
                      id: "fc2-good",
                      label: "Super — uproszczę to dziś wieczorem do jednej akcji i podeślę wersję v2 do testu na 3 osobach.",
                      nextNodeId: "end",
                      setFlags: ["iteracja"],
                    },
                    {
                      id: "fc2-bad",
                      label: "Masz rację, cały mój projekt jest bez sensu — chyba zacznę od zera inny pomysł.",
                      isMistake: true,
                      mistakeFeedback:
                        "Poprawka układu to nie powód do wyrzucenia całego projektu. Growth Mindset iteruje, zamiast się poddawać.",
                    },
                  ],
                },
                {
                  id: "end",
                  isEnding: true,
                  endingTitle: "Feedback zamieniony w przewagę!",
                  endingSummary:
                    "Nie wziąłeś uwagi osobiście, dopytałeś o konkret i od razu zaplanowałeś prostą iterację.",
                  endingBadge: "Mistrz iteracji",
                  messages: [
                    { senderId: "nina", text: "Genialne podejście! Z takim refleksem na feedback szybko dogonisz najlepsze zespoły." },
                  ],
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Audytor Planów Rozwoju",
            description: "Sprawdź 4 plany nauki według 3 reguł prawdziwego Growth Mindset.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.DOCUMENT_AUDITOR,
              intro: "Oceniasz krótkie plany uczniów na najbliższy miesiąc. Zatwierdź tylko te, które prowadzą do realnego postępu.",
              estimatedMinutes: 3,
              rules: [
                { id: "gm-r1", code: "G1", text: "Konkretna strategia lub nawyk (nie puste „postaram się bardziej”)." },
                { id: "gm-r2", code: "G2", text: "Zawiera aktywne sprawdzanie / feedback zamiast biernego czytania." },
                { id: "gm-r3", code: "G3", text: "Skupia się na wyzwaniu osiągalnym krok po kroku (nie „będę idealny od jutra”)." },
              ],
              cases: [
                {
                  id: "gm-c1",
                  title: "Plan: Prezentacje po angielsku",
                  fields: [
                    { label: "Strategia", value: "3× w tygodniu nagrywam 90 sek. wypowiedzi na telefon" },
                    { label: "Feedback", value: "Odsłuchuję i zapisuję 1 rzecz do poprawy + raz w tyg. wysyłam koledze" },
                    { label: "Cel", value: "Po 4 tyg. wygłosić 3-min prezentację bez czytania" },
                  ],
                  isValid: true,
                  explanation: "Spełnia wszystkie 3 zasady: konkretna metoda, regularny feedback i realny krok.",
                },
                {
                  id: "gm-c2",
                  title: "Plan: Poprawa z fizyki",
                  fields: [
                    { label: "Strategia", value: "Będę bardziej zmotywowany i przestanę się lenić" },
                    { label: "Feedback", value: "Przeczytam podręcznik jeszcze 2 razy" },
                    { label: "Cel", value: "Szóstka na koniec semestru" },
                  ],
                  isValid: false,
                  violatedRuleId: "gm-r1",
                  explanation: "Łamie G1 — „będę bardziej zmotywowany” to życzenie, nie konkretna strategia nauki.",
                },
                {
                  id: "gm-c3",
                  title: "Plan: Nauka do matury z historii",
                  fields: [
                    { label: "Strategia", value: "Codziennie 30 min pracy z fiszkami z dat i pojęć" },
                    { label: "Feedback", value: "Tylko oglądanie filmików w tle bez żadnych pytań i testów" },
                    { label: "Cel", value: "Opanować 1 epokę tygodniowo" },
                  ],
                  isValid: false,
                  violatedRuleId: "gm-r2",
                  explanation: "Łamie G2 — bierne oglądanie daje iluzję wiedzy bez aktywnego testowania.",
                },
                {
                  id: "gm-c4",
                  title: "Plan: Nauka gitary",
                  fields: [
                    { label: "Strategia", value: "Od jutra ćwiczę po 4 godziny dziennie bez dnia przerwy" },
                    { label: "Feedback", value: "Nagrywam postępy raz w tygodniu" },
                    { label: "Cel", value: "Zostać wirtuozem w 2 miesiące" },
                  ],
                  isValid: false,
                  violatedRuleId: "gm-r3",
                  explanation: "Łamie G3 — nierealny skok niemal gwarantuje zniechęcenie i porzucenie nawyku po 4 dniach.",
                },
              ],
            },
          },
        ],
      },
      {
        title: "Rozdział 3: Sprawdź swoje nastawienie",
        isFreemium: false,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Zawsze, Czasem czy Nigdy? Talent i wysiłek",
            description: "Sprawdź granice popularnych cytatów o sukcesie.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.ALWAYS_SOMETIMES_NEVER,
              intro: "Czy te hasła to prawda zawsze, czasem, czy nigdy?",
              estimatedMinutes: 3,
              statements: [
                {
                  id: "gm-asn-1",
                  text: "Każdy może poprawić dowolną umiejętność powyżej swojego obecnego poziomu.",
                  correctBucket: "always",
                  explanation: "Dzięki neuroplastyczności każdy punkt startu da się podnieść przez celową praktykę.",
                },
                {
                  id: "gm-asn-2",
                  text: "Jeśli ktoś pracuje ciężej od innych, automatycznie osiągnie najlepszy wynik.",
                  correctBucket: "sometimes",
                  explanation: "Liczy się nie tylko czas, ale też jakość metody i regularny feedback.",
                  conditionPrompt: "Kiedy ciężka praca daje wyraźną przewagę?",
                  conditionOptions: [
                    "Gdy łączysz wysiłek ze skuteczną strategią, regeneracją i korektą błędów",
                    "Gdy powtarzasz bezmyślnie tę samą nieskuteczną czynność",
                  ],
                  correctConditionIndex: 0,
                },
                {
                  id: "gm-asn-3",
                  text: "Chwalenie dziecka wyłącznie zdaniem „jesteś genialny!” wzmacnia jego odporność na porażki.",
                  correctBucket: "never",
                  explanation: "Badania Dweck pokazały, że chwalenie „wrodzonego geniuszu” zniechęca do trudnych zadań z lęku przed utratą etykiety.",
                },
                {
                  id: "gm-asn-4",
                  text: "Każdy błąd przybliża Cię do lepszego wyniku.",
                  correctBucket: "sometimes",
                  explanation: "Sam błąd nie uczy — uczy dopiero zatrzymanie się i analiza, skąd się wziął.",
                  conditionPrompt: "Kiedy błąd staje się realną lekcją?",
                  conditionOptions: [
                    "Gdy sprawdzasz przyczynę błędu i testujesz poprawioną wersję",
                    "Gdy udajesz, że błędu nie było, i idziesz dalej",
                  ],
                  correctConditionIndex: 0,
                },
                {
                  id: "gm-asn-5",
                  text: "Przyznanie „nie wiem tego jeszcze” jest oznaką dojrzałości, nie słabości.",
                  correctBucket: "always",
                  explanation: "Osoby, które udają, że wiedzą wszystko, najwolniej się uczą.",
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Macierz 4×4: Dwa tryby myślenia",
            description: "Pogrupuj 16 sygnałów w 4 obszary Growth vs Fixed Mindset.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.CONNECTIONS_MATRIX,
              intro: "Dopasuj 4 grupy po 4 hasła. Masz maksymalnie 4 pomyłki.",
              estimatedMinutes: 3,
              maxMistakes: 4,
              groups: [
                {
                  id: "gm-g1",
                  title: "Etykiety Fixed Mindset",
                  difficulty: 1,
                  explanation: "Zdania, które zamykają rozwój w sztywnym pudełku.",
                  items: ["„Nie mam talentu”", "„Taki już jestem”", "„Albo umiem, albo nie”", "„Po co próbować?”"],
                },
                {
                  id: "gm-g2",
                  title: "Narzędzia Growth Mindset",
                  difficulty: 2,
                  explanation: "Praktyki, które realnie rozwijają nowe kompetencje.",
                  items: ["„Jeszcze nie”", "Praktyka celowa", "Analiza błędu", "Testowanie strategii"],
                },
                {
                  id: "gm-g3",
                  title: "Zdrowa reakcja na feedback",
                  difficulty: 3,
                  explanation: "Zachowania, które wyciągają wartość nawet z trudnej uwagi.",
                  items: ["Dopytanie o przykład", "Wysłuchanie do końca", "Oddzielenie ego", "Szybka wersja v2"],
                },
                {
                  id: "gm-g4",
                  title: "Pułapki „False Growth”",
                  difficulty: 4,
                  explanation: "Pozorne nastawienie na rozwój bez realnej zmiany metody.",
                  items: ["Ślepy wysiłek", "Sama motywacja", "Chwalenie talentu", "Unikanie diagnozy"],
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.QUIZ,
            title: "Sprawdzian: Growth Mindset",
            description: "Krótki test końcowy — próg zaliczenia 75%.",
            thresholdScore: 75,
            attemptsLimit: null,
            quizCooldownInHours: null,
            questions: [
              {
                type: "single_choice",
                title: "Dlaczego w Growth Mindset chwali się strategię i proces zamiast etykiety „jesteś genialny”?",
                language: "pl",
                options: [
                  { optionText: "Proces da się powtarzać i poprawiać, a etykieta buduje lęk przed trudnym zadaniem", isCorrect: true, language: "pl" },
                  { optionText: "Bo nie wolno nikomu sprawiać przyjemności", isCorrect: false, language: "pl" },
                  { optionText: "Ponieważ talent nie ma żadnego wpływu na start", isCorrect: false, language: "pl" },
                ],
              },
              {
                type: "single_choice",
                title: "Czym jest neuroplastyczność?",
                language: "pl",
                options: [
                  { optionText: "Zdolnością mózgu do budowania i wzmacniania połączeń pod wpływem ćwiczeń", isCorrect: true, language: "pl" },
                  { optionText: "Stałą liczbą umiejętności przypisaną przy urodzeniu", isCorrect: false, language: "pl" },
                  { optionText: "Rodzajem zmęczenia po zbyt długim śnie", isCorrect: false, language: "pl" },
                ],
              },
              {
                type: "single_choice",
                title: "Jaka reakcja na konkretną krytykę projektu jest najbardziej rozwojowa?",
                language: "pl",
                options: [
                  { optionText: "Dopytać o przykład, wyciągnąć 1 poprawkę i przygotować kolejną wersję", isCorrect: true, language: "pl" },
                  { optionText: "Obrazić się i porzucić cały projekt", isCorrect: false, language: "pl" },
                  { optionText: "Zawsze bronić pierwszej wersji za wszelką cenę", isCorrect: false, language: "pl" },
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // KURS 6: Deep Focus i Pokonywanie Prokrastynacji
  // =========================================================================
  {
    title: "Deep Focus i Pokonywanie Prokrastynacji",
    description:
      "<p>Prokrastynacja to nie lenistwo — to <strong>regulacja emocji</strong>. Odkładasz naukę albo projekt, bo start wydaje się niejasny lub stresujący, a telefon daje natychmiastową ulgę dopaminową w 1 sekundę.</p><p>W tym kursie rozbroisz pętlę rozproszeń, zastosujesz <strong>zasadę 2 minut</strong>, zrobisz audyt realnego planu dnia i nauczysz się mówić „nie” FOMO, żeby kończyć ważne rzeczy bez zarywania nocy.</p>",
    status: "published",
    priceInCents: 0,
    currency: "pln",
    category: "Rozwój osobisty i mindset",
    language: "pl",
    hasCertificate: true,
    thumbnailS3Key: "/course-covers/deep-focus-prokrastynacja.jpg",
    thumbnailPositionY: 50,
    chapters: [
      {
        title: "Rozdział 1: Pętla dopaminowa i zasada 2 minut",
        isFreemium: true,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Dlaczego mózg ucieka w telefon — i jak wygrać pierwsze 120 sekund",
            description: "Krótka talia o resztkach uwagi (attention residue), tarciu i łatwym starcie.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.STORY_DECK,
              subtitle: "Prosta nauka skupienia, którą zastosujesz przy biurku dziś wieczorem",
              estimatedMinutes: 3,
              cards: [
                {
                  id: "df-1",
                  badge: "Karta 1/6",
                  emoji: "📱",
                  accentColor: "#6366F1",
                  title: "Prokrastynacja to nie lenistwo",
                  body: "Kiedy odkładasz wypracowanie, mózg nie unika samej pracy — unika napięcia, nudy albo strachu, że „nie wyjdzie idealnie”. Scrollowanie to po prostu najszybszy środek przeciwbólowy.",
                  takeaway: "Naprawiasz start, nie „silną wolę”.",
                },
                {
                  id: "df-2",
                  badge: "Karta 2/6",
                  emoji: "🧩",
                  accentColor: "#EC4899",
                  title: "Koszt przełączania: „resztki uwagi”",
                  body: "Kiedy w trakcie nauki „tylko na 5 sekund” zerkniesz na powiadomienie, część Twojej uwagi zostaje przy tej wiadomości nawet przez kilkanaście minut. Multitasking to iluzja — po prostu tracisz ostrość.",
                },
                {
                  id: "df-3",
                  badge: "Karta 3/6",
                  emoji: "⏱️",
                  accentColor: "#10B981",
                  title: "Zasada 2 minut (najłatwiejszy start)",
                  body: "Nie umawiaj się ze sobą na „3 godziny nauki”. Umów się na 2 minuty: otwórz plik i napisz 1 brzydkie zdanie lub rozwiąż 1 proste zadanie. Po starcie opór gwałtownie spada.",
                  microCheck: {
                    question: "Który cel jest najłatwiejszy do rozpoczęcia, gdy bardzo Ci się nie chce?",
                    options: [
                      "„Dziś ogarnę cały dział z biologii na 100%”",
                      "„Przez 2 minuty otworzę notatki i wypiszę 3 główne pojęcia”",
                      "„Poczekam do wieczora, aż przyjdzie wena”",
                    ],
                    correctIndex: 1,
                    explanation:
                      "Konkretny mikro-krok omija alarm w mózgu i uruchamia rozpęd do dalszej pracy.",
                  },
                },
                {
                  id: "df-4",
                  badge: "Karta 4/6",
                  emoji: "🚪",
                  accentColor: "#F59E0B",
                  title: "Projektuj tarcie, nie licz na samodyscyplinę",
                  body: "Wygrana walka z telefonem to ta, której nie musisz toczyć. Jeśli smartfon leży w innym pokoju, a plik projektu jest otwarty na ekranie — skupienie staje się domyślną opcją.",
                },
                {
                  id: "df-5",
                  badge: "Karta 5/6",
                  emoji: "🫧",
                  accentColor: "#0EA5E9",
                  title: "Rytuał wejścia i bloki 45/10",
                  body: "Zamknij zbędne karty, wlej wodę, włącz minutnik na 25–45 min. Potem zrób prawdziwą przerwę bez ekranu (rozciągnięcie, okno, krótki ruch) — mózg właśnie wtedy zapisuje nową wiedzę.",
                },
                {
                  id: "df-6",
                  badge: "Karta 6/6",
                  emoji: "🏁",
                  accentColor: "#10B981",
                  title: "Niedoskonały szkic bije pustą kartkę",
                  body: "Najlepszy sposób na perfekcjonizm to pozwolić sobie na „wersję 0.1”. Poprawianie tekstu jest 5× łatwiejsze niż pisanie go w głowie od zera.",
                  microCheck: {
                    question: "Co najlepiej zrobić na 10-minutowej przerwie między blokami głębokiej pracy?",
                    options: [
                      "Odejść od biurka, napić się wody i dać oczom odpocząć bez social mediów",
                      "Przewinąć 25 krótkich rolek, żeby „się zresetować”",
                      "Odpisywać równocześnie na 4 czaty grupowe",
                    ],
                    correctIndex: 0,
                    explanation:
                      "Social media nie dają odpoczynku uwadze — dokładają kolejną lawinę bodźców przed następnym blokiem.",
                  },
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Feed Fact-Check: Mity o multitaskingu i maratonach nauki",
            description: "Sprawdź 2 popularne rady produktywnościowe z internetu.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.FACT_CHECK,
              mode: "social_feed",
              intro: "W internecie pełno „złotych metod” nauki. Wychwyć fragmenty, które sabotują skupienie.",
              estimatedMinutes: 3,
              items: [
                {
                  id: "df-fc-1",
                  headerTitle: "@study_hacks_pro",
                  headerMeta: "Post • 32 tys. zapisów",
                  promptOrContext: "„Jak uczyć się 3× szybciej z Netflixem w tle!”",
                  segments: [
                    {
                      id: "dff1-1",
                      text: "Wyciszenie powiadomień i nauka w krótkich blokach pomagają utrzymać koncentrację.",
                      isSuspicious: false,
                    },
                    {
                      id: "dff1-2",
                      text: "Młody mózg świetnie przyswaja trudny materiał, oglądając jednocześnie serial i odpisując na wiadomości — po prostu ćwiczysz multitasking.",
                      isSuspicious: true,
                      issueLabel: "Mit multitaskingu",
                      correction: "Mózg nie przetwarza dwóch zadań wymagających języka jednocześnie — szybko się przełącza i traci jakość zapamiętywania.",
                      explanation: "Serial z dialogami konkuruje o dokładnie te same zasoby pamięci roboczej co czytanie notatek.",
                    },
                  ],
                  sources: [
                    {
                      title: "Badania nad uwagą i przełączaniem zadań",
                      snippet: "Stałe przełączanie kontekstu potrafi obniżyć efektywność nauki i zwiększyć liczbę prostych błędów.",
                    },
                  ],
                  fallacyQuestion: {
                    question: "Dlaczego serial z dialogami przeszkadza w nauce czytania lub pisania?",
                    options: [
                      "Konkuruje o te same zasoby uwagi językowej w pamięci roboczej",
                      "Bo ma za dużo kolorów",
                      "Ponieważ nie da się włączyć napisów",
                    ],
                    correctIndex: 0,
                    explanation: "Dwa źródła słów naraz powodują ciągłe gubienie wątku i płytkie zapamiętywanie.",
                  },
                },
                {
                  id: "df-fc-2",
                  headerTitle: "@grind_before_exam",
                  headerMeta: "Wpis • 9 tys. polubień",
                  promptOrContext: "„Sekret 100% na maturze: 8 godzin bez wstawania z krzesła!”",
                  segments: [
                    {
                      id: "dff2-1",
                      text: "Planowanie powtórek z wyprzedzeniem obniża stres w ostatnim tygodniu.",
                      isSuspicious: false,
                    },
                    {
                      id: "dff2-2",
                      text: "Przerwy są tylko dla słabych — jak siedzisz 8 godzin ciągiem, zapamiętasz dwa razy więcej niż w 4 krótkich blokach.",
                      isSuspicious: true,
                      issueLabel: "Przeciążenie uwagi",
                      correction: "Bez przerw i snu koncentracja spada po 45–60 minutach; krótsze sesje rozłożone w czasie (spaced repetition) wygrywają z maratonem.",
                      explanation: "Większość nauki z końca 8-godzinnego maratonu nie przechodzi do pamięci trwałej.",
                    },
                  ],
                  sources: [
                    {
                      title: "Efekt rozłożonego uczenia (spacing effect)",
                      snippet: "Kilka skupionych sesji w różne dni daje znacznie wyższą trwałość wiedzy niż jedna długa sesja.",
                    },
                  ],
                },
              ],
            },
          },
        ],
      },
      {
        title: "Rozdział 2: Audyt planu i obrona przed FOMO",
        isFreemium: false,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Audytor Planu Nauki",
            description: "Zastosuj 3 reguły Deep Focus i odrzuć plany skazane na porażkę.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.DOCUMENT_AUDITOR,
              intro: "Sprawdź 4 popołudniowe plany — zatwierdź tylko te, które naprawdę da się utrzymać bez prokrastynacji.",
              estimatedMinutes: 3,
              rules: [
                { id: "df-r1", code: "F1", text: "Konkretne zadanie i pierwszy krok (nie ogólne „ucz się”)." },
                { id: "df-r2", code: "F2", text: "Środowisko bez powiadomień / telefon poza zasięgiem ręki." },
                { id: "df-r3", code: "F3", text: "Realna długość bloku (25–50 min) + przerwa bez ekranu." },
              ],
              cases: [
                {
                  id: "df-c1",
                  title: "Plan: Wtorek 17:00 (WOS)",
                  fields: [
                    { label: "Zadanie", value: "Wypisać 10 pojęć z rozdziału 3 i rozwiązać 1 mini-quiz" },
                    { label: "Telefon", value: "Tryb samolotowy, odłożony na półkę w korytarzu" },
                    { label: "Rytm", value: "35 min pracy + 10 min rozciągania i wody" },
                  ],
                  isValid: true,
                  explanation: "Konkret, zero tarcia na start, usunięty rozpraszacz i zdrowa przerwa.",
                },
                {
                  id: "df-c2",
                  title: "Plan: Środa 16:30 (Wszystko)",
                  fields: [
                    { label: "Zadanie", value: "„Pouczyć się czegoś do szkoły i może zrobić prezentację”" },
                    { label: "Telefon", value: "Wyciszony w szufladzie" },
                    { label: "Rytm", value: "40 min pracy + 10 min spaceru z psem" },
                  ],
                  isValid: false,
                  violatedRuleId: "df-r1",
                  explanation: "Łamie F1 — zbyt ogólny cel sprawia, że mózg nie wie, od czego zacząć, i włącza prokrastynację.",
                },
                {
                  id: "df-c3",
                  title: "Plan: Czwartek 18:00 (Matematyka)",
                  fields: [
                    { label: "Zadanie", value: "Rozwiązać zadania 1–5 z arkusza próbnego" },
                    { label: "Telefon", value: "Leży obok zeszytu z włączonym powiadomieniem ze Snapchata" },
                    { label: "Rytm", value: "45 min pracy + 10 min przerwy" },
                  ],
                  isValid: false,
                  violatedRuleId: "df-r2",
                  explanation: "Łamie F2 — nawet sam widok telefonu obok zeszytu zjada zasoby uwagi.",
                },
                {
                  id: "df-c4",
                  title: "Plan: Sobota 10:00 (Projekt)",
                  fields: [
                    { label: "Zadanie", value: "Napisać szkic 5 slajdów na finał konkursu" },
                    { label: "Telefon", value: "Zostawiony w innym pokoju" },
                    { label: "Rytm", value: "4 godziny bez wstawania, przerwa na TikToka w trakcie" },
                  ],
                  isValid: false,
                  violatedRuleId: "df-r3",
                  explanation: "Łamie F3 — zbyt długi blok bez prawdziwej przerwy kończy się zmęczeniem i ucieczką w rolki.",
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Czat: #klasa-discord podczas bloku skupienia",
            description: "Obrona przed FOMO i szybki powrót do zadania bez bycia niemiłym.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.CHAT_SCENARIO,
              channelName: "#klasa-discord",
              intro: "Zostało Ci ostatnie 30 minut pracy nad projektem, żeby mieć cały wieczór wolny. Nagle dzwoni ping z Discorda.",
              estimatedMinutes: 3,
              characters: [
                { id: "bartek", name: "Bartek", role: "Kumpel z klasy", avatarEmoji: "🎮" },
                { id: "zuzia", name: "Zuzia", role: "Ekipa", avatarEmoji: "⚡" },
              ],
              startNodeId: "d1",
              nodes: [
                {
                  id: "d1",
                  messages: [
                    { senderId: "bartek", text: "Brakuje nam 1 osoby na szybkiego rankeda!! Wbijaj na 15 min!" },
                    { senderId: "zuzia", text: "Dawaj, i tak nie nauczysz się dzisiaj wszystkiego 😉" },
                  ],
                  choices: [
                    {
                      id: "dc1-good",
                      label: "Kończę ostatni blok i wbijam za 35 min! Zostawcie mi miejsce na drugą rundę.",
                      nextNodeId: "d2",
                      setFlags: ["focus"],
                    },
                    {
                      id: "dc1-bad",
                      label: "No dobra, tylko jedna szybka gierka i potem na pewno wracam!",
                      isMistake: true,
                      mistakeFeedback:
                        "„Tylko jedna rundka” niemal zawsze zamienia się w 1,5 godziny, a projekt wraca jako stres o 22:00.",
                    },
                  ],
                },
                {
                  id: "d2",
                  messages: [
                    { senderId: "bartek", text: "Spoko, ogarniesz to szybciej i bez przypału. Daj znać jak skończysz!" },
                    { senderId: "zuzia", text: "A jeszcze jedno: wiesz może o której jutro jest sprawdzian?" },
                  ],
                  choices: [
                    {
                      id: "dc2-good",
                      label: "O 9:50! Wyciszam kanał na 30 min i wracam po oddaniu pliku — do zaraz 🙌",
                      nextNodeId: "end",
                      setFlags: ["domkniecie"],
                    },
                    {
                      id: "dc2-bad",
                      label: "Zostaję na czacie jeszcze 10 minut, żeby wszystko przedyskutować, i ciągle odpisuję w trakcie pisania.",
                      isMistake: true,
                      mistakeFeedback:
                        "Krótkie pingi co 2 minuty rozbijają Deep Focus — zamknij wątek szybko i wróć w 100% do pracy.",
                    },
                  ],
                },
                {
                  id: "end",
                  isEnding: true,
                  endingTitle: "Projekt oddany + wolny wieczór!",
                  endingSummary:
                    "Nie straciłeś kontaktu z ekipą, nie uległeś FOMO i dowiozłeś ostatni blok w 30 minut bez poczucia winy.",
                  endingBadge: "Tarcza przed FOMO",
                  messages: [
                    { senderId: "bartek", text: "Szanuję dyscyplinę — czekamy za pół godzinki!" },
                  ],
                },
              ],
            },
          },
        ],
      },
      {
        title: "Rozdział 3: System Deep Focus na co dzień",
        isFreemium: false,
        lessons: [
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Swipe: Weekend przed oddaniem dużego projektu",
            description: "5 decyzji między Skupieniem, Energią, Postępem a Czasem wolnym.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.DILEMMA_SWIPE,
              intro: "Masz sobotę i niedzielę na domknięcie projektu. Zdecyduj mądrze, żeby nie przepalić weekendu.",
              estimatedMinutes: 3,
              summaryTitle: "Twój wynik po weekendzie Deep Focus",
              meters: [
                { id: "focus", label: "Skupienie", emoji: "🎯", initialValue: 50 },
                { id: "energy", label: "Energia", emoji: "⚡", initialValue: 50 },
                { id: "progress", label: "Postęp", emoji: "🚀", initialValue: 50 },
                { id: "leisure", label: "Czas wolny", emoji: "🎮", initialValue: 50 },
              ],
              cards: [
                {
                  id: "df-sw-1",
                  speaker: "Poranek w sobotę",
                  role: "9:30",
                  emoji: "☀️",
                  situation: "Pierwsza decyzja dnia: otwierasz Instagrama w łóżku albo od razu robisz 1 blok 40 min po śniadaniu.",
                  leftChoice: {
                    label: "Najpierw 45 min scrollowania",
                    effects: { focus: -20, energy: -10, progress: -10, leisure: 5 },
                    consequence: "Zanim wstałeś z łóżka, mózg już dostał za darmo dopaminę i nie chce się zabrać do pisania.",
                  },
                  rightChoice: {
                    label: "Śniadanie + pierwszy blok",
                    effects: { focus: 20, energy: 10, progress: 20, leisure: 10 },
                    consequence: "O 11:00 miałeś gotowy szkic i zero wyrzutów sumienia na resztę dnia.",
                  },
                },
                {
                  id: "df-sw-2",
                  speaker: "Twoje biurko",
                  role: "Start pracy",
                  emoji: "🖥️",
                  situation: "W przeglądarce masz otwarte 27 kart: YouTube, Discord, memy i gdzieś tam dokument projektu.",
                  leftChoice: {
                    label: "Zostawiam wszystkie karty",
                    effects: { focus: -20, energy: -5, progress: -10, leisure: 0 },
                    consequence: "Co 4 minuty uciekałeś wzrokiem do innej zakładki.",
                  },
                  rightChoice: {
                    label: "Zamykam wszystko poza 1 kartą",
                    effects: { focus: 20, energy: 5, progress: 15, leisure: 5 },
                    consequence: "Czysty ekran od razu ułatwił wejście w rytm.",
                  },
                },
                {
                  id: "df-sw-3",
                  speaker: "Trudny fragment",
                  role: "Godzina 12:15",
                  emoji: "🧱",
                  situation: "Zablokowałeś się na wstępie prezentacji i od 10 minut wpatrujesz się w migający kursor.",
                  leftChoice: {
                    label: "Czekam na idealne zdanie",
                    effects: { focus: -15, energy: -10, progress: -15, leisure: -5 },
                    consequence: "Pusta strona po pół godzinie tylko zwiększa frustrację.",
                  },
                  rightChoice: {
                    label: "Piszę brzydką wersję 0.1",
                    effects: { focus: 15, energy: 5, progress: 20, leisure: 5 },
                    consequence: "Po 5 minutach miałeś 4 zdania i wreszcie ruszyłeś do przodu.",
                  },
                },
                {
                  id: "df-sw-4",
                  speaker: "Znajomi",
                  role: "Niedziela po południu",
                  emoji: "🍕",
                  situation: "Ekipa wychodzi na pizzę o 17:00. Jeśli teraz domkniesz 1 blok 45 min, zdążysz bez stresu.",
                  leftChoice: {
                    label: "Odkładam na 22:00 po powrocie",
                    effects: { focus: -10, energy: -15, progress: -15, leisure: -10 },
                    consequence: "Na pizzy i tak myślałeś o niedokończonym pliku, a o 22:00 nie miałeś już siły.",
                  },
                  rightChoice: {
                    label: "Domykam teraz i idę wolny",
                    effects: { focus: 15, energy: 10, progress: 20, leisure: 20 },
                    consequence: "Pełny relaks ze znajomymi bez głosu w głowie „jeszcze musisz to zrobić”.",
                  },
                },
                {
                  id: "df-sw-5",
                  speaker: "Wieczór",
                  role: "Plan na poniedziałek",
                  emoji: "📝",
                  situation: "Przed zamknięciem laptopa możesz zapisać 1 konkretną rzecz, od której zaczniesz jutro.",
                  leftChoice: {
                    label: "Zamykam, jutro wymyślę",
                    effects: { focus: -10, energy: 0, progress: -5, leisure: 0 },
                    consequence: "W poniedziałek znowu spędzisz 15 minut na zastanawianiu się, co teraz robić.",
                  },
                  rightChoice: {
                    label: "Zapisuję pierwszy krok na jutro",
                    effects: { focus: 15, energy: 5, progress: 15, leisure: 5 },
                    consequence: "Rano siadasz i ruszasz w mniej niż 30 sekund.",
                  },
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.MICRO_ACTIVITY,
            title: "Znajdź i napraw błąd: Sabotaż sesji Deep Focus",
            description: "Wyłap drobny detal, który niszczy skupienie, i usuń go.",
            microActivityConfig: {
              activityType: MICRO_ACTIVITY_TYPES.ERROR_HUNTER,
              intro: "Przeczytaj opis przygotowania do nauki i kliknij element, który najbardziej psuje koncentrację.",
              estimatedMinutes: 3,
              challenges: [
                {
                  id: "df-eh-1",
                  title: "Przygotowanie do pisania eseju",
                  context: "Uczeń chce popracować w skupieniu przez 40 minut:",
                  lines: [
                    { id: "de1", text: "„Nalałem sobie szklankę wody i zamknąłem drzwi.”", isError: false },
                    { id: "de2", text: "„Telefon leży odwrócony ekranem do dołu obok klawiatury, bo może ktoś napisze coś ważnego.”", isError: true },
                    { id: "de3", text: "„Nastawiłem minutnik na 40 minut i zostawiłem otwarty tylko edytor tekstu.”", isError: false },
                  ],
                  hintAfterFirstMiss: "Zastanów się, który obiekt wciąż kradnie część uwagi nawet bez dźwięku.",
                  fixQuestion: "Jak najlepiej naprawić ten detal?",
                  fixOptions: [
                    {
                      id: "def1",
                      label: "Włącz tryb Nie Przeszkadzać (z ewentualnym wyjątkiem dla rodziców) i wynieś telefon do innego pokoju lub plecaka.",
                      isCorrect: true,
                      explanation: "Zniknięcie telefonu z pola widzenia uwalnia pamięć roboczą od ciągłej samokontroli.",
                    },
                    {
                      id: "def2",
                      label: "Połóż go ekranem do góry, żeby nie musieć go ciągle obracać.",
                      isCorrect: false,
                      explanation: "Każde rozświetlenie ekranu jeszcze częściej przerywa tok myślenia.",
                    },
                  ],
                },
                {
                  id: "df-eh-2",
                  title: "Lista zadań na popołudnie",
                  context: "Sprawdź pierwszą pozycję na liście „To Do”:",
                  lines: [
                    { id: "de21", text: "„O 16:00 otworzyć arkusz i policzyć zadania 1–4.”", isError: false },
                    { id: "de22", text: "„Zrobić cały projekt z geografii na tip-top.”", isError: true },
                    { id: "de23", text: "„Po 40 minutach wyjść na 10 min bez telefonu.”", isError: false },
                  ],
                  hintAfterFirstMiss: "Który punkt brzmi tak szeroko i niejasno, że aż chce się go odłożyć?",
                  fixQuestion: "Jak przepisać to zadanie, żeby mózg ruszył w 2 minuty?",
                  fixOptions: [
                    {
                      id: "def21",
                      label: "„Otworzyć dokument projektu i wypisać 3 nagłówki sekcji.”",
                      isCorrect: true,
                      explanation: "Mały, mierzalny pierwszy krok znosi opór przed startem.",
                    },
                    {
                      id: "def22",
                      label: "„Dopisać trzy wykrzykniki i hasło MUSZĘ TO DZIŚ SKOŃCZYĆ!”",
                      isCorrect: false,
                      explanation: "Dodatkowa presja zwiększa stres i jeszcze częściej wywołuje unikanie.",
                    },
                  ],
                },
              ],
            },
          },
          {
            type: LESSON_TYPES.QUIZ,
            title: "Sprawdzian: Deep Focus",
            description: "Krótki test zamykający — próg zaliczenia 75%.",
            thresholdScore: 75,
            attemptsLimit: null,
            quizCooldownInHours: null,
            questions: [
              {
                type: "single_choice",
                title: "Dlaczego w psychologii mówi się, że prokrastynacja to przede wszystkim regulacja emocji?",
                language: "pl",
                options: [
                  { optionText: "Bo mózg ucieka przed napięciem, nudą lub niepewnością startu w szybką ulgę", isCorrect: true, language: "pl" },
                  { optionText: "Bo ludzie, którzy odkładają zadania, nie mają zegarka", isCorrect: false, language: "pl" },
                  { optionText: "Ponieważ nauka zawsze musi trwać 6 godzin", isCorrect: false, language: "pl" },
                ],
              },
              {
                type: "single_choice",
                title: "Na czym polega zjawisko ‚resztek uwagi’ (attention residue)?",
                language: "pl",
                options: [
                  { optionText: "Po szybkim zerkaniu na powiadomienie część uwagi jeszcze długo zostaje przy poprzednim bodźcu", isCorrect: true, language: "pl" },
                  { optionText: "Na tym, że łatwiej skupić się przy 3 włączonych ekranach", isCorrect: false, language: "pl" },
                  { optionText: "Na zmęczeniu dłoni od pisania długopisem", isCorrect: false, language: "pl" },
                ],
              },
              {
                type: "single_choice",
                title: "Co jest sednem zasady 2 minut?",
                language: "pl",
                options: [
                  { optionText: "Rozpoczęcie od tak małego kroku, że opór znika, a potem łatwiej kontynuować", isCorrect: true, language: "pl" },
                  { optionText: "Kończenie całego projektu semestralnego w 120 sekund", isCorrect: false, language: "pl" },
                  { optionText: "Robienie 2-minutowych przerw co każde 30 sekund", isCorrect: false, language: "pl" },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
