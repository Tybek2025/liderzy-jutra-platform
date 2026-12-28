import { Link, Navigate } from "@remix-run/react";
import { PERMISSIONS } from "@repo/shared";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Lock,
  MapPin,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Unlock,
  X,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { useCurrentUser } from "~/api/queries";
import { PageWrapper } from "~/components/PageWrapper";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { usePermissions } from "~/hooks/usePermissions";
import { ProjectsSwitcher } from "~/modules/Projects/components/ProjectsSwitcher";
import { getTrasaCityBySlug } from "~/modules/Trasa/trasa.data";
import { setPageTitle } from "~/utils/setPageTitle";

import { SocialPostCard } from "./components/SocialPostCard";
import {
  ALLOWED_POST_IMAGE_TYPES,
  MAX_POST_IMAGE_BYTES,
  SOCIAL_BADGE_GUIDE,
  SOCIAL_CATEGORIES,
  SocialApiError,
  createSocialPost,
  fetchSocialMeSummary,
  fetchSocialPosts,
  getFullName,
  getInitials,
} from "./social.api";

import type {
  SocialCategory,
  SocialFeedFilterCategory,
  SocialFeedMode,
  SocialPost,
  SocialSummary,
} from "./social.api";
import type { MetaFunction } from "@remix-run/react";
import type { ChangeEvent, FormEvent } from "react";

const FEATURE_ENABLED = false;

export const meta: MetaFunction = ({ matches }) => setPageTitle(matches, "pages.socialFeed");

const FEED_FILTER_CHIPS: readonly { id: SocialFeedFilterCategory; label: string }[] = [
  { id: "all", label: "Wszystkie" },
  ...SOCIAL_CATEGORIES.map((item) => ({ id: item.id, label: item.shortLabel })),
];

function SocialFeedPageContent() {
  const { data: currentUser } = useCurrentUser();
  const { hasAccess: isAdmin } = usePermissions({
    required: PERMISSIONS.USER_MANAGE,
  });

  const [summary, setSummary] = useState<SocialSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);

  const [feedMode, setFeedMode] = useState<SocialFeedMode>("for_you");
  const [feedCategory, setFeedCategory] = useState<SocialFeedFilterCategory>("all");
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState<string | null>(null);

  const [draftCategory, setDraftCategory] = useState<SocialCategory>("ogolny");
  const [draftContent, setDraftContent] = useState("");
  const [draftImage, setDraftImage] = useState<File | null>(null);
  const [draftImagePreview, setDraftImagePreview] = useState<string | null>(null);
  const [publishPending, setPublishPending] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishSuccess, setPublishSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const data = await fetchSocialMeSummary();
      setSummary(data);
    } catch {
      // Summary card gracefully falls back to currentUser info.
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const loadPosts = useCallback(async () => {
    setPostsLoading(true);
    setPostsError(null);
    try {
      const data = await fetchSocialPosts({
        mode: feedMode,
        category: feedCategory,
        limit: 30,
      });
      setPosts(data.posts ?? []);
    } catch (error) {
      const message =
        error instanceof SocialApiError
          ? error.message
          : "Nie udało się pobrać postów ze społeczności.";
      setPostsError(message);
    } finally {
      setPostsLoading(false);
    }
  }, [feedCategory, feedMode]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  useEffect(() => {
    return () => {
      if (draftImagePreview) {
        URL.revokeObjectURL(draftImagePreview);
      }
    };
  }, [draftImagePreview]);

  const clearSelectedImage = () => {
    if (draftImagePreview) {
      URL.revokeObjectURL(draftImagePreview);
    }
    setDraftImage(null);
    setDraftImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setPublishError(null);

    if (!ALLOWED_POST_IMAGE_TYPES.includes(file.type)) {
      setPublishError("Dozwolone formaty zdjęć to JPEG, PNG lub WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_POST_IMAGE_BYTES) {
      setPublishError("Zdjęcie jest za duże - maksymalny rozmiar to 4 MB.");
      event.target.value = "";
      return;
    }

    if (draftImagePreview) {
      URL.revokeObjectURL(draftImagePreview);
    }
    setDraftImage(file);
    setDraftImagePreview(URL.createObjectURL(file));
  };

  const handlePublishPost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draftContent.trim();

    if (trimmed.length < 3) {
      setPublishError("Treść posta musi mieć co najmniej 3 znaki.");
      return;
    }

    if (publishPending) return;
    setPublishPending(true);
    setPublishError(null);
    setPublishSuccess(null);

    try {
      const result = await createSocialPost({
        content: trimmed,
        category: draftCategory,
        image: draftImage,
      });

      setDraftContent("");
      clearSelectedImage();
      setPublishSuccess("Twój post został opublikowany w społeczności!");

      if (feedCategory === "all" || feedCategory === result.post.category) {
        setPosts((prev) => [result.post, ...prev]);
      }
      void loadSummary();
    } catch (error) {
      const message =
        error instanceof SocialApiError
          ? error.message
          : "Nie udało się opublikować posta. Spróbuj ponownie.";
      setPublishError(message);
    } finally {
      setPublishPending(false);
    }
  };

  const handlePostUpdated = (updated: SocialPost) => {
    setPosts((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  const handlePostDeleted = (postId: string) => {
    setPosts((prev) => prev.filter((item) => item.id !== postId));
    void loadSummary();
  };

  const displayName = getFullName(currentUser?.firstName, currentUser?.lastName);
  const displayInitials = getInitials(currentUser?.firstName, currentUser?.lastName);
  const profileLink = currentUser?.id ? `/profile/${encodeURIComponent(currentUser.id)}` : "/courses";
  const trasaBadges = summary?.trasaBadges ?? [];
  const primaryTrasaBadge = trasaBadges[0];
  const primaryTrasaCityLabel = primaryTrasaBadge
    ? getTrasaCityBySlug(primaryTrasaBadge.city)?.city ?? primaryTrasaBadge.city
    : "";

  const completedCoursesCount = summary?.completedCoursesCount ?? 0;
  const canCreateCourse = Boolean(summary?.canCreateCourse || completedCoursesCount >= 1);

  const renderPostsStream = () => {
    if (postsLoading && posts.length === 0) {
      return (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-3xl border border-[#E8DCE8] bg-white p-6"
            >
              <div className="flex items-center gap-3">
                <div className="size-11 rounded-2xl bg-[#EFE6F3]" />
                <div className="space-y-2">
                  <div className="h-3.5 w-36 rounded bg-[#EFE6F3]" />
                  <div className="h-2.5 w-52 rounded bg-[#F5EEF8]" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="h-3 w-full rounded bg-[#F5EEF8]" />
                <div className="h-3 w-5/6 rounded bg-[#F5EEF8]" />
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (postsError) {
      return (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center">
          <p className="text-sm font-semibold text-rose-800">{postsError}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadPosts()}
            className="mt-3 gap-1.5 rounded-xl border-rose-300 bg-white text-rose-800 hover:bg-rose-100"
          >
            <RefreshCw className="size-3.5" />
            <span>Spróbuj ponownie</span>
          </Button>
        </div>
      );
    }

    if (posts.length === 0) {
      return (
        <div className="rounded-3xl border border-dashed border-[#D9CBE3] bg-white p-10 text-center">
          <Sparkles className="mx-auto size-8 text-[#6C5CFF]" />
          <h3 className="mt-3 text-base font-extrabold text-[#2E1C2E]">
            Brak postów w tej kategorii
          </h3>
          <p className="mt-1 text-xs text-[#6B5A73]">
            Napisz pierwszy wpis i zainspiruj innych uczestników Liderów Jutra!
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {posts.map((post) => (
          <SocialPostCard
            key={post.id}
            post={post}
            currentUserId={currentUser?.id}
            isAdmin={isAdmin}
            onPostUpdated={handlePostUpdated}
            onPostDeleted={handlePostDeleted}
          />
        ))}
      </div>
    );
  };

  return (
    <PageWrapper
      breadcrumbs={[{ title: "Społeczność Liderów Jutra", href: "/spolecznosc" }]}
      wrapperClassName="min-h-full bg-[#FAF6FA]"
      className="mx-auto max-w-7xl space-y-5 pb-12"
    >
      <ProjectsSwitcher active="feed" />

      <header
        className="overflow-hidden rounded-3xl p-5 text-white shadow-lg sm:px-7 sm:py-6"
        style={{
          background: "linear-gradient(135deg, #2E1C2E 0%, #3E2150 55%, #6C5CFF 100%)",
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FFA6CC]">
              <Sparkles className="size-3.5" />
              <span>Społeczność Młodych Liderów</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Społeczność Liderów Jutra
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-[#F0E6F7] sm:text-sm">
              Dziel się projektami, pytaj o feedback, buduj ekipę i zdobywaj większy zasięg dzięki
              aktywności.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              asChild
              size="sm"
              className="gap-1.5 rounded-xl bg-[#FFA6CC] font-bold text-[#2E1C2E] hover:bg-[#ff94c2]"
            >
              <Link to="/stworz-kurs">
                <BookOpen className="size-4" />
                <span>Stwórz kurs</span>
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void loadPosts()}
              disabled={postsLoading}
              className="gap-1.5 rounded-xl border-white/30 bg-white/10 text-white hover:bg-white/20"
            >
              <RefreshCw className={postsLoading ? "size-3.5 animate-spin" : "size-3.5"} />
              <span>Odśwież</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[270px_minmax(0,1fr)_290px] lg:items-start">
        <aside className="space-y-4 lg:sticky lg:top-6">
          <section className="overflow-hidden rounded-3xl border border-[#E8DCE8] bg-white shadow-sm">
            <div
              className="h-16 w-full"
              style={{
                background: "linear-gradient(120deg, #2E1C2E 0%, #6C5CFF 65%, #FFA6CC 100%)",
              }}
            />
            <div className="-mt-9 px-5 pb-5">
              <div className="flex size-16 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-[#2E1C2E] text-lg font-extrabold text-[#FFA6CC] shadow-md">
                {currentUser?.profilePictureUrl ? (
                  <img
                    src={currentUser.profilePictureUrl}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <span>{displayInitials}</span>
                )}
              </div>

              <div className="mt-3">
                <h2 className="text-base font-extrabold text-[#2E1C2E]">{displayName}</h2>
                {summary?.profile?.headline ? (
                  <p className="mt-1 text-xs leading-relaxed text-[#5E4D66]">
                    {summary.profile.headline}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-[#7D6C85]">
                    Dodaj krótki nagłówek i bio, żeby inni wiedzieli nad czym działasz.
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#EDE3F2] bg-[#FAF6FA] px-3.5 py-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5E4D66]">
                  <Zap className="size-4 text-[#6C5CFF]" />
                  <span>Punkty aktywności</span>
                </div>
                <span className="text-sm font-extrabold text-[#2E1C2E]">
                  {summaryLoading ? "…" : `${summary?.activityScore ?? 0} pkt`}
                </span>
              </div>

              {summary?.badges && summary.badges.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {summary.badges.map((badge) => (
                    <span
                      key={badge.id}
                      className="inline-flex items-center gap-1 rounded-full border border-[#D4C7F8] bg-[#F3EFFF] px-2.5 py-0.5 text-[10px] font-bold text-[#3C22A9]"
                    >
                      <Award className="size-3 text-[#6C5CFF]" />
                      <span>{badge.label}</span>
                    </span>
                  ))}
                </div>
              )}

              <Button
                asChild
                variant="outline"
                size="sm"
                className="mt-4 w-full justify-between rounded-xl border-[#E2D6E8] text-xs font-bold text-[#2E1C2E] hover:border-[#6C5CFF] hover:text-[#6C5CFF]"
              >
                <Link to={profileLink}>
                  <span>Edytuj bio i profil</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>
          </section>

          {primaryTrasaBadge && (
            <section
              className="rounded-3xl border border-[#6C5CFF]/30 p-5 text-white shadow-sm"
              style={{
                background: "linear-gradient(135deg, #2E1C2E 0%, #3A2046 58%, #3C22A9 100%)",
              }}
            >
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#FFA6CC]">
                <MapPin className="size-3.5" />
                <span>Twoja Wizytówka Trasy 2027</span>
              </div>
              <p className="mt-1.5 text-sm font-extrabold text-white">
                {primaryTrasaCityLabel}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#E3D5EC]">
                Wygeneruj kwadratową wizytówkę „Będę na Trasie!” i podziel się nią tutaj lub na
                Instagramie.
              </p>
              <Button
                asChild
                size="sm"
                className="mt-3 w-full justify-between rounded-xl bg-[#FFA6CC] text-xs font-bold text-[#2E1C2E] hover:bg-[#ff94c2]"
              >
                <Link to={`/wydarzenie/${encodeURIComponent(primaryTrasaBadge.city)}#wizytowka`}>
                  <span>Otwórz generator</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </section>
          )}
        </aside>

        <section className="min-w-0 space-y-5">
          <form
            onSubmit={(event) => void handlePublishPost(event)}
            className="rounded-3xl border border-[#E8DCE8] bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#2E1C2E]">Napisz post</h2>
              <div className="flex flex-wrap gap-1.5">
                {SOCIAL_CATEGORIES.map((category) => {
                  const selected = draftCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setDraftCategory(category.id)}
                      className={
                        selected
                          ? "rounded-full bg-[#2E1C2E] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm"
                          : "rounded-full border border-[#E6DBE9] bg-[#FAF6FA] px-2.5 py-1 text-[11px] font-semibold text-[#5E4D66] transition hover:border-[#6C5CFF] hover:text-[#2E1C2E]"
                      }
                    >
                      {category.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3">
              <label htmlFor="social-post-composer" className="sr-only">
                Treść nowego posta
              </label>
              <Textarea
                id="social-post-composer"
                value={draftContent}
                onChange={(event) => {
                  setDraftContent(event.target.value);
                  if (publishError) setPublishError(null);
                  if (publishSuccess) setPublishSuccess(null);
                }}
                rows={3}
                maxLength={2000}
                placeholder="Podziel się projektem, przemyśleniem po kursie lub znajdź ekipę..."
                className="min-h-[92px] resize-y rounded-2xl border-[#E2D6E8] bg-[#FCFAFD] text-sm text-[#2E1C2E] focus-visible:ring-[#6C5CFF]"
              />
            </div>

            {draftImagePreview && (
              <div className="relative mt-3 overflow-hidden rounded-2xl border border-[#E2D6E8] bg-[#FAF6FA]">
                <img
                  src={draftImagePreview}
                  alt=""
                  className="max-h-72 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={clearSelectedImage}
                  className="absolute right-2.5 top-2.5 inline-flex size-8 items-center justify-center rounded-full bg-[#2E1C2E]/85 text-white shadow hover:bg-[#2E1C2E]"
                >
                  <X className="size-4" />
                  <span className="sr-only">Usuń załączone zdjęcie</span>
                </button>
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1E8F5] pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  id="social-post-image-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-1.5 rounded-xl border-[#E2D6E8] text-xs font-semibold text-[#4A374C] hover:border-[#6C5CFF] hover:text-[#6C5CFF]"
                >
                  <ImagePlus className="size-4" />
                  <span>Dodaj zdjęcie (max 4 MB)</span>
                </Button>
                <span className="text-[11px] text-[#7D6C85]">
                  {draftContent.length}/2000
                </span>
              </div>

              <Button
                type="submit"
                size="sm"
                disabled={publishPending || draftContent.trim().length === 0}
                className="gap-1.5 rounded-xl bg-[#6C5CFF] px-5 text-xs font-bold text-white shadow-sm hover:bg-[#5947E6]"
              >
                {publishPending && <Loader2 className="size-3.5 animate-spin" />}
                <span>{publishPending ? "Publikowanie..." : "Opublikuj post"}</span>
              </Button>
            </div>

            <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-snug text-[#6B5A73]">
              <ImagePlus className="mt-0.5 size-3.5 shrink-0 text-[#9E2A63]" />
              <span>
                Dodając zdjęcie, potwierdzasz prawo do publikacji wizerunku osób na nim widocznych
                (nie wrzucaj zdjęć bez zgody).
              </span>
            </p>

            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#7D6C85]">
              <ShieldCheck className="size-3.5 shrink-0 text-[#6C5CFF]" />
              <span>
                Filtr bezpieczeństwa chroni społeczność przed wulgaryzmami i nieodpowiednimi
                zdjęciami.
              </span>
            </p>

            {publishError && (
              <div className="mt-3 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{publishError}</span>
              </div>
            )}

            {publishSuccess && (
              <div className="mt-3 flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                <span>{publishSuccess}</span>
              </div>
            )}
          </form>

          <div className="space-y-3 rounded-3xl border border-[#E8DCE8] bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFeedMode("for_you")}
                className={
                  feedMode === "for_you"
                    ? "inline-flex items-center gap-1.5 rounded-xl bg-[#2E1C2E] px-3.5 py-2 text-xs font-bold text-white shadow-sm"
                    : "inline-flex items-center gap-1.5 rounded-xl border border-[#E6DBE9] bg-[#FAF6FA] px-3.5 py-2 text-xs font-semibold text-[#5E4D66] hover:border-[#6C5CFF]"
                }
              >
                <TrendingUp className="size-3.5" />
                <span>Dla Ciebie (Aktywni częściej)</span>
              </button>
              <button
                type="button"
                onClick={() => setFeedMode("latest")}
                className={
                  feedMode === "latest"
                    ? "inline-flex items-center gap-1.5 rounded-xl bg-[#2E1C2E] px-3.5 py-2 text-xs font-bold text-white shadow-sm"
                    : "inline-flex items-center gap-1.5 rounded-xl border border-[#E6DBE9] bg-[#FAF6FA] px-3.5 py-2 text-xs font-semibold text-[#5E4D66] hover:border-[#6C5CFF]"
                }
              >
                <Sparkles className="size-3.5" />
                <span>Najnowsze</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-[#F4ECF7] pt-3">
              {FEED_FILTER_CHIPS.map((chip) => {
                const active = feedCategory === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setFeedCategory(chip.id)}
                    className={
                      active
                        ? "rounded-full bg-[#6C5CFF] px-3 py-1 text-[11px] font-bold text-white"
                        : "rounded-full border border-[#E8DCE8] bg-white px-3 py-1 text-[11px] font-semibold text-[#5E4D66] transition hover:border-[#6C5CFF] hover:text-[#2E1C2E]"
                    }
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {renderPostsStream()}
        </section>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <section className="rounded-3xl border border-[#E8DCE8] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              {canCreateCourse ? (
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Unlock className="size-4" />
                </div>
              ) : (
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F3EFFF] text-[#6C5CFF]">
                  <Lock className="size-4" />
                </div>
              )}
              <h2 className="text-sm font-extrabold text-[#2E1C2E]">Kreator Kursów Ucznia</h2>
            </div>

            {canCreateCourse ? (
              <div className="mt-3 space-y-3">
                <p className="text-xs leading-relaxed text-[#4A374C]">
                  Ukończyłeś/aś już kurs - możesz zaproponować własny mikro-kurs dla całej
                  społeczności Liderów Jutra!
                </p>
                <Button
                  asChild
                  size="sm"
                  className="w-full justify-between rounded-xl bg-[#6C5CFF] text-xs font-bold text-white hover:bg-[#5947E6]"
                >
                  <Link to="/stworz-kurs">
                    <span>Odblokowane! Stwórz własny kurs →</span>
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <p className="text-xs leading-relaxed text-[#5E4D66]">
                  Ukończ 1 kurs, aby tworzyć własne kursy ({completedCoursesCount}/1).
                </p>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFE6F3]">
                  <div
                    className="h-full rounded-full bg-[#6C5CFF]"
                    style={{ width: `${Math.min(100, (completedCoursesCount / 1) * 100)}%` }}
                  />
                </div>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="w-full justify-between rounded-xl border-[#D4C7F8] text-xs font-bold text-[#3C22A9] hover:bg-[#F3EFFF]"
                >
                  <Link to="/stworz-kurs">
                    <span>Zobacz wymagania</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-[#E8DCE8] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Award className="size-4 text-[#6C5CFF]" />
              <h2 className="text-sm font-extrabold text-[#2E1C2E]">
                System Odznak i Zasięgu
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#5E4D66]">
              Aktywność się opłaca! Publikowanie postów, komentowanie, pomaganie innym i kończenie
              kursów daje punkty aktywności i podbija zasięg Twoich wpisów w widoku{" "}
              <strong className="text-[#2E1C2E]">Dla Ciebie</strong>.
            </p>
            <ul className="mt-3 space-y-2">
              {SOCIAL_BADGE_GUIDE.map((item) => {
                const earned = Boolean(summary?.badges?.some((badge) => badge.id === item.id));
                return (
                  <li
                    key={item.id}
                    className={
                      earned
                        ? "rounded-2xl border border-[#D4C7F8] bg-[#F5F2FF] px-3 py-2"
                        : "rounded-2xl border border-[#F1E8F5] bg-[#FCFAFD] px-3 py-2"
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#2E1C2E]">{item.label}</span>
                      {earned && (
                        <span className="rounded-full bg-[#6C5CFF] px-2 py-0.5 text-[9px] font-bold uppercase text-white">
                          Masz
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#6B5A73]">
                      {item.description}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>

          <Link
            to="/discord"
            className="flex items-center justify-between gap-3 rounded-3xl border border-[#E8DCE8] bg-white p-4 shadow-sm transition hover:border-[#6C5CFF]"
          >
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#2E1C2E] text-[#FFA6CC]">
                <MessageSquare className="size-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-[#2E1C2E]">Discord Liderów Jutra</p>
                <p className="text-[11px] text-[#6B5A73]">Cotygodniowe 1h z mentorem</p>
              </div>
            </div>
            <ArrowRight className="size-4 shrink-0 text-[#6C5CFF]" />
          </Link>
        </aside>
      </div>
    </PageWrapper>
  );
}

export default function SocialFeedPage() {
  if (!FEATURE_ENABLED) {
    return <Navigate to="/dashboard" replace />;
  }

  return <SocialFeedPageContent />;
}
