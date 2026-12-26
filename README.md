<div align="center">
  <img src="docs/assets/liderzy-jutra-logo.svg" alt="Liderzy Jutra — platforma edukacyjna" width="320" />
</div>

<h1 align="center">Platforma Liderzy Jutra</h1>

<p align="center">
  <strong>Platforma edukacyjna LMS z wbudowanym mentorem AI dla społeczności Liderzy Jutra.</strong><br/>
  Fork open-source'owego <a href="https://github.com/Selleo/mentingo">Selleo/mentingo</a> (licencja MIT), w pełni dostosowany do identyfikacji wizualnej <strong>Liderów Jutra</strong>.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-6C5CFF.svg" /></a>
  <img alt="Brand: Bakłażan" src="https://img.shields.io/badge/Bak%C5%82a%C5%BCan-%232E1C2E-2E1C2E.svg" />
  <img alt="Brand: Indygo" src="https://img.shields.io/badge/Indygo-%236C5CFF-6C5CFF.svg" />
  <img alt="Brand: Pudrowy róż" src="https://img.shields.io/badge/Pudrowy%20r%C3%B3%C5%BC-%23FFA6CC-FFA6CC.svg" />
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-%3E%3D24.22-2E1C2E.svg" />
</p>

---

## Identyfikacja wizualna (Branding Liderów Jutra)

Platforma korzysta z oficjalnej palety i zasobów graficznych **Liderów Jutra** (proporcja 60 / 30 / 10):

| Rola | Kolor | HEX | Zastosowanie |
| --- | --- | --- | --- |
| **Baza (60%)** | **Bakłażan** | `#2E1C2E` | Główna typografia, ciemne tła (tryb ciemny, ekrany logowania), sygnet / profilowe |
| **Drugi (30%)** | **Indygo** | `#6C5CFF` | Główne akcje (`--brand`), linki, aktywne stany nawigacji, emaile, raporty i manifest PWA |
| **Akcent (10%)** | **Pudrowy róż** | `#FFA6CC` | Akcenty UI, pigułki/tagi, wyróżnienia, akcenty na ciemnych tłach oraz kameleon w sygnecie |
| **Gradient nocny** | Bakłażan → Śliwka → Głębokie indygo | `#2E1C2E → #3A2046 → #3C22A9` | Domyślne tło ekranów logowania i uwierzytelniania |

<div align="center">
  <img src="docs/assets/liderzy-jutra-palette.png" alt="Paleta kolorów Liderów Jutra" width="720" />
</div>

### Co zostało objęte rebrandingiem

- **Design system i tokeny CSS**: `apps/web/app/styles/design-tokens.css`, `apps/web/app/index.css`, `apps/web/tailwind.config.ts` (jasny motyw z delikatnym bakłażanowym tłem `#FAF6FA` oraz tryb ciemny oparty na Bakłażanie `#2E1C2E` i Pudrowym różu `#FFA6CC`).
- **Logotypy i ikony**: wektorowe logo poziome duo (`app-logo.svg`), sygnet z kameleonem na bakłażanowym kole (`app-signet.svg`, `brand.svg`, `favicon.ico`, `app-email-logo.svg`), warianty na jasne i ciemne tło oraz domyślny znak na certyfikatach (`LIDERZY_JUTRA_LOGO_SVG`).
- **Ekrany uwierzytelniania**: gradient nocny Liderów Jutra jako domyślne tło w `Auth.layout.tsx` (z zachowaniem możliwości nadpisania własnym tłem w panelu administratora).
- **Backend, emaile, PWA i raporty**: domyślna nazwa platformy `Liderzy Jutra`, kolor `#6C5CFF` w manifeście PWA, szablonach email, stronie udostępniania certyfikatów oraz eksportach XLSX.
- **Lokalizacja**: polskie i angielskie komunikaty interfejsu zaktualizowane na **Liderzy Jutra** (`apps/web/app/locales/pl/translation.json` i `en/translation.json`), domyślny język aplikacji: polski (`pl`).

---

## Kursy Liderów Jutra (przeniesione 1:1 z `app.liderzyjutra.com`)

Platforma zawiera gotowy zestaw 4 pełnych kursów oraz 4 kategorii (`Innowacyjność biznesowa`, `Krytyczne myślenie`, `Wyciskarka Potencjału`, `Wystąpienia publiczne`) w `apps/api/src/seed/liderzy-jutra-courses.ts`:

| Kurs | Kategoria | Status | Struktura |
| --- | --- | --- | --- |
| **Founder Starter** | Innowacyjność biznesowa | `published` | 4 rozdziały · 12 lekcji · 6 pytań quizowych (próg 80%) |
| **Kogito Ventures x Liderzy Jutra** | Innowacyjność biznesowa | `published` | 9 rozdziałów · 9 lekcji wideo (YouTube) |
| **Zatrzymaj się. Zauważ. Wybierz. Digital Wellness Academy** | Innowacyjność biznesowa | `published` | 11 rozdziałów · 20 lekcji · 18 pytań quizowych · Certyfikat |
| **Program Ambasadorski** | Wyciskarka Potencjału | `private` | 10 rozdziałów · 23 lekcje · 18 pytań quizowych · 3 filmy YouTube + 5 materiałów PDF |

Kursy ładują się automatycznie przy `pnpm db:seed` i `pnpm --filter api db:seed-prod`, a na istniejącej bazie można je dograć bez usuwania danych idempotentnym poleceniem:

```bash
pnpm db:seed-liderzy-jutra
```

*(Uwaga: osadzone filmy YouTube i linki zewnętrzne działają od razu; manifest źródłowych plików S3 — 4 miniaturki, 10 plików `.mp4` z Digital Wellness Academy i 5 plików `.pdf` z Programu Ambasadorskiego — znajduje się w stałej `LIDERZY_JUTRA_SOURCE_ASSETS` w `apps/api/src/seed/liderzy-jutra-courses.ts`.)*

---

## Nowe moduły Liderów Jutra i zgodność prawna (PL / RODO)

| Ścieżka | Moduł | Opis |
| --- | --- | --- |
| `/legal/regulamin` | **Regulamin Platformy** (`apps/web/app/modules/Legal/TermsOfService.page.tsx`) | Publiczny regulamin zgodny z UŚUDE, Kodeksem cywilnym i art. 8 RODO (wymóg 16 lat, ścieżka zgody opiekuna `kontakt@liderzyjutra.com`, reklamacje 14 dni). |
| `/legal/polityka-prywatnosci` | **Polityka Prywatności i Cookies** (`apps/web/app/modules/Legal/PrivacyPolicy.page.tsx`) | Pełna klauzula informacyjna RODO (art. 6 i 15–22 RODO, skarga do Prezesa UODO, OVHcloud UE, reset zgody cookies). |
| `/legal/zgoda-rodzica` | **Generator Zgody Rodzica (<16) i Strefa Zaufania** (`apps/web/app/modules/ParentalConsent/ParentalConsent.page.tsx`) | Privacy-by-Design (art. 25 RODO, 0 zapisu danych): WhatsApp/SMS/kopiuj, `mailto:`, wydruk PDF oraz arkusz zaufania „Dla Rodzica i Nauczyciela”. |
| `/mentoring` | **Programy mentoringowe** (`apps/web/app/modules/Mentoring/Mentoring.page.tsx`) | 4 programy mentoringowe, katalog 6 mentorów, 60-sekundowy kreator dopasowania mentora oraz dziennik celów SMART z eksportem do `.md`. |
| `/future-skills` | **Kompetencje Przyszłości & Strefa TeenBond** (`apps/web/app/modules/FutureSkills/FutureSkills.page.tsx`) | 6-osiowy Kompas Kompetencji (SVG radar), integracja z [TeenBond](https://teenbond.com) (Karty Motywatorów + przewodnik facylitatora) oraz mikro-wyzwania z XP. |
| `/focus-lab` | **Focus Lab & Kanwa Projektu** (`apps/web/app/modules/FocusLab/FocusLab.page.tsx`) | Timer sprintów Deep Focus (SVG ring + XP), 6-blokowa Kanwa Projektu (3 szablony + pitch 60 s + eksport `.md`) oraz AI Prompt Kit. |
| `/projects` | **Studio Projektów 30 Dni** (`apps/web/app/modules/ProjectStudio/ProjectStudio.page.tsx`) | Plan 30 dni (auto-import z Focus Lab), heatmapa check-inów, karty ról zespołu (pseudonimy/imiona) oraz eksport Case Study (`.md`/PDF). |
| `/quests` | **Symulacje Lidera i Streak** (`apps/web/app/modules/LeadershipQuests/LeadershipQuests.page.tsx`) | 7 scenariuszy decyzyjnych (3 kroki, feedback OECD), Daily Streak + Streak Freeze oraz generator karty 1080×1920 PNG na Stories. |
| `/portfolio` | **Paszport i Portfolio Lidera Jutra** (`apps/web/app/modules/Portfolio/Portfolio.page.tsx`) | Drukowalna karta certyfikatu PDF (`window.print()`), Archetyp Lidera, 8 odznak kompetencyjnych, kompletność % oraz eksport CV (`.md`) i bio na LinkedIn. |
| `/trasa` | **Trasa Liderów Jutra 2027** (`apps/web/app/modules/Trasa/Trasa.page.tsx`) | 20 miast (18.01–12.02.2027), odliczanie na żywo, 4 filary oraz modal z dwoma kodami QR miasta (ankieta + rejestracja). |
| `/badanie` | **Badanie Naukowe & QR (Civitas)** (`apps/web/app/modules/TrasaSurvey/TrasaSurvey.page.tsx`) | Anonimowa ankieta „Młodzi – Głos, Odwaga, Przyszłość” (6 sekcji / 27 pytań), live wyniki dla wszystkich 21 pytań zamkniętych + QR w trybie projektora oraz eksport CSV/JSON. |
| `/gifty` | **Gifty i Kody Partnerów** (`apps/web/app/modules/PartnerGifts/PartnerGifts.page.tsx`) | 6 bonusów od partnerów Trasy 2027 (Calmsie, Founders Path, Kogito Ventures, SuperMemo, TeenBond, Liderzy Jutra) — kody odblokowywane po darmowym logowaniu (16+). |
| `/statystyki` | **Statystyki na żywo** (`apps/web/app/modules/PlatformStats/PlatformStats.page.tsx`) | Real-time puls platformy (online 15 min, aktywni 24h/7d, lejek kursów, odpowiedzi wg miast) zasilany przez `apps/api/src/trasa-survey/`. |

Dodatkowo powłoka aplikacji zawiera moduł **`YouthUX`** (`apps/web/app/modules/YouthUX/`): mobilny dock `TeenQuickDock` dla niezalogowanych widoków publicznych, globalny launcher `Ctrl+K` / `Cmd+K` (`CommandQuickJump`) oraz jednorazowy ekran wyboru celu (`WelcomeOnboardingModal`).

Dodatkowo ekran rejestracji (`/auth/register`) wymusza potwierdzenie ukończenia **16 lat** (art. 8 RODO) oraz akceptację Regulaminu i Polityki Prywatności, ekrany logowania i rejestracji prezentują stopkę prawną, a cała aplikacja wyświetla baner zgody na pliki cookies (`lj_cookie_consent_v1`).

---

## Szybki start (lokalnie)

**Wymagania:** Node.js >= 24.22, pnpm 10, Docker + Docker Compose, [Caddy](https://caddyserver.com/) 2.8.4.

```bash
git clone https://github.com/Tybek2025/liderzy-jutra-platform.git
cd liderzy-jutra-platform
pnpm setup:unix    # Windows: pnpm setup:win
pnpm dev
```

Szczegółowa konfiguracja środowiska i wdrożenia znajduje się w katalogu [`docs/`](docs/):
- [Konfiguracja deweloperska](docs/development-setup.md)
- [Zmienne środowiskowe](docs/configuration.md)
- [Wdrożenie produkcyjne](docs/deployment.md)

Podgląd pełnego design systemu w trybie deweloperskim jest dostępny pod adresem `/design-system`.

---

## Licencja i pochodzenie

Projekt jest forkiem [Selleo/mentingo](https://github.com/Selleo/mentingo) i pozostaje objęty licencją [MIT](LICENSE).
