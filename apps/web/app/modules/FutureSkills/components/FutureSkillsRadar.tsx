import { Link } from "@remix-run/react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { cn } from "~/lib/utils";

import {
  DEFAULT_SKILL_SCORES,
  FUTURE_SKILLS,
  TEENBOND_URL,
} from "../futureSkills.data";

import type { FutureSkill, FutureSkillId, SkillScores } from "../futureSkills.data";

interface FutureSkillsRadarProps {
  scores: SkillScores;
  onChangeScore: (skillId: FutureSkillId, value: number) => void;
  onResetScores: () => void;
  onOpenTeenBondTab: () => void;
}

const SVG_WIDTH = 460;
const SVG_HEIGHT = 380;
const CENTER_X = 230;
const CENTER_Y = 190;
const MAX_RADIUS = 118;
const LABEL_RADIUS = 152;
const LEVELS = [1, 2, 3, 4, 5] as const;

function getVertexCoords(index: number, total: number, radius: number): { x: number; y: number } {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total;
  return {
    x: CENTER_X + radius * Math.cos(angle),
    y: CENTER_Y + radius * Math.sin(angle),
  };
}

function getPolygonPoints(values: readonly number[], maxValue: number): string {
  return values
    .map((val, index) => {
      const point = getVertexCoords(index, values.length, (val / maxValue) * MAX_RADIUS);
      return `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
    })
    .join(" ");
}

function getTextAnchor(index: number): "middle" | "start" | "end" {
  if (index === 0 || index === 3) return "middle";
  if (index === 1 || index === 2) return "start";
  return "end";
}

function getLabelOffsetY(index: number): number {
  if (index === 0) return -6;
  if (index === 3) return 16;
  return 4;
}

export function FutureSkillsRadar({
  scores,
  onChangeScore,
  onResetScores,
  onOpenTeenBondTab,
}: FutureSkillsRadarProps) {
  const { t } = useTranslation();
  const [selectedSkillId, setSelectedSkillId] = useState<FutureSkillId>("leadership");
  const [copiedSummary, setCopiedSummary] = useState(false);

  const scoreValues = useMemo(
    () => FUTURE_SKILLS.map((skill) => scores[skill.id]),
    [scores],
  );

  const averageScore = useMemo(() => {
    const sum = scoreValues.reduce((acc, value) => acc + value, 0);
    return sum / FUTURE_SKILLS.length;
  }, [scoreValues]);

  const { topStrength, topGrowth } = useMemo<{
    topStrength: FutureSkill;
    topGrowth: FutureSkill;
  }>(() => {
    let highest = FUTURE_SKILLS[0];
    let lowest = FUTURE_SKILLS[0];
    for (const skill of FUTURE_SKILLS) {
      if (scores[skill.id] > scores[highest.id]) {
        highest = skill;
      }
      if (scores[skill.id] < scores[lowest.id]) {
        lowest = skill;
      }
    }
    if (highest.id === lowest.id) {
      lowest = FUTURE_SKILLS.find((skill) => skill.id !== highest.id) ?? FUTURE_SKILLS[1];
    }
    return { topStrength: highest, topGrowth: lowest };
  }, [scores]);

  const isDefaultScores = useMemo(
    () => FUTURE_SKILLS.every((skill) => scores[skill.id] === DEFAULT_SKILL_SCORES[skill.id]),
    [scores],
  );

  const activeSkill = useMemo(
    () => FUTURE_SKILLS.find((skill) => skill.id === selectedSkillId) ?? FUTURE_SKILLS[0],
    [selectedSkillId],
  );

  const radarPolygon = useMemo(() => getPolygonPoints(scoreValues, 5), [scoreValues]);

  const radarAriaLabel = t("futureSkills.radar.chartAria", {
    defaultValue: "Interaktywny wykres radarowy 6 kompetencji przyszłości",
  });

  const handleCopySummary = async () => {
    const lines = [
      "Mój Kompas Kompetencji Przyszłości (Liderzy Jutra):",
      `Średnia samoocena: ${averageScore.toFixed(1)} / 5`,
      ...FUTURE_SKILLS.map((skill) => `- ${skill.title}: ${scores[skill.id]}/5`),
      `Najmocniejsza strona: ${topStrength.title}`,
      `Priorytet rozwoju: ${topGrowth.title} (${topGrowth.primaryCourseTitle})`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="border-[#E8DCE8] bg-white shadow-sm xl:col-span-6">
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Badge className="mb-2 border-[#FFA6CC]/50 bg-[#FFA6CC]/20 text-[#2E1C2E]">
                  <Sparkles className="mr-1 h-3.5 w-3.5 text-[#6C5CFF]" />
                  OECD 2030 &amp; WEF Future of Jobs
                </Badge>
                <CardTitle className="text-xl font-bold text-[#2E1C2E]">
                  Twój Kompas Kompetencji
                </CardTitle>
                <CardDescription className="mt-1 text-[#5E4A5E]">
                  Kliknij dowolny punkt na wykresie lub przesuń suwaki, aby zaktualizować profil.
                </CardDescription>
              </div>
              <div className="rounded-xl border border-[#6C5CFF]/20 bg-[#6C5CFF]/10 px-3 py-2 text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6C5CFF]">
                  Średnia
                </p>
                <p className="text-lg font-bold text-[#2E1C2E]">{averageScore.toFixed(1)} / 5</p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-2">
            <div className="mx-auto w-full max-w-[460px]">
              <svg
                viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                role="group"
                aria-label={radarAriaLabel}
                className="h-auto w-full select-none overflow-visible"
              >
                <defs>
                  <linearGradient id="ljRadarFill" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6C5CFF" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#FFA6CC" stopOpacity="0.28" />
                  </linearGradient>
                </defs>

                {LEVELS.map((level) => {
                  const pts = getPolygonPoints(
                    FUTURE_SKILLS.map(() => level),
                    5,
                  );
                  return (
                    <polygon
                      key={level}
                      points={pts}
                      fill={level % 2 === 0 ? "#FAF6FA" : "#FFFFFF"}
                      fillOpacity={0.55}
                      stroke={level === 5 ? "#D2C0D8" : "#EAE0EC"}
                      strokeWidth={level === 5 ? 1.5 : 1}
                    />
                  );
                })}

                {FUTURE_SKILLS.map((skill, index) => {
                  const outer = getVertexCoords(index, FUTURE_SKILLS.length, MAX_RADIUS);
                  const isSelected = skill.id === selectedSkillId;
                  return (
                    <line
                      key={skill.id}
                      x1={CENTER_X}
                      y1={CENTER_Y}
                      x2={outer.x}
                      y2={outer.y}
                      stroke={isSelected ? "#6C5CFF" : "#DFD1E4"}
                      strokeWidth={isSelected ? 1.75 : 1}
                      strokeDasharray={isSelected ? undefined : "4 4"}
                    />
                  );
                })}

                {LEVELS.map((level) => {
                  const y = CENTER_Y - (level / 5) * MAX_RADIUS;
                  return (
                    <text
                      key={level}
                      x={CENTER_X + 6}
                      y={y + 4}
                      fontSize={10}
                      fontWeight={600}
                      fill="#8A748E"
                    >
                      {level}
                    </text>
                  );
                })}

                <polygon
                  points={radarPolygon}
                  fill="url(#ljRadarFill)"
                  stroke="#6C5CFF"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                />

                {FUTURE_SKILLS.map((skill, index) => {
                  const val = scores[skill.id];
                  const point = getVertexCoords(index, FUTURE_SKILLS.length, (val / 5) * MAX_RADIUS);
                  const isSelected = skill.id === selectedSkillId;
                  return (
                    <g key={skill.id}>
                      {isSelected && (
                        <circle
                          cx={point.x}
                          cy={point.y}
                          r={11}
                          fill="#FFA6CC"
                          fillOpacity={0.38}
                        />
                      )}
                      <circle
                        cx={point.x}
                        cy={point.y}
                        r={isSelected ? 6.5 : 5}
                        fill="#FFA6CC"
                        stroke="#2E1C2E"
                        strokeWidth={2}
                      />
                    </g>
                  );
                })}

                {FUTURE_SKILLS.map((skill, index) => {
                  const labelPos = getVertexCoords(index, FUTURE_SKILLS.length, LABEL_RADIUS);
                  const anchor = getTextAnchor(index);
                  const offsetY = getLabelOffsetY(index);
                  const isSelected = skill.id === selectedSkillId;
                  return (
                    <g
                      key={skill.id}
                      role="button"
                      tabIndex={0}
                      aria-label={t("futureSkills.radar.selectAxisAria", {
                        skill: skill.title,
                        score: scores[skill.id],
                        defaultValue: `Wybierz kompetencję ${skill.title}, ocena ${scores[skill.id]} na 5`,
                      })}
                      onClick={() => setSelectedSkillId(skill.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedSkillId(skill.id);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      <text
                        x={labelPos.x}
                        y={labelPos.y + offsetY}
                        textAnchor={anchor}
                        fontSize={12}
                        fontWeight={isSelected ? 700 : 600}
                        fill={isSelected ? "#6C5CFF" : "#2E1C2E"}
                      >
                        {skill.shortLabel}
                      </text>
                      <text
                        x={labelPos.x}
                        y={labelPos.y + offsetY + 15}
                        textAnchor={anchor}
                        fontSize={11}
                        fontWeight={700}
                        fill="#6C5CFF"
                      >
                        {scores[skill.id]}/5
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="mt-2 rounded-xl border border-[#EFE4F0] bg-[#FAF6FA] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#2E1C2E]">{activeSkill.title}</p>
                <Badge className="border-[#6C5CFF]/25 bg-white text-[#6C5CFF]">
                  {activeSkill.frameworkTag}
                </Badge>
              </div>
              <p className="mt-1.5 text-sm text-[#544054]">{activeSkill.description}</p>
              <p className="mt-2 text-xs font-medium text-[#6C5CFF]">
                Poziom {scores[activeSkill.id]}/5: {activeSkill.levelDescriptions[scores[activeSkill.id]]}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => void handleCopySummary()}
                className="border-[#DFD1E4] text-[#2E1C2E] normal-case tracking-normal"
              >
                {copiedSummary ? (
                  <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="mr-1.5 h-3.5 w-3.5" />
                )}
                {copiedSummary ? "Skopiowano podsumowanie" : "Kopiuj podsumowanie dla mentora"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isDefaultScores}
                onClick={onResetScores}
                className="text-[#5E4A5E] normal-case tracking-normal"
              >
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                Przywróć startowy profil
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#E8DCE8] bg-white shadow-sm xl:col-span-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl font-bold text-[#2E1C2E]">
              Samoocena 6 kompetencji
            </CardTitle>
            <CardDescription className="text-[#5E4A5E]">
              Skala 1–5 zapisuje się automatycznie w przeglądarce. Nie ma złych odpowiedzi — to Twój punkt startowy.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3.5">
            {FUTURE_SKILLS.map((skill) => {
              const value = scores[skill.id];
              const isSelected = skill.id === selectedSkillId;
              const sliderId = `future-skill-slider-${skill.id}`;
              return (
                <div
                  key={skill.id}
                  className={cn(
                    "rounded-xl border p-3.5 transition-colors",
                    isSelected
                      ? "border-[#6C5CFF] bg-[#6C5CFF]/[0.04]"
                      : "border-[#ECE2EC] bg-[#FAF6FA]/65 hover:border-[#D7C4DD]",
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedSkillId(skill.id)}
                      className="text-left text-sm font-bold text-[#2E1C2E] transition-colors hover:text-[#6C5CFF]"
                    >
                      {skill.title}
                    </button>
                    <div className="flex items-center gap-1">
                      {LEVELS.map((step) => {
                        const isActive = step === value;
                        return (
                          <button
                            key={step}
                            type="button"
                            onClick={() => {
                              setSelectedSkillId(skill.id);
                              onChangeScore(skill.id, step);
                            }}
                            aria-pressed={isActive}
                            aria-label={t("futureSkills.radar.setScoreAria", {
                              skill: skill.title,
                              step,
                              defaultValue: `Ustaw poziom ${step} z 5 dla ${skill.title}`,
                            })}
                            className={cn(
                              "h-7 w-7 rounded-lg text-xs font-bold transition-all",
                              isActive
                                ? "bg-[#6C5CFF] text-white shadow-sm"
                                : "border border-[#E3D5E6] bg-white text-[#4A374C] hover:border-[#6C5CFF] hover:text-[#6C5CFF]",
                            )}
                          >
                            {step}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center gap-3">
                    <label htmlFor={sliderId} className="sr-only">
                      {skill.title}
                    </label>
                    <input
                      id={sliderId}
                      type="range"
                      min={1}
                      max={5}
                      step={1}
                      value={value}
                      onChange={(event) => {
                        setSelectedSkillId(skill.id);
                        onChangeScore(skill.id, Number(event.target.value));
                      }}
                      className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#E7DAEA] accent-[#6C5CFF]"
                    />
                    <span className="w-8 shrink-0 text-right text-xs font-bold text-[#6C5CFF]">
                      {value}/5
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {skill.linkedPrograms.map((program) => (
                      <span
                        key={program}
                        className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-[#5E4A5E] ring-1 ring-[#E8DCE8]"
                      >
                        {program}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="border-[#FFA6CC]/60 bg-gradient-to-br from-[#FFF4F9] to-white shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <Badge className="border-[#FFA6CC] bg-[#FFA6CC]/30 text-[#2E1C2E]">
                <TrendingUp className="mr-1 h-3.5 w-3.5 text-[#2E1C2E]" />
                Twoja najmocniejsza strona
              </Badge>
              <span className="text-sm font-bold text-[#6C5CFF]">
                {scores[topStrength.id]}/5
              </span>
            </div>
            <CardTitle className="mt-2 text-lg font-bold text-[#2E1C2E]">
              {topStrength.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm leading-relaxed text-[#4F3B50]">{topStrength.strengthAction}</p>
            <div className="flex flex-wrap gap-2">
              <Button
                asChild
                size="sm"
                className="bg-[#2E1C2E] text-white normal-case tracking-normal hover:bg-[#3A2046]"
              >
                <Link to={topStrength.mentorHref}>
                  Zostań ambasadorem / mentoring
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Link>
              </Button>
              {topStrength.usesTeenBond && (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={onOpenTeenBondTab}
                  className="border-[#FFA6CC] bg-white text-[#2E1C2E] normal-case tracking-normal"
                >
                  <Users className="mr-1.5 h-3.5 w-3.5 text-[#6C5CFF]" />
                  Przejdź do TeenBond
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#6C5CFF]/35 bg-gradient-to-br from-[#F4F2FF] to-white shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <Badge className="border-[#6C5CFF]/40 bg-[#6C5CFF]/15 text-[#2E1C2E]">
                <Target className="mr-1 h-3.5 w-3.5 text-[#6C5CFF]" />
                Priorytet rozwoju
              </Badge>
              <span className="text-sm font-bold text-[#6C5CFF]">
                {scores[topGrowth.id]}/5
              </span>
            </div>
            <CardTitle className="mt-2 text-lg font-bold text-[#2E1C2E]">
              {topGrowth.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm leading-relaxed text-[#4F3B50]">{topGrowth.growthTip}</p>
            <div className="rounded-lg border border-[#6C5CFF]/20 bg-white px-3 py-2 text-xs text-[#4F3B50]">
              <span className="font-semibold text-[#2E1C2E]">Dopasowany program: </span>
              {topGrowth.primaryCourseTitle}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                asChild
                size="sm"
                className="bg-[#6C5CFF] text-white normal-case tracking-normal hover:bg-[#5848E8]"
              >
                <Link to={topGrowth.primaryCourseHref}>
                  <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                  Otwórz kursy
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                variant="secondary"
                className="border-[#6C5CFF]/30 bg-white text-[#2E1C2E] normal-case tracking-normal"
              >
                <Link to={topGrowth.mentorHref}>
                  Dobierz mentora
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Link>
              </Button>
              {topGrowth.usesTeenBond && (
                <a
                  href={TEENBOND_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center rounded-xl border border-[#DFD1E4] bg-white px-3 text-xs font-semibold text-[#2E1C2E] transition-colors hover:border-[#6C5CFF] hover:text-[#6C5CFF]"
                >
                  Otwórz TeenBond
                  <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
