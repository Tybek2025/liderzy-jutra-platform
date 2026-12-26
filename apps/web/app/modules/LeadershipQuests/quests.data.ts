export type QuestCategory =
  | "Zespół"
  | "Wystąpienia"
  | "AI & Fact-check"
  | "Przedsiębiorczość"
  | "Dobrostan";

export interface ScenarioChoice {
  id: string;
  label: string;
  score: 1 | 2 | 3;
  verdict: "Mistrzowski ruch" | "Dobry kierunek" | "Pułapka lidera";
  feedback: string;
}

export interface ScenarioStep {
  id: string;
  situation: string;
  question: string;
  choices: [ScenarioChoice, ScenarioChoice, ScenarioChoice];
}

export interface LeadershipScenario {
  id: string;
  title: string;
  category: QuestCategory;
  oecdTag: string;
  duration: string;
  xp: number;
  difficulty: "Łatwa" | "Średnia" | "Trudna";
  teaser: string;
  takeaway: string;
  steps: [ScenarioStep, ScenarioStep, ScenarioStep];
}

export interface QuestsState {
  completedIds: string[];
  bestScores: Record<string, number>;
  totalXp: number;
  streakDays: number;
  lastPlayedDate: string | null;
  freezeWeekKey: string | null;
  freezeUsedThisWeek: boolean;
  freezeActiveForDate: string | null;
}

export const QUESTS_STORAGE_KEY = "lj_quests_v1";

export const QUEST_CATEGORIES: readonly QuestCategory[] = [
  "Zespół",
  "Wystąpienia",
  "AI & Fact-check",
  "Przedsiębiorczość",
  "Dobrostan",
];

export const LEADERSHIP_SCENARIOS: readonly LeadershipScenario[] = [
  {
    id: "konflikt-w-zespole",
    title: "Konflikt w zespole przed deadlinem",
    category: "Zespół",
    oecdTag: "OECD · Współpraca",
    duration: "3 min",
    xp: 90,
    difficulty: "Średnia",
    teaser:
      "Dwie osoby w Twoim projekcie kłócą się na grupie na Discordzie 48 godzin przed prezentacją w szkole.",
    takeaway:
      "Dobry lider oddziela emocje od problemu, rozmawia najpierw krótko w małym gronie i wraca do wspólnego celu.",
    steps: [
      {
        id: "k-1",
        situation:
          "Na kanale #ogólny padają ostre słowa: Maja zarzuca Kubie, że nie zrobił grafik, a Kuba odpowiada, że nikt nie wysłał mu tekstów. Reszta zespołu milczy.",
        question: "Jaki jest Twój pierwszy ruch?",
        choices: [
          {
            id: "k-1a",
            label: "Przenosisz rozmowę na 10-minutowy call we trójkę i piszesz na grupie, że wrócicie z planem.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Zdejmujesz presję publicznej kłótni i chronisz bezpieczeństwo psychologiczne reszty zespołu.",
          },
          {
            id: "k-1b",
            label: "Na grupie wskazujesz, kto miał rację, żeby szybko uciąć dyskusję.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Publiczne ocenianie zamyka jedną ze stron i utrwala podział w grupie tuż przed finałem.",
          },
          {
            id: "k-1c",
            label: "Czekasz kilka godzin, aż emocje same opadną.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Pauza pomaga nie eskalować, ale 48 godzin przed deadlinem zespół potrzebuje jasnego sygnału od lidera.",
          },
        ],
      },
      {
        id: "k-2",
        situation:
          "Na krótkim callu okazuje się, że teksty były w innym folderze na Dysku, a Kuba miał wczoraj trudny sprawdzian.",
        question: "Jak prowadzisz drugą minutę rozmowy?",
        choices: [
          {
            id: "k-2a",
            label: "Pytasz obie strony, czego potrzebują teraz, żeby dowieźć prezentację bez zarywania nocy.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Skupienie na konkretnych potrzebach zamienia wzajemne pretensje w plan ratunkowy.",
          },
          {
            id: "k-2b",
            label: "Mówisz, że oboje zawalili i sam/a zrobisz grafiki dziś w nocy.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Branie wszystkiego na siebie prowadzi do wypalenia i uczy zespół, że nie warto się dogadywać.",
          },
          {
            id: "k-2c",
            label: "Ustalasz nową listę zadań dla Kuby, ale bez sprawdzania, czy ma na to czas.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Dobrze, że porządkujesz zadania — brakuje tylko realnego uzgodnienia dostępności.",
          },
        ],
      },
      {
        id: "k-3",
        situation:
          "Grafiki powstaną do jutra wieczorem. Chcesz, żeby podobny chaos nie powtórzył się przy następnym projekcie.",
        question: "Co proponujesz zespołowi po prezentacji?",
        choices: [
          {
            id: "k-3a",
            label: "Krótką retrospektywę (np. Karty Motywatorów lub grę w TeenBond) i jedno miejsce na pliki.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Łączysz usprawnienie procesu (1 folder) z budowaniem relacji — zespół wychodzi silniejszy.",
          },
          {
            id: "k-3b",
            label: "Wprowadzasz kary za każdą spóźnioną odpowiedź na czacie.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Presja i kary gaszą motywację wewnętrzną młodych ludzi w projektach pozaszkolnych.",
          },
          {
            id: "k-3c",
            label: "Tworzysz jeden wspólny folder i wysyłasz link na czat.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Porządek jest super! Warto jednak dodać krótką rozmowę o zasadach komunikacji.",
          },
        ],
      },
    ],
  },
  {
    id: "pitch-do-dyrektora",
    title: "Pitch projektu do dyrektora szkoły",
    category: "Wystąpienia",
    oecdTag: "OECD · Komunikacja",
    duration: "3 min",
    xp: 85,
    difficulty: "Łatwa",
    teaser:
      "Masz dokładnie 5 minut na przerwie, żeby przekonać dyrekcję do udostępnienia auli na warsztat Liderów Jutra.",
    takeaway:
      "Decydenci szybciej mówią „tak”, gdy słyszą konkretną korzyść dla szkoły, mały pilotaż i plan bezpieczeństwa.",
    steps: [
      {
        id: "p-1",
        situation:
          "Wchodzisz do gabinetu. Pani Dyrektor ma zaraz spotkanie i pyta: „O co dokładnie chodzi i ile to zajmie?”",
        question: "Jak zaczynasz?",
        choices: [
          {
            id: "p-1a",
            label: "W jednym zdaniu podajesz cel, korzyść dla uczniów i konkretną prośbę o 90 min auli.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Szanujesz czas rozmówcy i od razu pokazujesz dojrzałość organizacyjną.",
          },
          {
            id: "p-1b",
            label: "Zaczynasz od długiej historii o tym, jak wpadliście na pomysł dwa miesiące temu.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Przy 5-minutowym oknie łatwo stracić uwagę, zanim dojdziesz do konkretu.",
          },
          {
            id: "p-1c",
            label: "Pokazujesz 12-slajdową prezentację na telefonie.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Przygotowanie cieszy, ale na krótkim spotkaniu lepiej działa 1-stronicowe podsumowanie.",
          },
        ],
      },
      {
        id: "p-2",
        situation:
          "Dyrekcja dopytuje: „A kto będzie odpowiadał za porządek i frekwencję, żeby to nie był stracony czas?”",
        question: "Co odpowiadasz?",
        choices: [
          {
            id: "p-2a",
            label: "Wskazujesz nauczyciela-opiekuna, limit 30 miejsc z zapisami i gotową listę ról zespołu.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Zdejmujesz z dyrekcji największe ryzyko i pokazujesz, że potrafisz przewidzieć szczegóły.",
          },
          {
            id: "p-2b",
            label: "Zapewniasz ogólnie: „Na pewno przyjdzie dużo osób i wszystko będzie super.”",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Ogólniki nie budują zaufania przy realnej odpowiedzialności za uczniów i salę.",
          },
          {
            id: "p-2c",
            label: "Proponujesz, żeby szkoła sama wyznaczyła klasy do przyjścia.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Może pomóc z frekwencją, ale dobrowolne zapisy dają dużo lepszą energię na warsztacie.",
          },
        ],
      },
      {
        id: "p-3",
        situation:
          "Słyszysz: „Ciekawe, odezwijcie się po niedzieli.”",
        question: "Jak zamykasz spotkanie?",
        choices: [
          {
            id: "p-3a",
            label: "Zostawiasz 1-stronicowy brief (z Focus Lab) i umawiasz konkretny termin krótkiego maila w poniedziałek.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Jasny next step i zwięzły dokument ułatwiają szybką decyzję na „tak”.",
          },
          {
            id: "p-3b",
            label: "Dziękujesz i liczysz, że dyrekcja sama napisze pierwsza.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Brak follow-upu sprawia, że świetne projekty giną w natłoku codziennych spraw szkoły.",
          },
          {
            id: "p-3c",
            label: "Pytasz, czy dostaniesz odpowiedź od razu teraz.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Doceniam determinację, ale wywieranie presji przed kolejnym spotkaniem działa odwrotnie.",
          },
        ],
      },
    ],
  },
  {
    id: "weryfikacja-ai-deepfake",
    title: "Viralowa statystyka z AI i deepfake",
    category: "AI & Fact-check",
    oecdTag: "OECD · AI Literacy",
    duration: "3 min",
    xp: 95,
    difficulty: "Trudna",
    teaser:
      "Kolega wrzuca do prezentacji szokujący wykres wygenerowany przez AI i 10-sekundowy filmik znanej osoby.",
    takeaway:
      "Wiarygodność lidera buduje się latami, a traci przez jeden niezweryfikowany slajd lub deepfake.",
    steps: [
      {
        id: "a-1",
        situation:
          "Na slajdzie widzisz: „92% nastolatków rezygnuje z projektów po pierwszym tygodniu — badanie 2025.” Brakuje autora i linku.",
        question: "Co robisz przed wysłaniem prezentacji?",
        choices: [
          {
            id: "a-1a",
            label: "Szukasz pierwotnego raportu — jeśli nie istnieje, usuwasz liczbę albo zastępujesz sprawdzonym źródłem.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Modele AI potrafią zmyślać brzmiące profesjonalnie liczby. Źródło pierwotne to podstawa.",
          },
          {
            id: "a-1b",
            label: "Zostawiasz wykres, bo „dobrze wygląda i robi wrażenie na widowni”.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Jedno pytanie od jury o źródło podważa zaufanie do całej Waszej pracy.",
          },
          {
            id: "a-1c",
            label: "Pytasz tego samego czatu AI: „Czy to na pewno prawda?”",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Dobry odruch sprawdzania, ale sam model często potwierdza własną halucynację.",
          },
        ],
      },
      {
        id: "a-2",
        situation:
          "Kolega podsyła też krótki klip na TikToku, w którym znany ekspert rzekomo popiera Wasz pomysł. Ruch ust wygląda dziwnie.",
        question: "Jak reagujesz?",
        choices: [
          {
            id: "a-2a",
            label: "Sprawdzasz oficjalny kanał eksperta i nie udostępniasz nagrania bez potwierdzenia autentyczności.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Weryfikacja u źródła i wstrzymanie udostępnienia to złota zasada walki z deepfake’ami.",
          },
          {
            id: "a-2b",
            label: "Wrzucasz nagranie na relację projektu, żeby zwiększyć zasięg.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Udostępnienie niezweryfikowanego deepfake’a grozi kryzysem wizerunkowym i naruszeniem dóbr.",
          },
          {
            id: "a-2c",
            label: "Czytasz komentarze pod filmikiem, żeby sprawdzić, co myślą inni.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Komentarze czasem dają trop, ale nigdy nie zastępują oficjalnego źródła.",
          },
        ],
      },
      {
        id: "a-3",
        situation:
          "Zespół pyta, czy w ogóle warto dalej używać AI przy projekcie.",
        question: "Jaką zasadę wprowadzacie?",
        choices: [
          {
            id: "a-3a",
            label: "AI pomaga w burzy mózgów i strukturze, ale każdy fakt, cytat i obraz sprawdza człowiek.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Świadoma AI Literacy daje przewagę bez utraty rzetelności i własnego myślenia.",
          },
          {
            id: "a-3b",
            label: "Całkowicie zakazujecie AI w zespole.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Bezpieczne krótkoterminowo, ale lepiej nauczyć zespół mądrego i etycznego użycia.",
          },
          {
            id: "a-3c",
            label: "Kopiujecie teksty z AI bez czytania, bo tak jest najszybciej.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Bierny copy-paste obniża jakość i odbiera Wam szansę nauczenia się czegoś realnego.",
          },
        ],
      },
    ],
  },
  {
    id: "sponsoring-projektu",
    title: "Rozmowa z pierwszym sponsorem lokalnym",
    category: "Przedsiębiorczość",
    oecdTag: "WEF · Przedsiębiorczość",
    duration: "3 min",
    xp: 100,
    difficulty: "Trudna",
    teaser:
      "Lokalna firma IT rozważa wsparcie Waszego wydarzenia młodzieżowego kwotą 1500 zł lub poczęstunkiem.",
    takeaway:
      "Partnerstwo to wymiana wartości: pokaż, kto przyjdzie, co zyska firma i jak rozliczycie efekty.",
    steps: [
      {
        id: "s-1",
        situation:
          "Piszesz pierwszego maila do firmy z miasta. Masz szansę na jedną krótką odpowiedź.",
        question: "Co podkreślasz w ofercie?",
        choices: [
          {
            id: "s-1a",
            label: "Konkretną grupę odbiorców, mierzalny efekt i jasną wartość dla firmy (np. prelekcja/logo/relacja).",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Partnerzy chcą widzieć sens biznesowy i społeczny, a nie samą prośbę o pieniądze.",
          },
          {
            id: "s-1b",
            label: "Piszesz samo: „Szukamy sponsora na projekt szkolny, prosimy o przelew.”",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Taka wiadomość brzmi jak spam i niemal nigdy nie dostaje odpowiedzi.",
          },
          {
            id: "s-1c",
            label: "Wysyłasz 10-stronicowy opis projektu bez kwoty ani konkretnej propozycji.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Szczegóły są ważne, ale na start zawsze podawaj krótkie podsumowanie i 2 warianty wsparcia.",
          },
        ],
      },
      {
        id: "s-2",
        situation:
          "Firma odpowiada: „Nie mamy budżetu na gotówkę, ale możemy dać salę i mentora na 2 godziny.”",
        question: "Jak reagujesz?",
        choices: [
          {
            id: "s-2a",
            label: "Przyjmujesz wsparcie rzeczowe z entuzjazmem — sala i praktyk z branży są warte więcej niż gotówka!",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Elastyczność i wsparcie barterowe otwierają drzwi do pierwszych udanych edycji.",
          },
          {
            id: "s-2b",
            label: "Odrzucasz ofertę, bo zależało Wam tylko na przelewie.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Zamykasz świetną relację, która w kolejnym sezonie może przerodzić się w większe partnerstwo.",
          },
          {
            id: "s-2c",
            label: "Prosisz jeszcze o dodatkowe gadżety bez dopasowania do wydarzenia.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Lepiej poprosić o rzecz naprawdę potrzebną uczestnikom zamiast losowych gadżetów.",
          },
        ],
      },
      {
        id: "s-3",
        situation:
          "Wydarzenie zakończyło się sukcesem: 42 uczestników i super opinie.",
        question: "Co wysyłasz partnerowi w ciągu 48 godzin?",
        choices: [
          {
            id: "s-3a",
            label: "Krótkie podziękowanie, 3 liczby z wydarzenia, 2 zdjęcia (za zgodą) i link do podsumowania.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Profesjonalny raport po akcji wyróżnia Was na tle większości projektów i ułatwia kolejną rundę.",
          },
          {
            id: "s-3b",
            label: "Nic — wrócicie do nich za rok przed następną edycją.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Brak podsumowania sprawia, że firma nie wie, czy jej zaangażowanie miało jakikolwiek efekt.",
          },
          {
            id: "s-3c",
            label: "Krótki DM „Dzięki, było super!” bez żadnych konkretów.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Miły gest, ale 3 konkretne liczby sprawią, że sponsor chętnie pokaże raport swojemu zespołowi.",
          },
        ],
      },
    ],
  },
  {
    id: "kryzys-w-socialach",
    title: "Negatywny komentarz pod rolką projektu",
    category: "Wystąpienia",
    oecdTag: "OECD · Odporność",
    duration: "2 min",
    xp: 85,
    difficulty: "Łatwa",
    teaser:
      "Pod Waszą pierwszą rolką promującą wydarzenie pojawia się złośliwy komentarz z kilkudziesięcioma lajkami.",
    takeaway:
      "Spokojna, rzeczowa odpowiedź zamienia krytykę w dowód dojrzałości — a hejt warto odcinać bez kłótni.",
    steps: [
      {
        id: "c-1",
        situation:
          "Komentarz brzmi: „Kolejna akcja tylko po to, żeby zrobić sobie wpis do CV.” Zespół zaczyna się denerwować.",
        question: "Jak odpowiadasz?",
        choices: [
          {
            id: "c-1a",
            label: "Odpowiadasz spokojnie jednym faktem: co dokładnie wydarzy się dla uczestników i zapraszasz do sprawdzenia.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Inni obserwujący widzą Twoją klasę, a rzeczowa odpowiedź odbiera paliwo złośliwości.",
          },
          {
            id: "c-1b",
            label: "Wchodzisz w emocjonalną kłótnię w komentarzach z konta projektu.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Kłótnia tylko podbija zasięg negatywnego wątku i obniża zaufanie do zespołu.",
          },
          {
            id: "c-1c",
            label: "Usuwasz komentarz natychmiast bez rozmowy z zespołem.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Usuwanie hejtu bywa słuszne, ale przy krytycznej opinii spokojny konkret działa lepiej niż cenzura.",
          },
        ],
      },
      {
        id: "c-2",
        situation:
          "Jedna z osób w zespole chce rzucić nagrywanie rolek, bo czuje stres.",
        question: "Jak ją wspierasz?",
        choices: [
          {
            id: "c-2a",
            label: "Dajesz jej przestrzeń, doceniasz wkład i proponujecie na zmianę inną rolę lub wspólny komentarz.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Dobrostan członków zespołu zawsze jest ważniejszy niż jedna rolka w sieci.",
          },
          {
            id: "c-2b",
            label: "Mówisz: „Nie przejmuj się, liderzy nie mogą się stresować.”",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Bagatelizowanie emocji zwiększa dystans i sprawia, że ludzie przestają się otwierać.",
          },
          {
            id: "c-2c",
            label: "Sam/a nagrywasz od razu kolejną rolkę i wrzucasz ją po godzinie.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Odwaga na plus, ale warto najpierw upewnić się, że kolega/koleżanka czuje się dobrze.",
          },
        ],
      },
      {
        id: "c-3",
        situation:
          "Sytuacja ucichła, a przed Wami kolejna publikacja.",
        question: "Co wyciągacie z tej lekcji?",
        choices: [
          {
            id: "c-3a",
            label: "Pokazujecie więcej kulis i realnej wartości dla uczestników, plus ustalacie prostą zasadę moderacji.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Autentyczny dowód działania i jasne granice budują zdrową społeczność wokół projektu.",
          },
          {
            id: "c-3b",
            label: "Wyłączacie komentarze pod wszystkimi postami.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Chroni przed hejtem, ale odcina też pytania i życzliwy feedback od odbiorców.",
          },
          {
            id: "c-3c",
            label: "Rezygnujecie z promocji i liczycie, że ludzie dowiedzą się sami.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Dobre projekty potrzebują widoczności, żeby realnie pomagać ludziom.",
          },
        ],
      },
    ],
  },
  {
    id: "balans-przed-matura",
    title: "Tydzień sprawdzianów i presja lidera",
    category: "Dobrostan",
    oecdTag: "OECD · Dobrostan",
    duration: "2 min",
    xp: 80,
    difficulty: "Łatwa",
    teaser:
      "Masz trzy sprawdziany w tygodniu, a projekt społeczny wchodzi w ważny etap. Czujesz przeciążenie.",
    takeaway:
      "Długofalowe przywództwo to maraton, nie sprint: świadome cięcie zakresu chroni energię i jakość.",
    steps: [
      {
        id: "b-1",
        situation:
          "Jest wtorek wieczór. Zostały 3 nieukończone zadania projektowe i powtórka z matematyki na jutro.",
        question: "Co wybierasz?",
        choices: [
          {
            id: "b-1a",
            label: "Robisz 25-min sprint na matematykę, wysypiasz się, a mniej pilne zadania w projekcie przesuwasz o 3 dni.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Sen i jasne priorytety ratują jednocześnie wynik w szkole i zdrowy rytm w zespole.",
          },
          {
            id: "b-1b",
            label: "Zarywasz noc, żeby zrobić wszystko naraz.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Brak snu drastycznie obniża pamięć i odporność na stres następnego dnia.",
          },
          {
            id: "b-1c",
            label: "Nie mówisz nikomu i wyłączasz powiadomienia na cały tydzień.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Higiena cyfrowa pomaga, ale zespół zasługuje na krótkie info o przesunięciu terminu.",
          },
        ],
      },
      {
        id: "b-2",
        situation:
          "Czujesz wstyd, że w tym tygodniu nie dasz rady dowieźć tyle, co zwykle.",
        question: "Jak komunikujesz to zespołowi?",
        choices: [
          {
            id: "b-2a",
            label: "Mówisz wprost: „Mam ciężki tydzień szkolny — przekazuję te 2 zadania albo przesuwamy na weekend.”",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Szczerość lidera daje innym pozwolenie, by też mówili o granicach zamiast znikać bez słowa.",
          },
          {
            id: "b-2b",
            label: "Obiecujesz, że wszystko będzie na czas, mimo że wiesz, iż się nie wyrobisz.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Puste obietnice bardziej podważają zaufanie niż uczciwe przełożenie terminu z wyprzedzeniem.",
          },
          {
            id: "b-2c",
            label: "Znikasz z projektu bez żadnej informacji.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Cisza zostawia resztę grupy w niepewności i rodzi niepotrzebne konflikty.",
          },
        ],
      },
      {
        id: "b-3",
        situation:
          "Po sprawdzianach wracasz do rytmu. Jak utrzymujesz zdrowy nawyk?",
        question: "Które rozwiązanie wybierasz?",
        choices: [
          {
            id: "b-3a",
            label: "Ustalacie 2 priorytety tygodniowo + „Streak Freeze” w tygodniach egzaminacyjnych.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Elastyczny system wygrywa z perfekcjonizmem — wracasz bez poczucia winy.",
          },
          {
            id: "b-3b",
            label: "Dokładasz jeszcze więcej spotkań, żeby „nadrobić stracony tydzień”.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Przeciążony kalendarz szybko prowadzi do kolejnego kryzysu energii.",
          },
          {
            id: "b-3c",
            label: "Pracujesz bez żadnego planu — jak wyjdzie.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Więcej luzu bywa ok, ale 2 jasne priorytety tygodniowo dają spokój i poczucie postępu.",
          },
        ],
      },
    ],
  },
  {
    id: "pierwszy-hackathon",
    title: "Pierwszy hackathon: prototyp czy perfekcja?",
    category: "Przedsiębiorczość",
    oecdTag: "WEF · Rozwiązywanie problemów",
    duration: "3 min",
    xp: 95,
    difficulty: "Średnia",
    teaser:
      "Zostało 5 godzin hackathonu. Zespół spiera się, czy dopracowywać logo, czy przetestować działającą makietę.",
    takeaway:
      "Działający, nawet prosty prototyp i głos 3 testerów biją na głowę najpiękniejszy slajd bez testów.",
    steps: [
      {
        id: "h-1",
        situation:
          "Grafika strony wygląda świetnie, ale główny przepływ dla użytkownika jeszcze nie działa.",
        question: "Na czym skupiasz zespół przez najbliższe 2 godziny?",
        choices: [
          {
            id: "h-1a",
            label: "Na najprostszym działającym MVP jednego kluczowego ekranu — logo zostawiacie na ostatnie 20 minut.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Jury i użytkownicy najpierw pytają: „czy to rozwiązuje problem i da się tego użyć?”",
          },
          {
            id: "h-1b",
            label: "Szlifujecie paletę kolorów i animacje powitalne.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Ładna oprawa bez działającej funkcji przegrywa z prostym, ale realnym prototypem.",
          },
          {
            id: "h-1c",
            label: "Zaczynacie od nowa i całkowicie zmieniacie pomysł.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Pełny pivot na 5 godzin przed finałem niemal zawsze kończy się brakiem jakiegokolwiek demo.",
          },
        ],
      },
      {
        id: "h-2",
        situation:
          "Macie działającą makietę. Obok siedzą inni uczestnicy wydarzenia.",
        question: "Co robicie na 2 godziny przed prezentacją?",
        choices: [
          {
            id: "h-2a",
            label: "Robicie 3 szybkie testy po 5 minut z innymi uczestnikami i zapisujecie ich realne uwagi.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Cytat od testera w pitchu („sprawdziliśmy z 3 osobami…”) natychmiast wyróżnia Wasz zespół.",
          },
          {
            id: "h-2b",
            label: "Chowanie pomysłu przed innymi, żeby „nikt go nie podpatrzył”.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Wartość leży w wykonaniu i uczeniu się z feedbacku, nie w trzymaniu szkicu w szufladzie.",
          },
          {
            id: "h-2c",
            label: "Piszecie 15-stronicowy opis techniczny do załącznika.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Porządna dokumentacja się przydaje, ale feedback żywych osób daje dużo większy skok jakości.",
          },
        ],
      },
      {
        id: "h-3",
        situation:
          "Zostało 15 minut do wejścia na scenę.",
        question: "Jak przygotowujecie finałowe demo?",
        choices: [
          {
            id: "h-3a",
            label: "Dwie próby ze stoperem (max 2 min) + backup wideo/zrzuty ekranu na wypadek awarii Wi-Fi.",
            score: 3,
            verdict: "Mistrzowski ruch",
            feedback: "Próba na czas daje spokój, a backup ratuje prezentację przed najczęstszą klątwą hackathonów.",
          },
          {
            id: "h-3b",
            label: "Dopisywanie nowych funkcji aż do samego wywołania na scenę.",
            score: 1,
            verdict: "Pułapka lidera",
            feedback: "Ostatnie poprawki przed demo najczęściej psują coś, co jeszcze chwilę temu działało.",
          },
          {
            id: "h-3c",
            label: "Szybkie ustalenie, kto mówi pierwszy — bez próby na głos.",
            score: 2,
            verdict: "Dobry kierunek",
            feedback: "Jedna próba ze stoperem ujawnia zbędne zdania i zmniejsza stres całej grupy.",
          },
        ],
      },
    ],
  },
];

export const DEFAULT_QUESTS_STATE: QuestsState = {
  completedIds: [],
  bestScores: {},
  totalXp: 0,
  streakDays: 0,
  lastPlayedDate: null,
  freezeWeekKey: null,
  freezeUsedThisWeek: false,
  freezeActiveForDate: null,
};

export function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getIsoWeekKey(date: Date = new Date()): string {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${target.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export function getDaysDifference(fromIso: string, toIso: string): number {
  const from = Date.parse(`${fromIso}T00:00:00Z`);
  const to = Date.parse(`${toIso}T00:00:00Z`);
  if (!Number.isFinite(from) || !Number.isFinite(to)) return 99;
  return Math.round((to - from) / 86400000);
}

export function normalizeFreezeForCurrentWeek(state: QuestsState): QuestsState {
  const currentWeek = getIsoWeekKey();
  if (state.freezeWeekKey === currentWeek) return state;
  return {
    ...state,
    freezeWeekKey: currentWeek,
    freezeUsedThisWeek: false,
  };
}

export function getQuestRank(xp: number): string {
  if (xp >= 500) return "Lider Jutra";
  if (xp >= 340) return "Strateg Zespołu";
  if (xp >= 180) return "Praktyk Decyzji";
  if (xp >= 80) return "Odkrywca";
  return "Startujący";
}

export function applyQuestCompletion(
  rawState: QuestsState,
  scenario: LeadershipScenario,
  score: number,
): { nextState: QuestsState; awardedXp: number } {
  const state = normalizeFreezeForCurrentWeek(rawState);
  const today = getTodayIso();
  const alreadyCompleted = state.completedIds.includes(scenario.id);
  const prevBest = state.bestScores[scenario.id] ?? 0;

  let awardedXp = 0;
  if (!alreadyCompleted) {
    awardedXp = scenario.xp;
  } else if (score > prevBest) {
    awardedXp = 25;
  }

  let nextStreak = state.streakDays;
  let freezeUsed = state.freezeUsedThisWeek;

  if (state.lastPlayedDate === today) {
    nextStreak = Math.max(1, state.streakDays);
  } else if (!state.lastPlayedDate) {
    nextStreak = 1;
  } else {
    const gap = getDaysDifference(state.lastPlayedDate, today);
    if (gap === 1) {
      nextStreak = state.streakDays + 1;
    } else if (gap === 2 && !freezeUsed) {
      nextStreak = state.streakDays + 1;
      freezeUsed = true;
    } else {
      nextStreak = 1;
    }
  }

  const nextState: QuestsState = {
    completedIds: alreadyCompleted ? state.completedIds : [...state.completedIds, scenario.id],
    bestScores: {
      ...state.bestScores,
      [scenario.id]: Math.max(prevBest, score),
    },
    totalXp: state.totalXp + awardedXp,
    streakDays: nextStreak,
    lastPlayedDate: today,
    freezeWeekKey: getIsoWeekKey(),
    freezeUsedThisWeek: freezeUsed,
    freezeActiveForDate: state.freezeActiveForDate,
  };

  return { nextState, awardedXp };
}

export function activateStreakFreeze(rawState: QuestsState): QuestsState {
  const state = normalizeFreezeForCurrentWeek(rawState);
  if (state.freezeUsedThisWeek) return state;
  const today = getTodayIso();
  return {
    ...state,
    freezeUsedThisWeek: true,
    freezeActiveForDate: today,
    lastPlayedDate: state.lastPlayedDate ?? today,
    streakDays: Math.max(1, state.streakDays),
  };
}

export function readQuestsState(): QuestsState {
  if (typeof window === "undefined") return normalizeFreezeForCurrentWeek({ ...DEFAULT_QUESTS_STATE });
  try {
    const raw = window.localStorage.getItem(QUESTS_STORAGE_KEY);
    if (!raw) return normalizeFreezeForCurrentWeek({ ...DEFAULT_QUESTS_STATE });
    const parsed = JSON.parse(raw) as Partial<QuestsState>;
    const validIds = new Set(LEADERSHIP_SCENARIOS.map((item) => item.id));
    const completedIds = Array.isArray(parsed.completedIds)
      ? parsed.completedIds.filter(
          (id): id is string => typeof id === "string" && validIds.has(id),
        )
      : [];
    const bestScores: Record<string, number> = {};
    if (parsed.bestScores && typeof parsed.bestScores === "object") {
      for (const [key, value] of Object.entries(parsed.bestScores)) {
        if (validIds.has(key) && typeof value === "number" && Number.isFinite(value)) {
          bestScores[key] = Math.min(9, Math.max(0, Math.round(value)));
        }
      }
    }
    const totalXp =
      typeof parsed.totalXp === "number" && Number.isFinite(parsed.totalXp)
        ? Math.max(0, Math.round(parsed.totalXp))
        : 0;
    const streakDays =
      typeof parsed.streakDays === "number" && Number.isFinite(parsed.streakDays)
        ? Math.max(0, Math.round(parsed.streakDays))
        : 0;
    return normalizeFreezeForCurrentWeek({
      completedIds,
      bestScores,
      totalXp,
      streakDays,
      lastPlayedDate: typeof parsed.lastPlayedDate === "string" ? parsed.lastPlayedDate : null,
      freezeWeekKey: typeof parsed.freezeWeekKey === "string" ? parsed.freezeWeekKey : null,
      freezeUsedThisWeek: Boolean(parsed.freezeUsedThisWeek),
      freezeActiveForDate:
        typeof parsed.freezeActiveForDate === "string" ? parsed.freezeActiveForDate : null,
    });
  } catch {
    return normalizeFreezeForCurrentWeek({ ...DEFAULT_QUESTS_STATE });
  }
}

export function writeQuestsState(state: QuestsState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(QUESTS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}
