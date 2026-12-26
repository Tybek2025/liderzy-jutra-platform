import {
  Award,
  BookOpen,
  Brain,
  Compass,
  Flame,
  Mic,
  Pencil,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Users,
} from "lucide-react";

import { PlatformLogo } from "~/components/PlatformLogo";
import { Button } from "~/components/ui/button";

import { FUTURE_SKILLS } from "../../FutureSkills/futureSkills.data";
import {
  computeLeaderArchetype,
  computePortfolioBadges,
  getTopAndGrowthSkills,
  type PortfolioIconKey,
  type PortfolioSnapshot,
} from "../portfolio.utils";

interface LeadershipPassportCardProps {
  snapshot: PortfolioSnapshot;
  onEditProfile: () => void;
}

function ArchetypeIcon({ iconKey, className }: { iconKey: PortfolioIconKey; className?: string }) {
  switch (iconKey) {
    case "rocket":
      return <Rocket className={className} />;
    case "brain":
      return <Brain className={className} />;
    case "mic":
      return <Mic className={className} />;
    case "shield":
      return <ShieldCheck className={className} />;
    case "users":
      return <Users className={className} />;
    case "trophy":
      return <Trophy className={className} />;
    case "flame":
      return <Flame className={className} />;
    case "target":
      return <Target className={className} />;
    case "award":
      return <Award className={className} />;
    case "book":
      return <BookOpen className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    default:
      return <Compass className={className} />;
  }
}

function MiniSkillsRadar({ scores }: { scores: PortfolioSnapshot["skillScores"] }) {
  const size = 220;
  const center = size / 2;
  const radius = 72;
  const levels = [1, 2, 3, 4, 5];

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / FUTURE_SKILLS.length - Math.PI / 2;
    const distance = (value / 5) * radius;
    return {
      x: center + Math.cos(angle) * distance,
      y: center + Math.sin(angle) * distance,
    };
  };

  const dataPoints = FUTURE_SKILLS.map((skill, idx) => getPoint(idx, scores[skill.id]));
  const polygonPoints = dataPoints.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ");

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label="Wykres radarowy 6 kompetencji przyszłości"
      className="h-52 w-52 shrink-0 sm:h-56 sm:w-56"
    >
      {levels.map((level) => {
        const ring = FUTURE_SKILLS.map((_, idx) => {
          const p = getPoint(idx, level);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        }).join(" ");
        return (
          <polygon
            key={level}
            points={ring}
            fill="none"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1"
          />
        );
      })}

      {FUTURE_SKILLS.map((skill, idx) => {
        const outer = getPoint(idx, 5);
        const labelPoint = getPoint(idx, 6.25);
        return (
          <g key={skill.id}>
            <line
              x1={center}
              y1={center}
              x2={outer.x}
              y2={outer.y}
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
            />
            <text
              x={labelPoint.x}
              y={labelPoint.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="rgba(255,255,255,0.9)"
              fontSize="9"
              fontWeight="600"
            >
              {skill.shortLabel}
            </text>
          </g>
        );
      })}

      <polygon
        points={polygonPoints}
        fill="rgba(108,92,255,0.45)"
        stroke="#FFA6CC"
        strokeWidth="2.5"
      />

      {dataPoints.map((pt, idx) => (
        <circle
          key={FUTURE_SKILLS[idx].id}
          cx={pt.x}
          cy={pt.y}
          r="4"
          fill="#FFA6CC"
          stroke="#2E1C2E"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}

export function LeadershipPassportCard({
  snapshot,
  onEditProfile,
}: LeadershipPassportCardProps) {
  const archetype = computeLeaderArchetype(snapshot);
  const badges = computePortfolioBadges(snapshot);
  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;
  const completedGoalsCount = snapshot.mentoring.goals.filter((g) => g.completed).length;
  const { averageScore } = getTopAndGrowthSkills(snapshot.skillScores);

  const displayName = snapshot.profile.displayName.trim() || "Młody Lider Jutra";
  const subtitle = snapshot.profile.schoolOrCity.trim() || "Uczestnik programu • 16–22 lata";
  const issuedDate = new Date().toLocaleDateString("pl-PL");

  return (
    <article
      className="relative overflow-hidden rounded-3xl border border-white/15 p-6 text-white shadow-xl sm:p-8 lg:p-10 print:rounded-xl print:border-[#2E1C2E] print:shadow-none"
      style={{
        background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-[#FFA6CC]/15 blur-3xl print:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-12 size-80 rounded-full bg-[#6C5CFF]/25 blur-3xl print:hidden"
      />

      <div className="relative z-10 space-y-6">
        {/* Header strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white px-3 py-1.5 shadow-sm">
              <PlatformLogo className="h-6 w-auto" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#FFA6CC]">
                Paszport i Certyfikat Kompetencji
              </p>
              <p className="text-xs text-white/75">Wydano: {issuedDate}</p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline-inverse"
            size="sm"
            onClick={onEditProfile}
            className="gap-1.5 border-white/35 bg-white/10 normal-case tracking-normal text-white hover:bg-white/20 print:hidden"
          >
            <Pencil className="size-3.5" />
            Edytuj profil
          </Button>
        </div>

        {/* Main body */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {displayName}
              </h2>
              <p className="text-sm text-white/80">{subtitle}</p>
              {snapshot.profile.bio.trim().length > 0 && (
                <p className="max-w-xl pt-1 text-sm leading-relaxed text-white/85">
                  {snapshot.profile.bio}
                </p>
              )}
            </div>

            {/* Dynamic Leader Archetype */}
            <div className="rounded-2xl border border-[#FFA6CC]/35 bg-white/10 p-4 backdrop-blur-sm">
              <div className="flex items-start gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#FFA6CC]/20 text-[#FFA6CC]">
                  <ArchetypeIcon iconKey={archetype.iconKey} className="size-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FFA6CC]">
                    Archetyp Lidera
                  </p>
                  <p className="text-lg font-bold text-white">{archetype.title}</p>
                  <p className="text-xs leading-relaxed text-white/85">{archetype.tagline}</p>
                  <p className="pt-1 text-xs text-white/75">
                    <strong className="text-white">Supermoc:</strong> {archetype.superpower}
                  </p>
                </div>
              </div>
            </div>

            {/* Top 3 TeenBond motivators */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/75">
                TOP 3 Motywatory TeenBond
              </p>
              <div className="flex flex-wrap gap-2">
                {snapshot.topMotivators.map((motivator, idx) => (
                  <span
                    key={motivator.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#FFA6CC]/40 bg-[#FFA6CC]/15 px-3 py-1 text-xs font-semibold text-white"
                  >
                    <span className="text-[#FFA6CC]">#{idx + 1}</span>
                    {motivator.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right column: Mini SVG Radar */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] p-4 lg:col-span-5">
            <MiniSkillsRadar scores={snapshot.skillScores} />
            <p className="mt-1 text-xs font-medium text-white/80">
              Średni poziom kompetencji: <strong className="text-[#FFA6CC]">{averageScore}/5</strong>
            </p>
          </div>
        </div>

        {/* Bottom metrics strip */}
        <div className="grid grid-cols-2 gap-3 border-t border-white/15 pt-5 sm:grid-cols-4">
          <div className="rounded-xl bg-white/10 p-3">
            <p className="text-[11px] font-medium text-white/75">Poziom & XP</p>
            <p className="mt-0.5 text-base font-bold text-white">
              {snapshot.levelInfo.current.name}
            </p>
            <p className="text-xs text-[#FFA6CC]">{snapshot.xpTotal} XP</p>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <p className="text-[11px] font-medium text-white/75">Odznaki Lidera</p>
            <p className="mt-0.5 text-base font-bold text-white">
              {unlockedBadgesCount}/{badges.length}
            </p>
            <p className="text-xs text-white/70">zdobytych</p>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <p className="text-[11px] font-medium text-white/75">Cele SMART</p>
            <p className="mt-0.5 text-base font-bold text-white">
              {completedGoalsCount}/{snapshot.mentoring.goals.length}
            </p>
            <p className="text-xs text-white/70">ukończonych</p>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <p className="text-[11px] font-medium text-white/75">Programy</p>
            <p className="mt-0.5 text-base font-bold text-white">
              {snapshot.mentoring.enrolledProgramIds.length}
            </p>
            <p className="text-xs text-white/70">mentoringowe</p>
          </div>
        </div>

        {/* Growth hint footer */}
        <p className="rounded-xl border border-white/10 bg-[#2E1C2E]/45 px-4 py-3 text-xs leading-relaxed text-white/85">
          <strong className="text-[#FFA6CC]">Wskazówka rozwojowa:</strong> {archetype.growthHint}
        </p>
      </div>
    </article>
  );
}
