import { Link } from "@remix-run/react";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Heart,
  Loader2,
  MapPin,
  MessageCircle,
  Pencil,
  Rocket,
  Sparkles,
  User,
  X,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { getProjectStageLabel } from "~/modules/Projects/projects.data";
import { getTrasaCityBySlug } from "~/modules/Trasa/trasa.data";

import {
  SocialApiError,
  fetchSocialProfile,
  formatSocialDate,
  getBadgeClass,
  getCategoryMeta,
  getEmptySocialProfile,
  updateSocialMeProfile,
} from "../social.api";

import type { SocialProfileDetail } from "../social.api";
import type { FormEvent } from "react";

type SocialProfileSectionProps = {
  userId: string;
  isProfileOwner: boolean;
};

export function SocialProfileSection({ userId, isProfileOwner }: SocialProfileSectionProps) {
  const [detail, setDetail] = useState<SocialProfileDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [lookingFor, setLookingFor] = useState("");
  const [city, setCity] = useState("");
  const [school, setSchool] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const syncFormFromProfile = useCallback((profileData: SocialProfileDetail["profile"]) => {
    setHeadline(profileData.headline ?? "");
    setBio(profileData.bio ?? "");
    setSkillsInput((profileData.skills ?? []).join(", "));
    setLookingFor(profileData.lookingFor ?? "");
    setCity(profileData.city ?? "");
    setSchool(profileData.school ?? "");
  }, []);

  const loadProfile = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchSocialProfile(userId);
      setDetail(data);
      syncFormFromProfile(data.profile ?? getEmptySocialProfile());
    } catch (error) {
      const message =
        error instanceof SocialApiError
          ? error.message
          : "Nie udało się pobrać profilu społecznościowego.";
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, [syncFormFromProfile, userId]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    const parsedSkills = Array.from(
      new Set(
        skillsInput
          .split(",")
          .map((item) => item.trim())
          .filter((item) => item.length > 0),
      ),
    ).slice(0, 15);

    setSaving(true);
    setSaveError(null);
    setSaveSuccess(null);

    try {
      const result = await updateSocialMeProfile({
        headline: headline.trim(),
        bio: bio.trim(),
        skills: parsedSkills,
        lookingFor: lookingFor.trim(),
        city: city.trim(),
        school: school.trim(),
      });
      setDetail((prev) => (prev ? { ...prev, profile: result.profile } : prev));
      syncFormFromProfile(result.profile);
      setIsEditing(false);
      setSaveSuccess("Twój profil społecznościowy został zapisany.");
    } catch (error) {
      const message =
        error instanceof SocialApiError
          ? error.message
          : "Nie udało się zapisać zmian w profilu.";
      setSaveError(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="flex w-full max-w-[720px] items-center justify-center gap-2 rounded-3xl border border-[#E8DCE8] bg-white p-8 text-sm text-[#6B5A73] shadow-sm">
        <Loader2 className="size-4 animate-spin text-[#6C5CFF]" />
        <span>Ładowanie profilu społecznościowego...</span>
      </section>
    );
  }

  if (loadError && !detail) {
    return (
      <section className="w-full max-w-[720px] rounded-3xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
        {loadError}
      </section>
    );
  }

  if (!detail) {
    return null;
  }

  const profile = detail.profile ?? getEmptySocialProfile();
  const hasAnyBioField = Boolean(
    profile.headline ||
      profile.bio ||
      (profile.skills && profile.skills.length > 0) ||
      profile.lookingFor ||
      profile.city ||
      profile.school,
  );

  return (
    <div className="flex w-full max-w-[720px] flex-col gap-5">
      <section className="rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="size-5 text-[#6C5CFF]" />
              <h2 className="text-lg font-extrabold text-[#2E1C2E]">
                Profil społecznościowy (Wizytówka)
              </h2>
            </div>
            <p className="text-xs text-[#6B5A73]">
              Przedstaw się innym młodym liderom, pokaż swoje umiejętności i znajdź ekipę do
              projektów.
            </p>
          </div>

          {isProfileOwner && (
            <Button
              type="button"
              variant={isEditing ? "outline" : "default"}
              size="sm"
              className={
                isEditing
                  ? "gap-1.5 rounded-xl border-[#E2D6E8]"
                  : "gap-1.5 rounded-xl bg-[#2E1C2E] text-white hover:bg-[#412541]"
              }
              onClick={() => {
                if (isEditing) {
                  syncFormFromProfile(profile);
                  setSaveError(null);
                } else {
                  setSaveSuccess(null);
                }
                setIsEditing((prev) => !prev);
              }}
            >
              {isEditing ? (
                <>
                  <X className="size-3.5" />
                  <span>Anuluj</span>
                </>
              ) : (
                <>
                  <Pencil className="size-3.5" />
                  <span>Edytuj profil społecznościowy</span>
                </>
              )}
            </Button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#EDE3F2] bg-[#FAF6FA] p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6B5A73]">
              <Zap className="size-3.5 text-[#6C5CFF]" />
              <span>Aktywność</span>
            </div>
            <p className="mt-1 text-lg font-extrabold text-[#2E1C2E]">
              {detail.activityScore ?? 0} pkt
            </p>
          </div>
          <div className="rounded-2xl border border-[#EDE3F2] bg-[#FAF6FA] p-3">
            <p className="text-[11px] font-semibold text-[#6B5A73]">Posty</p>
            <p className="mt-1 text-lg font-extrabold text-[#2E1C2E]">
              {detail.stats?.postsCount ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-[#EDE3F2] bg-[#FAF6FA] p-3">
            <p className="text-[11px] font-semibold text-[#6B5A73]">Komentarze</p>
            <p className="mt-1 text-lg font-extrabold text-[#2E1C2E]">
              {detail.stats?.commentsCount ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-[#EDE3F2] bg-[#FAF6FA] p-3">
            <p className="text-[11px] font-semibold text-[#6B5A73]">Polecenia</p>
            <p className="mt-1 text-lg font-extrabold text-[#2E1C2E]">
              {detail.stats?.likesReceived ?? 0}
            </p>
          </div>
        </div>

        {detail.badges && detail.badges.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B5A73]">
              Odznaki społecznościowe
            </p>
            <div className="flex flex-wrap gap-2">
              {detail.badges.map((badge) => (
                <span
                  key={badge.id}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${getBadgeClass(badge.id)}`}
                >
                  {badge.id === "co-founder" ? (
                    <Rocket className="size-3.5 text-[#925800]" />
                  ) : (
                    <Award className="size-3.5 text-[#6C5CFF]" />
                  )}
                  <span>{badge.label}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {saveSuccess && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>{saveSuccess}</span>
          </div>
        )}

        {isEditing ? (
          <form onSubmit={(event) => void handleSave(event)} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="social-headline" className="text-xs font-bold text-[#2E1C2E]">
                Nagłówek (np. Uczennica LO | Buduję aplikację eko-edukacyjną)
              </Label>
              <Input
                id="social-headline"
                value={headline}
                onChange={(event) => setHeadline(event.target.value)}
                maxLength={120}
                placeholder="Kim jesteś i nad czym działasz?"
                className="rounded-xl border-[#E2D6E8]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="social-bio" className="text-xs font-bold text-[#2E1C2E]">
                O mnie (Bio)
              </Label>
              <Textarea
                id="social-bio"
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                rows={4}
                maxLength={1200}
                placeholder="Opowiedz o swoich pasjach, projektach, wartościach i celach..."
                className="rounded-xl border-[#E2D6E8]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="social-city" className="text-xs font-bold text-[#2E1C2E]">
                  Miasto
                </Label>
                <Input
                  id="social-city"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  maxLength={80}
                  placeholder="np. Kraków"
                  className="rounded-xl border-[#E2D6E8]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="social-school" className="text-xs font-bold text-[#2E1C2E]">
                  Szkoła
                </Label>
                <Input
                  id="social-school"
                  value={school}
                  onChange={(event) => setSchool(event.target.value)}
                  maxLength={120}
                  placeholder="np. I LO im. B. Nowodworskiego"
                  className="rounded-xl border-[#E2D6E8]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="social-skills" className="text-xs font-bold text-[#2E1C2E]">
                Umiejętności (oddzielone przecinkami)
              </Label>
              <Input
                id="social-skills"
                value={skillsInput}
                onChange={(event) => setSkillsInput(event.target.value)}
                maxLength={300}
                placeholder="np. Pitching, Marketing, Canva, Python, Praca w zespole"
                className="rounded-xl border-[#E2D6E8]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="social-looking-for" className="text-xs font-bold text-[#2E1C2E]">
                Czego szukam
              </Label>
              <Input
                id="social-looking-for"
                value={lookingFor}
                onChange={(event) => setLookingFor(event.target.value)}
                maxLength={220}
                placeholder="np. Szukam osoby od UI/UX do projektu społecznego lub mentora od startupów"
                className="rounded-xl border-[#E2D6E8]"
              />
            </div>

            {saveError && (
              <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{saveError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-xl border-[#E2D6E8]"
                onClick={() => {
                  syncFormFromProfile(profile);
                  setSaveError(null);
                  setIsEditing(false);
                }}
              >
                Anuluj
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={saving}
                className="gap-1.5 rounded-xl bg-[#6C5CFF] font-bold text-white hover:bg-[#5947E6]"
              >
                {saving && <Loader2 className="size-3.5 animate-spin" />}
                <span>{saving ? "Zapisywanie..." : "Zapisz profil"}</span>
              </Button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-4 border-t border-[#F1E8F5] pt-4">
            {!hasAnyBioField && (
              <div className="rounded-2xl border border-dashed border-[#DFD2EA] bg-[#FAF6FA] p-4 text-sm text-[#6B5A73]">
                {isProfileOwner
                  ? "Twój profil społecznościowy czeka na opis! Kliknij „Edytuj profil społecznościowy”, żeby inni poznali Twoje pasje."
                  : "Ta osoba nie uzupełniła jeszcze swojego opisu społecznościowego."}
              </div>
            )}

            {profile.headline && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B5A73]">
                  Nagłówek
                </p>
                <p className="mt-1 text-base font-bold text-[#2E1C2E]">{profile.headline}</p>
              </div>
            )}

            {(profile.city || profile.school) && (
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#4A374C]">
                {profile.city && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5EEF8] px-3 py-1">
                    <MapPin className="size-3.5 text-[#6C5CFF]" />
                    <span>{profile.city}</span>
                  </span>
                )}
                {profile.school && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5EEF8] px-3 py-1">
                    <GraduationCap className="size-3.5 text-[#6C5CFF]" />
                    <span>{profile.school}</span>
                  </span>
                )}
              </div>
            )}

            {profile.bio && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B5A73]">
                  O mnie
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#2E1C2E]">
                  {profile.bio}
                </p>
              </div>
            )}

            {profile.skills && profile.skills.length > 0 && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B5A73]">
                  Umiejętności
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-[#E2D6E8] bg-white px-3 py-1 text-xs font-semibold text-[#2E1C2E]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {profile.lookingFor && (
              <div className="rounded-2xl border border-[#FFC8E0] bg-[#FFF5FA] p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#9E2A63]">
                  Czego szukam
                </p>
                <p className="mt-1 text-sm font-medium text-[#2E1C2E]">{profile.lookingFor}</p>
              </div>
            )}
          </div>
        )}
      </section>

      {!isProfileOwner && detail.trasaBadges && detail.trasaBadges.length > 0 && (
        <section className="rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Award className="size-5 text-[#6C5CFF]" />
            <h3 className="text-base font-extrabold text-[#2E1C2E]">Odznaki z Trasy 2027</h3>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {detail.trasaBadges.map((badge) => {
              const cityInfo = getTrasaCityBySlug(badge.city);
              const cityLabel = cityInfo?.city ?? badge.city;
              return (
                <Link
                  key={badge.city}
                  to={`/wydarzenie/${encodeURIComponent(badge.city)}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#6C5CFF]/30 p-3.5 text-white"
                  style={{
                    background: "linear-gradient(135deg, #2E1C2E 0%, #3A2046 55%, #3C22A9 100%)",
                  }}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#FFA6CC] text-[#2E1C2E]">
                      <MapPin className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#FFA6CC]">
                        Trasa 2027
                      </p>
                      <p className="truncate text-sm font-extrabold">{cityLabel}</p>
                    </div>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-[#FFA6CC]" />
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {detail.projects && detail.projects.length > 0 && (
        <section className="rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Rocket className="size-5 text-[#6C5CFF]" />
              <h3 className="text-base font-extrabold text-[#2E1C2E]">
                Projekty (Co-Founder Match)
              </h3>
            </div>
            <Link
              to="/projekty"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#6C5CFF] hover:underline"
            >
              <span>Zobacz wszystkie</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {detail.projects.map((project) => {
              const total = Math.max(0, project.totalMilestones ?? 0);
              const done = Math.max(0, Math.min(total, project.completedMilestones ?? 0));
              const percent = total > 0 ? Math.round((done / total) * 100) : 0;
              return (
                <Link
                  key={project.id}
                  to="/projekty"
                  className="group space-y-2 rounded-2xl border border-[#ECE2F0] bg-[#FCFAFD] p-4 transition hover:border-[#6C5CFF]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="line-clamp-2 text-sm font-extrabold text-[#2E1C2E] group-hover:text-[#6C5CFF]">
                      {project.title}
                    </p>
                    <span className="shrink-0 rounded-full border border-[#F8DF9D] bg-[#FFF8E7] px-2 py-0.5 text-[10px] font-bold text-[#925800]">
                      {getProjectStageLabel(project.stage)}
                    </span>
                  </div>
                  {project.oneLiner && (
                    <p className="line-clamp-2 text-xs text-[#5E4D66]">{project.oneLiner}</p>
                  )}
                  <p className="text-[11px] font-semibold text-[#6B5A73]">
                    Rola: <span className="text-[#3C22A9]">{project.role}</span>
                  </p>
                  {total > 0 && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-bold text-[#6B5A73]">
                        <span>Kamienie milowe</span>
                        <span>
                          {done}/{total} ({percent}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5DDFB]">
                        <div
                          className="h-full rounded-full bg-[#6C5CFF]"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {detail.createdCourses && detail.createdCourses.length > 0 && (
        <section className="rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <BookOpen className="size-5 text-[#6C5CFF]" />
            <h3 className="text-base font-extrabold text-[#2E1C2E]">
              Stworzone kursy dla społeczności
            </h3>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {detail.createdCourses.map((course) => {
              const targetHref = course.courseId
                ? `/course/${encodeURIComponent(course.courseId)}`
                : "/courses";
              return (
                <Link
                  key={course.submissionId}
                  to={targetHref}
                  className="group flex items-center gap-3 overflow-hidden rounded-2xl border border-[#ECE2F0] bg-[#FCFAFD] p-3 transition hover:border-[#6C5CFF]"
                >
                  {course.coverKey ? (
                    <img
                      src={course.coverKey}
                      alt=""
                      className="size-14 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-[#2E1C2E] text-[#FFA6CC]">
                      <BookOpen className="size-6" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-bold text-[#2E1C2E] group-hover:text-[#6C5CFF]">
                      {course.title}
                    </p>
                    {course.categoryName && (
                      <p className="mt-0.5 truncate text-[11px] font-medium text-[#6B5A73]">
                        {course.categoryName}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="rounded-3xl border border-[#E8DCE8] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <User className="size-5 text-[#6C5CFF]" />
            <h3 className="text-base font-extrabold text-[#2E1C2E]">Ostatnie posty</h3>
          </div>
          <Link
            to="/spolecznosc"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#6C5CFF] hover:underline"
          >
            <span>Przejdź do społeczności</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {detail.recentPosts && detail.recentPosts.length > 0 ? (
          <div className="mt-4 space-y-3">
            {detail.recentPosts.map((post) => {
              const cat = getCategoryMeta(post.category);
              return (
                <article
                  key={post.id}
                  className="rounded-2xl border border-[#EFE6F3] bg-[#FCFAFD] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${cat.badgeClass}`}
                    >
                      {cat.shortLabel}
                    </span>
                    <span className="text-[11px] text-[#7D6C85]">
                      {formatSocialDate(post.createdAt)}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-[#2E1C2E]">
                    {post.content}
                  </p>
                  {post.imageUrl && (
                    <img
                      src={post.imageUrl}
                      alt=""
                      className="mt-2.5 max-h-56 w-full rounded-xl object-cover"
                    />
                  )}
                  <div className="mt-2.5 flex items-center gap-4 text-xs font-semibold text-[#6B5A73]">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="size-3.5" />
                      <span>{post.likesCount ?? 0}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="size-3.5" />
                      <span>{post.commentsCount ?? 0}</span>
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-3 rounded-2xl border border-dashed border-[#DFD2EA] bg-[#FAF6FA] p-5 text-center text-xs text-[#6B5A73]">
            Brak opublikowanych postów.
          </div>
        )}
      </section>
    </div>
  );
}
