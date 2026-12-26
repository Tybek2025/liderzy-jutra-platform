import { Link } from "@remix-run/react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  ExternalLink,
  Printer,
  Sparkles,
  UserCircle2,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { PageWrapper } from "~/components/PageWrapper";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Progress } from "~/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Textarea } from "~/components/ui/textarea";
import { setPageTitle } from "~/utils/setPageTitle";

import { CourseCertificatesShowcase } from "./components/CourseCertificatesShowcase";
import { LeadershipPassportCard } from "./components/LeadershipPassportCard";
import { SkillBadgesShowcase } from "./components/SkillBadgesShowcase";
import {
  buildLinkedInBioText,
  computeCompleteness,
  computePortfolioBadges,
  DEFAULT_LEADER_PROFILE,
  exportPortfolioToMarkdown,
  loadPortfolioSnapshot,
  writeLeaderProfile,
  type LeaderProfile,
  type PortfolioSnapshot,
} from "./portfolio.utils";

import type { MetaFunction } from "@remix-run/react";

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.portfolio");

type PortfolioTab = "passport" | "certificates" | "badges" | "profile";

const INITIAL_SNAPSHOT: PortfolioSnapshot = {
  profile: DEFAULT_LEADER_PROFILE,
  skillScores: {
    leadership: 4,
    innovation: 3,
    aiLiteracy: 2,
    communication: 3,
    wellness: 4,
    impact: 3,
  },
  motivatorOrder: [
    "ciekawosc",
    "relacje",
    "cel",
    "wplyw",
    "wolnosc",
    "mistrzostwo",
    "akceptacja",
    "honor",
    "porzadek",
    "status",
  ],
  topMotivators: [],
  challenges: {
    completedIds: [],
    reflections: {},
    streakDays: 0,
    lastCompletedDate: null,
  },
  xpTotal: 0,
  levelInfo: {
    current: {
      name: "Odkrywca",
      minXp: 0,
      maxXp: 149,
      badgeHint: "Zaczynasz budować swoje nawyki przyszłości.",
    },
    next: null,
    progressPercent: 0,
    xpToNext: 150,
  },
  mentoring: {
    enrolledProgramIds: [],
    bookmarkedMentorIds: [],
    applications: [],
    sessionRequests: [],
    goals: [],
    prepChecklist: [],
    sessionNotes: [],
  },
  focusSprintsCompleted: 0,
  hasCustomSkills: false,
  hasCustomMotivators: false,
};

export default function PortfolioPage() {
  const [activeTab, setActiveTab] = useState<PortfolioTab>("passport");
  const [snapshot, setSnapshot] = useState<PortfolioSnapshot>(INITIAL_SNAPSHOT);
  const [draftProfile, setDraftProfile] = useState<LeaderProfile>(DEFAULT_LEADER_PROFILE);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadPortfolioSnapshot();
    setSnapshot(loaded);
    setDraftProfile(loaded.profile);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const badges = computePortfolioBadges(snapshot);
  const completeness = computeCompleteness(snapshot);

  const breadcrumbs = [
    { title: "Liderzy Jutra", href: "/dashboard" },
    { title: "Paszport i Portfolio", href: "/portfolio" },
  ];

  const handlePrint = () => {
    setActiveTab("passport");
    window.setTimeout(() => {
      window.print();
    }, 80);
  };

  const handleExportMarkdown = () => {
    const markdown = exportPortfolioToMarkdown(snapshot);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `paszport-lidera-jutra-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Pobrano Paszport Lidera (.md) — gotowy do CV lub wniosku o stypendium!");
  };

  const handleCopyLinkedInBio = async () => {
    const bioText = buildLinkedInBioText(snapshot);
    try {
      await navigator.clipboard.writeText(bioText);
      setNotice("Skopiowano bio na LinkedIn do schowka!");
    } catch {
      setNotice("Nie udało się automatycznie skopiować — użyj eksportu Markdown (.md).");
    }
  };

  const handleSaveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const updated: LeaderProfile = {
      ...draftProfile,
      displayName: draftProfile.displayName.trim(),
      schoolOrCity: draftProfile.schoolOrCity.trim(),
      bio: draftProfile.bio.trim(),
      projectLink: draftProfile.projectLink.trim(),
      linkedinUrl: draftProfile.linkedinUrl.trim(),
      githubUrl: draftProfile.githubUrl.trim(),
      updatedAt: new Date().toISOString(),
    };
    writeLeaderProfile(updated);
    setSnapshot((prev) => ({ ...prev, profile: updated }));
    setDraftProfile(updated);
    setNotice("Zapisano Twój profil w Paszporcie Lidera Jutra!");
  };

  return (
    <PageWrapper
      breadcrumbs={breadcrumbs}
      className="min-h-screen bg-[#FAF6FA] print:bg-white print:p-0"
      wrapperClassName="bg-[#FAF6FA] print:bg-white"
    >
      <div className="mx-auto max-w-7xl space-y-6 pb-12 print:max-w-none print:space-y-4 print:pb-0">
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-3 rounded-xl border border-[#6C5CFF]/30 bg-[#2E1C2E] px-4 py-3 text-sm text-white shadow-md print:hidden"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4 shrink-0 text-[#FFA6CC]" />
              {notice}
            </span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs font-semibold text-[#FFA6CC] hover:underline"
            >
              Zamknij
            </button>
          </div>
        )}

        {/* Header & action toolbar */}
        <header className="flex flex-col gap-4 rounded-2xl border border-[#E9DDF0] bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between print:hidden">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#6C5CFF]/10 px-3 py-1 text-xs font-semibold text-[#3C22A9]">
              <Sparkles className="size-3.5" />
              Twój osobisty dowód rozwoju
            </div>
            <h1 className="text-2xl font-bold text-[#2E1C2E] sm:text-3xl">
              Paszport &amp; Portfolio Lidera Jutra
            </h1>
            <p className="text-sm text-[#5D4A62]">
              Agreguje Twoje kompetencje, Karty Motywatorów TeenBond, wyzwania XP i cele
              mentoringowe w jedną kartę do druku i CV.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyLinkedInBio}
              className="gap-1.5 border-[#D8C7E2] normal-case tracking-normal text-[#2E1C2E]"
            >
              <Copy className="size-4 text-[#6C5CFF]" />
              Kopiuj bio na LinkedIn
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportMarkdown}
              className="gap-1.5 border-[#D8C7E2] normal-case tracking-normal text-[#2E1C2E]"
            >
              <Download className="size-4 text-[#6C5CFF]" />
              Eksportuj do CV (.md)
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handlePrint}
              className="gap-1.5 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
            >
              <Printer className="size-4" />
              Drukuj / Zapisz PDF
            </Button>
          </div>
        </header>

        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as PortfolioTab)}
          className="space-y-5"
        >
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl border border-[#E9DDF0] bg-white p-1.5 sm:w-auto print:hidden">
            <TabsTrigger
              value="passport"
              className="gap-2 rounded-lg px-4 py-2 text-sm text-[#5D4A62] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
            >
              <Sparkles className="size-4" />
              Paszport &amp; Certyfikat
            </TabsTrigger>
            <TabsTrigger
              value="certificates"
              className="gap-2 rounded-lg px-4 py-2 text-sm text-[#5D4A62] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
            >
              <Award className="size-4" />
              Certyfikaty Kursów (4)
            </TabsTrigger>
            <TabsTrigger
              value="badges"
              className="gap-2 rounded-lg px-4 py-2 text-sm text-[#5D4A62] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
            >
              <Award className="size-4" />
              Odznaki i Postępy ({badges.filter((b) => b.unlocked).length}/{badges.length})
            </TabsTrigger>
            <TabsTrigger
              value="profile"
              className="gap-2 rounded-lg px-4 py-2 text-sm text-[#5D4A62] data-[state=active]:bg-[#2E1C2E] data-[state=active]:text-white"
            >
              <UserCircle2 className="size-4" />
              Edycja Profilu i Linków
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Passport & Completeness */}
          <TabsContent value="passport" className="space-y-6">
            <LeadershipPassportCard
              snapshot={snapshot}
              onEditProfile={() => setActiveTab("profile")}
            />

            {/* Completeness tracker (hidden when printing certificate) */}
            <Card className="border-[#E9DDF0] bg-white print:hidden">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-lg font-bold text-[#2E1C2E]">
                      Kompletność Paszportu: {completeness.percent}%
                    </CardTitle>
                    <CardDescription className="text-[#5D4A62]">
                      Ukończono {completeness.completedCount} z {completeness.totalCount} kroków
                      budujących silne portfolio młodego lidera.
                    </CardDescription>
                  </div>
                  <span className="rounded-full bg-[#FFA6CC]/25 px-3 py-1 text-xs font-bold text-[#2E1C2E]">
                    {completeness.completedCount}/{completeness.totalCount}
                  </span>
                </div>
                <Progress
                  value={completeness.percent}
                  className="mt-3 h-2.5 bg-[#EFE7F3]"
                  indicatorClassName="bg-[#6C5CFF]"
                />
              </CardHeader>
              <CardContent className="grid gap-2.5 md:grid-cols-2">
                {completeness.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E9DDF0] bg-[#FAF6FA] px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {item.done ? (
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                      ) : (
                        <Circle className="size-4 shrink-0 text-[#B8A6C2]" />
                      )}
                      <span
                        className={
                          item.done
                            ? "text-xs font-medium text-[#4D6B59] line-through"
                            : "text-xs font-medium text-[#2E1C2E]"
                        }
                      >
                        {item.label}
                      </span>
                    </div>
                    {!item.done && item.id === "profile" && (
                      <button
                        type="button"
                        onClick={() => setActiveTab("profile")}
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#6C5CFF] hover:underline"
                      >
                        {item.ctaLabel}
                        <ArrowRight className="size-3" />
                      </button>
                    )}
                    {!item.done && item.id !== "profile" && (
                      <Link
                        to={item.href}
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#6C5CFF] hover:underline"
                      >
                        {item.ctaLabel}
                        <ArrowRight className="size-3" />
                      </Link>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Quick jump cards */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 print:hidden">
              {[
                { label: "Kursy i lekcje", href: "/courses", desc: "Kontynuuj ścieżki edukacyjne" },
                { label: "Mentoring 1:1", href: "/mentoring", desc: "Dziennik celów SMART i mentorzy" },
                { label: "Kompetencje & TeenBond", href: "/future-skills", desc: "Radar, karty i XP" },
                { label: "Focus Lab & Kanwa", href: "/focus-lab", desc: "Sprinty skupienia i pitch" },
              ].map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className="group flex items-center justify-between rounded-xl border border-[#E9DDF0] bg-white p-4 transition-all hover:border-[#6C5CFF] hover:shadow-sm"
                >
                  <div>
                    <p className="text-sm font-bold text-[#2E1C2E] group-hover:text-[#6C5CFF]">
                      {item.label}
                    </p>
                    <p className="text-xs text-[#5D4A62]">{item.desc}</p>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-[#6C5CFF] transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </TabsContent>

          {/* Tab 2: Co-branded Course Certificates Showcase */}
          <TabsContent value="certificates" className="print:hidden">
            <CourseCertificatesShowcase studentName={snapshot.profile.displayName} />
          </TabsContent>

          {/* Tab 3: Badges */}
          <TabsContent value="badges" className="print:hidden">
            <SkillBadgesShowcase badges={badges} />
          </TabsContent>

          {/* Tab 3: Edit Profile & Links */}
          <TabsContent value="profile" className="print:hidden">
            <Card className="border-[#E9DDF0] bg-white">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-[#2E1C2E]">
                  Edycja profilu lidera i linków
                </CardTitle>
                <CardDescription className="text-[#5D4A62]">
                  Dane są zapisywane lokalnie w Twojej przeglądarce i od razu pojawiają się na
                  Paszporcie oraz w eksporcie do CV (.md).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveProfile} className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="pf-name" className="text-xs font-semibold text-[#2E1C2E]">
                      Imię i nazwisko lub pseudonim
                    </Label>
                    <Input
                      id="pf-name"
                      fieldSize="sm"
                      value={draftProfile.displayName}
                      onChange={(e) =>
                        setDraftProfile((prev) => ({ ...prev, displayName: e.target.value }))
                      }
                      placeholder="np. Maja Nowak"
                      className="mt-1 bg-[#FAF6FA]"
                    />
                  </div>
                  <div>
                    <Label htmlFor="pf-city" className="text-xs font-semibold text-[#2E1C2E]">
                      Szkoła / uczelnia / miasto
                    </Label>
                    <Input
                      id="pf-city"
                      fieldSize="sm"
                      value={draftProfile.schoolOrCity}
                      onChange={(e) =>
                        setDraftProfile((prev) => ({ ...prev, schoolOrCity: e.target.value }))
                      }
                      placeholder="np. III LO, Gdańsk"
                      className="mt-1 bg-[#FAF6FA]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="pf-bio" className="text-xs font-semibold text-[#2E1C2E]">
                      Krótkie bio (1–3 zdania)
                    </Label>
                    <Textarea
                      id="pf-bio"
                      value={draftProfile.bio}
                      onChange={(e) =>
                        setDraftProfile((prev) => ({ ...prev, bio: e.target.value }))
                      }
                      placeholder="Opisz czym się zajmujesz, jaki projekt rozwijasz albo czego chcesz się nauczyć..."
                      className="mt-1 bg-[#FAF6FA] text-sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="pf-project" className="text-xs font-semibold text-[#2E1C2E]">
                      Link do projektu / portfolio
                    </Label>
                    <Input
                      id="pf-project"
                      fieldSize="sm"
                      value={draftProfile.projectLink}
                      onChange={(e) =>
                        setDraftProfile((prev) => ({ ...prev, projectLink: e.target.value }))
                      }
                      placeholder="https://..."
                      className="mt-1 bg-[#FAF6FA]"
                    />
                  </div>
                  <div>
                    <Label htmlFor="pf-linkedin" className="text-xs font-semibold text-[#2E1C2E]">
                      Profil LinkedIn
                    </Label>
                    <Input
                      id="pf-linkedin"
                      fieldSize="sm"
                      value={draftProfile.linkedinUrl}
                      onChange={(e) =>
                        setDraftProfile((prev) => ({ ...prev, linkedinUrl: e.target.value }))
                      }
                      placeholder="https://linkedin.com/in/..."
                      className="mt-1 bg-[#FAF6FA]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="pf-github" className="text-xs font-semibold text-[#2E1C2E]">
                      GitHub / Behance / strona koła
                    </Label>
                    <Input
                      id="pf-github"
                      fieldSize="sm"
                      value={draftProfile.githubUrl}
                      onChange={(e) =>
                        setDraftProfile((prev) => ({ ...prev, githubUrl: e.target.value }))
                      }
                      placeholder="https://github.com/..."
                      className="mt-1 bg-[#FAF6FA]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 md:col-span-2">
                    <div className="flex flex-wrap gap-3 text-xs text-[#5D4A62]">
                      {draftProfile.projectLink && (
                        <a
                          href={draftProfile.projectLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#6C5CFF] hover:underline"
                        >
                          Podgląd projektu
                          <ExternalLink className="size-3" />
                        </a>
                      )}
                    </div>
                    <Button
                      type="submit"
                      className="gap-1.5 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
                    >
                      <CheckCircle2 className="size-4" />
                      Zapisz w Paszporcie
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PageWrapper>
  );
}

export { PortfolioPage };
