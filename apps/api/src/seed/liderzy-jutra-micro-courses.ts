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
];
