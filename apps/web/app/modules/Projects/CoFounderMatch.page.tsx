import { Link, Navigate } from "@remix-run/react";
import { AlertCircle, CheckCircle2, Plus, RefreshCw, Rocket, ShieldAlert, Sparkles } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useCurrentUser } from "~/api/queries";
import { PageWrapper } from "~/components/PageWrapper";
import { Button } from "~/components/ui/button";
import { SocialApiError } from "~/modules/Social/social.api";
import { setPageTitle } from "~/utils/setPageTitle";

import { CreateProjectModal } from "./components/CreateProjectModal";
import { MyTeamTab } from "./components/MyTeamTab";
import { ProjectCatalogCard } from "./components/ProjectCatalogCard";
import { ProjectsSwitcher } from "./components/ProjectsSwitcher";
import { ProjectSwipeCard } from "./components/ProjectSwipeCard";
import { fetchProjects } from "./projects.api";
import {
  PROJECT_HOURS,
  PROJECT_LEGAL_BANNER,
  PROJECT_MODES,
  PROJECT_ROLES,
  PROJECT_TYPES,
} from "./projects.data";

import type { CofounderProject, ProjectApplication, ProjectFilters } from "./projects.api";
import type { MetaFunction } from "@remix-run/react";

const FEATURE_ENABLED = false;

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.coFounderMatch");

type TabId = "match" | "catalog" | "team";

const TABS: readonly { id: TabId; label: string }[] = [
  { id: "match", label: "Szybki Match" },
  { id: "catalog", label: "Katalog projektów" },
  { id: "team", label: "Moja ekipa i zgłoszenia" },
];

const SELECT_CLASS =
  "h-10 w-full rounded-xl border border-[#E2D6E8] bg-white px-3 text-xs font-semibold text-[#2E1C2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C5CFF]";

const DEFAULT_FILTERS: ProjectFilters = { role: "all", type: "all", mode: "all", city: "all" };

function CoFounderMatchPageContent() {
  const { data: currentUser } = useCurrentUser();
  const currentUserId = currentUser?.id;

  const [activeTab, setActiveTab] = useState<TabId>("match");
  const [createOpen, setCreateOpen] = useState(false);

  const [filters, setFilters] = useState<ProjectFilters>(DEFAULT_FILTERS);
  const [hoursFilter, setHoursFilter] = useState("all");
  const [projects, setProjects] = useState<CofounderProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [teamRefreshKey, setTeamRefreshKey] = useState(0);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchProjects(filters);
      setProjects(data.projects ?? []);
    } catch (error) {
      setLoadError(
        error instanceof SocialApiError ? error.message : "Nie udało się pobrać listy projektów.",
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const isOwn = useCallback(
    (project: CofounderProject) => Boolean(currentUserId && project.ownerId === currentUserId),
    [currentUserId],
  );

  const swipeQueue = useMemo(
    () =>
      projects.filter(
        (project) =>
          !skippedIds.includes(project.id) && !project.myApplication && !isOwn(project),
      ),
    [projects, skippedIds, isOwn],
  );

  const catalogProjects = useMemo(
    () =>
      hoursFilter === "all"
        ? projects
        : projects.filter((project) => project.hoursPerWeek === hoursFilter),
    [projects, hoursFilter],
  );

  const handleApplied = (projectId: string, application: ProjectApplication) => {
    setProjects((prev) =>
      prev.map((project) =>
        project.id === projectId ? { ...project, myApplication: application } : project,
      ),
    );
    setNotice("Zgłoszenie wysłane! Autor projektu zdecyduje o dołączeniu do ekipy.");
    setTeamRefreshKey((value) => value + 1);
  };

  const handleReported = (projectId: string, autoHidden: boolean) => {
    if (autoHidden) {
      setProjects((prev) => prev.filter((project) => project.id !== projectId));
    }
    setNotice("Dziękujemy za zgłoszenie - moderacja sprawdzi projekt.");
  };

  const handleCreated = (project: CofounderProject) => {
    setProjects((prev) => [project, ...prev]);
    setNotice("Twój projekt został opublikowany! Zgłoszenia znajdziesz w „Moja ekipa i zgłoszenia”.");
    setTeamRefreshKey((value) => value + 1);
    setActiveTab("team");
  };

  const updateFilter = (key: keyof ProjectFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const renderMatchTab = () => {
    if (loading && projects.length === 0) {
      return (
        <div className="h-96 animate-pulse rounded-3xl border border-[#E8DCE8] bg-white" />
      );
    }
    if (loadError) {
      return renderLoadError();
    }
    const current = swipeQueue[0];
    if (!current) {
      return (
        <div className="rounded-3xl border border-dashed border-[#D9CBE3] bg-white p-10 text-center">
          <Sparkles className="mx-auto size-8 text-[#6C5CFF]" />
          <h3 className="mt-3 text-base font-extrabold text-[#2E1C2E]">
            To już wszystkie projekty na dziś
          </h3>
          <p className="mt-1 text-xs text-[#6B5A73]">
            Zajrzyj do katalogu albo dodaj własny projekt i zbuduj ekipę.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {skippedIds.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSkippedIds([])}
                className="rounded-xl"
              >
                Pokaż pominięte
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={() => setCreateOpen(true)}
              className="gap-1.5 rounded-xl bg-[#6C5CFF] text-white hover:bg-[#5947E6]"
            >
              <Plus className="size-4" />
              <span>Dodaj swój projekt</span>
            </Button>
          </div>
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-2xl">
        <ProjectSwipeCard
          key={current.id}
          project={current}
          remaining={swipeQueue.length}
          onSkip={() => setSkippedIds((prev) => [...prev, current.id])}
          onApplied={handleApplied}
        />
      </div>
    );
  };

  function renderLoadError() {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-sm font-semibold text-rose-800">{loadError}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadProjects()}
          className="mt-3 gap-1.5 rounded-xl border-rose-300 bg-white text-rose-800"
        >
          <RefreshCw className="size-3.5" />
          <span>Spróbuj ponownie</span>
        </Button>
      </div>
    );
  }

  const renderCatalogTab = () => (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-3xl border border-[#E8DCE8] bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1">
          <label htmlFor="filter-role" className="block text-[11px] font-bold text-[#6B5A73]">
            Rola
          </label>
          <select
            id="filter-role"
            value={filters.role}
            onChange={(event) => updateFilter("role", event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="all">Wszystkie role</option>
            {PROJECT_ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="filter-type" className="block text-[11px] font-bold text-[#6B5A73]">
            Typ projektu
          </label>
          <select
            id="filter-type"
            value={filters.type}
            onChange={(event) => updateFilter("type", event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="all">Wszystkie typy</option>
            {PROJECT_TYPES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="filter-mode" className="block text-[11px] font-bold text-[#6B5A73]">
            Tryb
          </label>
          <select
            id="filter-mode"
            value={filters.mode}
            onChange={(event) => updateFilter("mode", event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="all">Wszystkie</option>
            {PROJECT_MODES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="filter-hours" className="block text-[11px] font-bold text-[#6B5A73]">
            Czas w tygodniu
          </label>
          <select
            id="filter-hours"
            value={hoursFilter}
            onChange={(event) => setHoursFilter(event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="all">Dowolny</option>
            {PROJECT_HOURS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loadError && renderLoadError()}

      {loading && projects.length === 0 && !loadError && (
        <div className="h-48 animate-pulse rounded-3xl border border-[#E8DCE8] bg-white" />
      )}

      {!loading && !loadError && catalogProjects.length === 0 && (
        <div className="rounded-3xl border border-dashed border-[#D9CBE3] bg-white p-10 text-center text-sm text-[#6B5A73]">
          Brak projektów dla wybranych filtrów. Zmień filtry albo dodaj własny projekt.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {catalogProjects.map((project) => (
          <ProjectCatalogCard
            key={project.id}
            project={project}
            isOwn={isOwn(project)}
            onApplied={handleApplied}
            onReported={handleReported}
          />
        ))}
      </div>
    </div>
  );

  const renderActiveTab = () => {
    if (activeTab === "match") return renderMatchTab();
    if (activeTab === "catalog") return renderCatalogTab();
    return <MyTeamTab currentUserId={currentUserId} refreshKey={teamRefreshKey} />;
  };

  return (
    <PageWrapper
      breadcrumbs={[
        { title: "Społeczność Liderów Jutra", href: "/spolecznosc" },
        { title: "Co-Founder Match", href: "/projekty" },
      ]}
      wrapperClassName="min-h-full bg-[#FAF6FA]"
      className="mx-auto max-w-6xl space-y-5 pb-12"
    >
      <ProjectsSwitcher active="projects" />

      <header
        className="overflow-hidden rounded-3xl p-5 text-white shadow-lg sm:px-7 sm:py-6"
        style={{ background: "linear-gradient(135deg, #2E1C2E 0%, #3A2046 55%, #3C22A9 100%)" }}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FFA6CC]">
              <Rocket className="size-3.5" />
              <span>Giełda mikro-projektów edukacyjnych</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Co-Founder Match - Znajdź ekipę do projektu
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-[#F0E6F7] sm:text-sm">
              Łącz się w bezpłatne, edukacyjne zespoły projektowe (Zwolnieni z Teorii, startupy,
              prototypy AI, akcje społeczne)
            </p>
          </div>
          <Button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="shrink-0 gap-1.5 rounded-xl bg-[#FFA6CC] font-extrabold text-[#2E1C2E] hover:bg-[#ff94c2]"
          >
            <Plus className="size-4" />
            <span>Dodaj swój projekt</span>
          </Button>
        </div>
      </header>

      <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-[11px] font-medium leading-relaxed text-amber-900">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600" />
        <p>
          {PROJECT_LEGAL_BANNER}{" "}
          <Link to="/legal/regulamin" className="font-bold underline">
            Regulamin
          </Link>
        </p>
      </div>

      {notice && (
        <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {loadError && activeTab === "team" && (
        <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      <div role="tablist" className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`cofounder-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="cofounder-tabpanel"
              onClick={() => setActiveTab(tab.id)}
              className={
                selected
                  ? "min-h-[40px] rounded-xl bg-[#6C5CFF] px-4 py-2 text-xs font-bold text-white shadow-sm sm:text-sm"
                  : "min-h-[40px] rounded-xl border border-[#E6DBE9] bg-white px-4 py-2 text-xs font-semibold text-[#5E4D66] transition hover:border-[#6C5CFF] sm:text-sm"
              }
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        id="cofounder-tabpanel"
        role="tabpanel"
        aria-labelledby={`cofounder-tab-${activeTab}`}
      >
        {renderActiveTab()}
      </div>

      <CreateProjectModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={handleCreated}
      />
    </PageWrapper>
  );
}

export default function CoFounderMatchPage() {
  if (!FEATURE_ENABLED) {
    return <Navigate to="/dashboard" replace />;
  }

  return <CoFounderMatchPageContent />;
}
