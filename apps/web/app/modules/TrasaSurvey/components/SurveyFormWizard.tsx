import { Link } from "@remix-run/react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  CircleCheck,
  Gift,
  Loader2,
  MapPin,
  Shield,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Progress } from "~/components/ui/progress";
import { cn } from "~/lib/utils";
import { getTrasaCityBySlug } from "~/modules/Trasa/trasa.data";

import {
  AGE_GROUPS,
  SCHOOL_TYPES,
  SURVEY_SECTIONS,
  TOUR_CITIES,
  getCityLabel,
  savePendingTrasaClaim,
  submitSurveyResponse,
} from "../survey.data";

interface SurveyFormWizardProps {
  initialCitySlug: string;
  onSubmitted: () => void;
  onViewLiveResults: () => void;
}

const LIKERT_VALUES = [1, 2, 3, 4, 5] as const;

export function SurveyFormWizard({
  initialCitySlug,
  onSubmitted,
  onViewLiveResults,
}: SurveyFormWizardProps) {
  const [city, setCity] = useState(
    TOUR_CITIES.some((c) => c.slug === initialCitySlug) ? initialCitySlug : "",
  );
  const [ageGroup, setAgeGroup] = useState("");
  const [schoolType, setSchoolType] = useState("");
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [earnedClaimToken, setEarnedClaimToken] = useState<string>("");

  const section = SURVEY_SECTIONS[stepIndex];
  const progressPercent = useMemo(
    () => Math.round(((stepIndex + 1) / SURVEY_SECTIONS.length) * 100),
    [stepIndex],
  );

  const setAnswer = (key: string, value: unknown) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const toggleMultiOption = (questionId: string, optionValue: string, maxSelect?: number) => {
    const current = Array.isArray(answers[questionId])
      ? (answers[questionId] as string[])
      : [];
    if (current.includes(optionValue)) {
      setAnswer(
        questionId,
        current.filter((item) => item !== optionValue),
      );
      return;
    }
    if (maxSelect && current.length >= maxSelect) return;
    setAnswer(questionId, [...current, optionValue]);
  };

  const handleSubmit = async () => {
    if (!city) {
      setSubmitError("Wybierz miasto Trasy (lub „Cała Polska / Online”) powyżej przed wysłaniem.");
      return;
    }
    setSubmitError(null);
    setIsSubmitting(true);
    const result = await submitSurveyResponse({
      city,
      ...(ageGroup ? { ageGroup } : {}),
      ...(schoolType ? { schoolType } : {}),
      answers,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }
    if (result.claimToken) {
      savePendingTrasaClaim({ token: result.claimToken, city });
      setEarnedClaimToken(result.claimToken);
    }
    setIsCompleted(true);
    onSubmitted();
  };

  if (isCompleted) {
    const cityLabel = getCityLabel(city);
    const params = new URLSearchParams();
    if (city) params.set("miasto", city);
    if (earnedClaimToken) params.set("claim", earnedClaimToken);
    const querySuffix = params.toString() ? `?${params.toString()}` : "";
    const hasCityEventHub = Boolean(getTrasaCityBySlug(city));
    return (
      <div className="space-y-5">
        <Card className="border-emerald-200 bg-white shadow-md">
          <CardContent className="mx-auto max-w-2xl space-y-5 p-6 text-center md:p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2E1C2E] via-[#6C5CFF] to-[#FFA6CC] text-white shadow-md">
              <CircleCheck className="h-8 w-8" />
            </div>
            <div className="space-y-2">
              <Badge className="mx-auto w-fit border-emerald-200 bg-emerald-50 text-emerald-800">
                <Shield className="mr-1 h-3.5 w-3.5" />
                100% anonimowo
              </Badge>
              <h2 className="text-2xl font-bold text-[#2E1C2E]">Dziękujemy za Twój głos!</h2>
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
                Twoje odpowiedzi zostały zapisane w 100% anonimowo (nie są połączone z żadnym kontem).
              </p>
              <p className="text-sm leading-relaxed text-[#5E4A5E]">
                Twój głos zasila na żywo badanie naukowe{" "}
                <strong>Liderzy Jutra × Uniwersytet Civitas</strong> i pomaga współtworzyć raport
                oraz manifest młodego pokolenia.
              </p>
            </div>
          </CardContent>
        </Card>

        <section
          className="relative overflow-hidden rounded-2xl p-6 text-white shadow-lg md:p-8"
          style={{
            background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
          }}
        >
          <div className="mx-auto max-w-2xl space-y-4 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFA6CC]/60 bg-[#3A2046] px-3 py-1 text-xs font-bold text-[#FFA6CC]">
              <Gift className="h-3.5 w-3.5" />
              Odblokowano pakiet uczestnika: {cityLabel}
            </span>
            <h3 className="text-2xl font-bold md:text-3xl">
              Odbierz unikalną odznakę miasta, Wizytówkę Trasy i Gifty od Partnerów!
            </h3>
            <p className="text-sm leading-relaxed text-[#EDE3F0]">
              Zaloguj się lub załóż darmowe konto (16+), aby przypisać do swojego konta{" "}
              <strong>unikalną odznakę konferencyjną „Trasa 2027 — {cityLabel}”</strong>,
              wygenerować oficjalną <strong>Wizytówkę Trasy 2027</strong> do wrzucenia na Feed oraz
              odsłonić kody i bonusy (Calmsie, Founders Path, Kogito Ventures, SuperMemo, TeenBond).
              Twoja ankieta pozostaje w 100% anonimowa i nie jest łączona z kontem!
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button
                asChild
                className="h-11 rounded-xl bg-[#6C5CFF] px-5 text-sm font-semibold normal-case tracking-normal text-white hover:bg-[#5848E8]"
              >
                <Link to={`/gifty${querySuffix}`}>
                  <Gift className="mr-2 h-4 w-4 text-[#FFA6CC]" />
                  Odbierz odznakę i gifty partnerów
                </Link>
              </Button>
              {hasCityEventHub && (
                <Button
                  asChild
                  className="h-11 rounded-xl bg-[#FFA6CC] px-5 text-sm font-bold normal-case tracking-normal text-[#2E1C2E] hover:bg-[#ff94c2]"
                >
                  <Link to={`/wydarzenie/${encodeURIComponent(city)}${querySuffix}#wizytowka`}>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Wygeneruj wizytówkę i wrzuć post
                  </Link>
                </Button>
              )}
              <Button
                asChild
                variant="secondary"
                className="h-11 rounded-xl border border-[#FFA6CC]/60 bg-white px-5 text-sm font-semibold normal-case tracking-normal text-[#2E1C2E] hover:bg-[#FAF6FA]"
              >
                <Link to={`/auth/register${querySuffix}`}>
                  <UserPlus className="mr-2 h-4 w-4 text-[#6C5CFF]" />
                  Załóż darmowe konto (16+)
                </Link>
              </Button>
              <Button
                type="button"
                onClick={onViewLiveResults}
                className="h-11 rounded-xl border border-[#FFA6CC]/50 bg-[#241628] px-5 text-sm font-semibold normal-case tracking-normal text-[#FFFFFF] hover:bg-[#3A2046]"
              >
                <BarChart3 className="mr-2 h-4 w-4 text-[#FFA6CC]" />
                Zobacz wyniki Twojego miasta na żywo
              </Button>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setStepIndex(0);
                  setIsCompleted(false);
                }}
                className="text-xs font-semibold text-[#FFD2E6] underline-offset-4 hover:underline"
              >
                Wypełnij kolejną ankietę
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Card className="border-[#E8DCE8] bg-white shadow-sm">
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2E1C2E]">
              <Shield className="h-4 w-4 text-[#6C5CFF]" />
              100% anonimowo — bez e-maila, bez IP, zgodnie z RODO (Liderzy Jutra × Uniwersytet Civitas)
            </div>
            <Badge className="border-[#FFA6CC]/60 bg-[#FFA6CC]/25 text-[#2E1C2E]">
              <Sparkles className="mr-1 h-3 w-3 text-[#6C5CFF]" />
              8–12 min
            </Badge>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="space-y-1">
              <label
                htmlFor="survey-city-select"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#2E1C2E]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#6C5CFF]" />
                Miasto Trasy *
              </label>
              <select
                id="survey-city-select"
                value={city}
                onChange={(event) => {
                  setCity(event.target.value);
                  setSubmitError(null);
                }}
                className="w-full rounded-xl border border-[#DFD1E4] bg-[#FAF6FA] px-3 py-2 text-sm text-[#2E1C2E] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
              >
                <option value="">Wybierz miasto...</option>
                {TOUR_CITIES.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name} {item.week > 0 ? `(${item.date})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="survey-age-select" className="text-xs font-bold text-[#2E1C2E]">
                Wiek (opcjonalnie)
              </label>
              <select
                id="survey-age-select"
                value={ageGroup}
                onChange={(event) => setAgeGroup(event.target.value)}
                className="w-full rounded-xl border border-[#DFD1E4] bg-[#FAF6FA] px-3 py-2 text-sm text-[#2E1C2E] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
              >
                <option value="">Nie podaję</option>
                {AGE_GROUPS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="survey-school-select" className="text-xs font-bold text-[#2E1C2E]">
                Typ szkoły (opcjonalnie)
              </label>
              <select
                id="survey-school-select"
                value={schoolType}
                onChange={(event) => setSchoolType(event.target.value)}
                className="w-full rounded-xl border border-[#DFD1E4] bg-[#FAF6FA] px-3 py-2 text-sm text-[#2E1C2E] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
              >
                <option value="">Nie podaję</option>
                {SCHOOL_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-[#E8DCE8] bg-white shadow-md">
        <div
          className="h-1.5 w-full"
          style={{
            background: "linear-gradient(90deg, #2e1c2e 0%, #6c5cff 55%, #ffa6cc 100%)",
          }}
        />
        <CardHeader className="border-b border-[#F1E7F2] pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge className="border-[#6C5CFF]/25 bg-[#6C5CFF]/10 text-[#2E1C2E]">
              Część {section.roman} z VI
            </Badge>
            <span className="text-xs font-bold text-[#6C5CFF]">{progressPercent}%</span>
          </div>
          <Progress
            value={progressPercent}
            className="mt-2 h-2 bg-[#EFE4F0]"
            indicatorClassName="bg-[#6C5CFF]"
          />
          <CardTitle className="mt-3 text-xl font-bold text-[#2E1C2E]">{section.title}</CardTitle>
          <CardDescription className="text-sm text-[#5E4A5E]">
            {section.description}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-8 p-5 md:p-6">
          {section.questions.map((question) => {
            if (question.type === "likert" && question.likertItems) {
              return (
                <div key={question.id} className="space-y-3">
                  <div>
                    <p className="text-base font-bold text-[#2E1C2E]">
                      {question.number}. {question.text}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B576F]">
                      {question.likertScaleLow} · {question.likertScaleHigh}
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    {question.likertItems.map((item) => {
                      const selectedVal = answers[item.key] as number | undefined;
                      return (
                        <div
                          key={item.key}
                          className="flex flex-col gap-2.5 rounded-xl border border-[#ECE2EC] bg-[#FAF6FA] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <p className="text-sm font-medium text-[#2E1C2E] sm:max-w-[60%]">
                            {item.label}
                          </p>
                          <div className="flex items-center gap-1.5">
                            {LIKERT_VALUES.map((val) => {
                              const isActive = selectedVal === val;
                              return (
                                <button
                                  key={val}
                                  type="button"
                                  aria-pressed={isActive}
                                  onClick={() => setAnswer(item.key, val)}
                                  className={cn(
                                    "flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold transition-all",
                                    isActive
                                      ? "bg-[#6C5CFF] text-white shadow-sm"
                                      : "border border-[#DFD1E4] bg-white text-[#2E1C2E] hover:border-[#6C5CFF]",
                                  )}
                                >
                                  {val}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            }

            if (question.type === "single" && question.options) {
              const selected = typeof answers[question.id] === "string" ? (answers[question.id] as string) : "";
              return (
                <fieldset key={question.id} className="space-y-2.5">
                  <legend className="text-base font-bold text-[#2E1C2E]">
                    {question.number}. {question.text}
                  </legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {question.options.map((opt) => {
                      const isActive = selected === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => setAnswer(question.id, opt.value)}
                          className={cn(
                            "flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm transition-all",
                            isActive
                              ? "border-[#6C5CFF] bg-[#F3F1FF] font-semibold text-[#2E1C2E] shadow-sm"
                              : "border-[#E6D9EA] bg-[#FAF6FA]/70 text-[#3F2D42] hover:border-[#6C5CFF]/60",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                              isActive
                                ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                                : "border-[#CBB8D0] bg-white",
                            )}
                          >
                            {isActive && <Check className="h-3 w-3" />}
                          </span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              );
            }

            if (question.type === "multi" && question.options) {
              const selectedList = Array.isArray(answers[question.id])
                ? (answers[question.id] as string[])
                : [];
              const limitReached = Boolean(
                question.maxSelect && selectedList.length >= question.maxSelect,
              );
              const showOtherInput = Boolean(question.otherKey && selectedList.includes("inne"));

              return (
                <fieldset key={question.id} className="space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <legend className="text-base font-bold text-[#2E1C2E]">
                      {question.number}. {question.text}
                    </legend>
                    {question.maxSelect && (
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-bold",
                          limitReached
                            ? "bg-[#2E1C2E] text-[#FFA6CC]"
                            : "bg-[#EFE4F0] text-[#5E4A5E]",
                        )}
                      >
                        Wybrano {selectedList.length}/{question.maxSelect}
                      </span>
                    )}
                  </div>
                  {question.helper && (
                    <p className="text-xs text-[#6B576F]">{question.helper}</p>
                  )}
                  <div className="grid gap-2 sm:grid-cols-2">
                    {question.options.map((opt) => {
                      const isActive = selectedList.includes(opt.value);
                      const isDisabled = limitReached && !isActive;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          disabled={isDisabled}
                          aria-pressed={isActive}
                          onClick={() =>
                            toggleMultiOption(question.id, opt.value, question.maxSelect)
                          }
                          className={cn(
                            "flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm transition-all disabled:cursor-not-allowed disabled:opacity-45",
                            isActive
                              ? "border-[#6C5CFF] bg-[#F3F1FF] font-semibold text-[#2E1C2E] shadow-sm"
                              : "border-[#E6D9EA] bg-[#FAF6FA]/70 text-[#3F2D42] hover:border-[#6C5CFF]/60",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                              isActive
                                ? "border-[#6C5CFF] bg-[#6C5CFF] text-white"
                                : "border-[#CBB8D0] bg-white",
                            )}
                          >
                            {isActive && <Check className="h-3 w-3" />}
                          </span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {showOtherInput && question.otherKey && (
                    <div className="pt-1">
                      <label htmlFor={`other-${question.id}`} className="sr-only">
                        {question.text}
                      </label>
                      <input
                        id={`other-${question.id}`}
                        type="text"
                        maxLength={180}
                        value={
                          typeof answers[question.otherKey] === "string"
                            ? (answers[question.otherKey] as string)
                            : ""
                        }
                        onChange={(event) => {
                          if (question.otherKey) {
                            setAnswer(question.otherKey, event.target.value);
                          }
                        }}
                        placeholder="Wpisz swoją odpowiedź..."
                        className="w-full rounded-xl border border-[#6C5CFF]/40 bg-white px-3.5 py-2 text-sm text-[#2E1C2E] focus:border-[#6C5CFF] focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
                      />
                    </div>
                  )}
                </fieldset>
              );
            }

            if (question.type === "sentences" && question.sentenceItems) {
              return (
                <div key={question.id} className="space-y-3">
                  <p className="text-base font-bold text-[#2E1C2E]">
                    {question.number}. {question.text}
                  </p>
                  <div className="space-y-3">
                    {question.sentenceItems.map((sentence) => (
                      <div key={sentence.key} className="space-y-1.5">
                        <label
                          htmlFor={`sentence-${sentence.key}`}
                          className="text-sm font-semibold text-[#3F2D42]"
                        >
                          {sentence.prefix}
                        </label>
                        <input
                          id={`sentence-${sentence.key}`}
                          type="text"
                          maxLength={320}
                          value={
                            typeof answers[sentence.key] === "string"
                              ? (answers[sentence.key] as string)
                              : ""
                          }
                          onChange={(event) => setAnswer(sentence.key, event.target.value)}
                          placeholder="Twoje dokończenie zdania..."
                          className="w-full rounded-xl border border-[#DFD1E4] bg-[#FAF6FA] px-3.5 py-2.5 text-sm text-[#2E1C2E] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            }

            return (
              <div key={question.id} className="space-y-2">
                <label
                  htmlFor={`open-${question.id}`}
                  className="block text-base font-bold text-[#2E1C2E]"
                >
                  {question.number}. {question.text}
                </label>
                {question.helper && (
                  <p className="text-xs text-[#6B576F]">{question.helper}</p>
                )}
                <textarea
                  id={`open-${question.id}`}
                  rows={3}
                  maxLength={600}
                  value={
                    typeof answers[question.id] === "string"
                      ? (answers[question.id] as string)
                      : ""
                  }
                  onChange={(event) => setAnswer(question.id, event.target.value)}
                  placeholder="Napisz swoimi słowami..."
                  className="w-full rounded-xl border border-[#DFD1E4] bg-[#FAF6FA] px-3.5 py-2.5 text-sm leading-relaxed text-[#2E1C2E] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
                />
              </div>
            );
          })}

          {submitError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
              {submitError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1E7F2] pt-5">
            <Button
              type="button"
              variant="secondary"
              disabled={stepIndex === 0}
              onClick={() => {
                setStepIndex((idx) => Math.max(0, idx - 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="h-11 rounded-xl border-[#DFD1E4] px-5 text-sm font-semibold normal-case tracking-normal text-[#2E1C2E]"
            >
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Wstecz
            </Button>

            {stepIndex < SURVEY_SECTIONS.length - 1 ? (
              <Button
                type="button"
                onClick={() => {
                  setStepIndex((idx) => Math.min(SURVEY_SECTIONS.length - 1, idx + 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="h-11 rounded-xl bg-[#6C5CFF] px-6 text-sm font-semibold normal-case tracking-normal text-white hover:bg-[#5848E8]"
              >
                Następna część ({stepIndex + 2}/{SURVEY_SECTIONS.length})
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleSubmit()}
                className="h-11 rounded-xl bg-[#2E1C2E] px-6 text-sm font-semibold normal-case tracking-normal text-white hover:bg-[#3A2046]"
              >
                {isSubmitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <CircleCheck className="mr-2 h-4 w-4 text-[#FFA6CC]" />
                )}
                {isSubmitting ? "Wysyłanie..." : "Wyślij anonimową ankietę"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
