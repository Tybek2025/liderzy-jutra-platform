import { Link } from "@remix-run/react";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Flag,
  Heart,
  Loader2,
  MapPin,
  MessageCircle,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";

import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { getTrasaCityBySlug } from "~/modules/Trasa/trasa.data";

import {
  SOCIAL_REPORT_REASONS,
  SocialApiError,
  createSocialPostComment,
  deleteSocialPost,
  fetchSocialPostComments,
  formatSocialDate,
  getCategoryMeta,
  getFullName,
  getInitials,
  reportSocialPost,
  toggleSocialPostLike,
} from "../social.api";

import type { SocialComment, SocialPost } from "../social.api";
import type { FormEvent } from "react";

type SocialPostCardProps = {
  post: SocialPost;
  currentUserId?: string;
  isAdmin?: boolean;
  onPostUpdated: (updated: SocialPost) => void;
  onPostDeleted: (postId: string) => void;
};

export function SocialPostCard({
  post,
  currentUserId,
  isAdmin = false,
  onPostUpdated,
  onPostDeleted,
}: SocialPostCardProps) {
  const [likePending, setLikePending] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [comments, setComments] = useState<SocialComment[]>([]);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentPending, setCommentPending] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  const [reportMenuOpen, setReportMenuOpen] = useState(false);
  const [reportPending, setReportPending] = useState(false);
  const [reportFeedback, setReportFeedback] = useState<string | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletePending, setDeletePending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const authorName = getFullName(post.author.firstName, post.author.lastName);
  const authorInitials = getInitials(post.author.firstName, post.author.lastName);
  const categoryMeta = getCategoryMeta(post.category);
  const canDelete = Boolean(isAdmin || (currentUserId && currentUserId === post.authorId));
  const wizytowkaInfo = post.wizytowkaCity ? getTrasaCityBySlug(post.wizytowkaCity) : undefined;
  const wizytowkaCityLabel = wizytowkaInfo?.city ?? post.wizytowkaCity ?? "";

  const handleToggleLike = async () => {
    if (likePending) return;
    setLikePending(true);
    setActionError(null);

    try {
      const result = await toggleSocialPostLike(post.id);
      onPostUpdated({
        ...post,
        likedByMe: result.liked,
        likesCount: result.likesCount,
      });
    } catch (error) {
      const message =
        error instanceof SocialApiError ? error.message : "Nie udało się polubić posta.";
      setActionError(message);
    } finally {
      setLikePending(false);
    }
  };

  const handleToggleComments = async () => {
    const nextOpen = !commentsOpen;
    setCommentsOpen(nextOpen);
    setReportMenuOpen(false);

    if (nextOpen && !commentsLoaded) {
      setCommentsLoading(true);
      setCommentError(null);
      try {
        const result = await fetchSocialPostComments(post.id);
        setComments(result.comments ?? []);
        setCommentsLoaded(true);
      } catch (error) {
        const message =
          error instanceof SocialApiError ? error.message : "Nie udało się pobrać komentarzy.";
        setCommentError(message);
      } finally {
        setCommentsLoading(false);
      }
    }
  };

  const handleSubmitComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed || commentPending) return;

    setCommentPending(true);
    setCommentError(null);

    try {
      const result = await createSocialPostComment(post.id, trimmed);
      setComments((prev) => [...prev, result.comment]);
      setCommentsLoaded(true);
      setCommentText("");
      onPostUpdated({
        ...post,
        commentsCount: (post.commentsCount ?? 0) + 1,
      });
    } catch (error) {
      const message =
        error instanceof SocialApiError
          ? error.message
          : "Nie udało się dodać komentarza. Sprawdź treść i spróbuj ponownie.";
      setCommentError(message);
    } finally {
      setCommentPending(false);
    }
  };

  const handleReport = async (reason: string) => {
    if (reportPending) return;
    setReportPending(true);
    setReportError(null);
    setReportFeedback(null);

    try {
      const result = await reportSocialPost(post.id, reason);
      setReportMenuOpen(false);
      if (result.autoHidden) {
        setReportFeedback(
          "Zgłoszenie przyjęte. Post został tymczasowo ukryty i trafił do moderacji.",
        );
      } else {
        setReportFeedback("Dziękujemy — zgłoszenie trafiło do moderatorów społeczności.");
      }
    } catch (error) {
      const message =
        error instanceof SocialApiError ? error.message : "Nie udało się wysłać zgłoszenia.";
      setReportError(message);
    } finally {
      setReportPending(false);
    }
  };

  const handleDelete = async () => {
    if (deletePending) return;
    setDeletePending(true);
    setActionError(null);

    try {
      await deleteSocialPost(post.id);
      onPostDeleted(post.id);
    } catch (error) {
      const message =
        error instanceof SocialApiError ? error.message : "Nie udało się usunąć posta.";
      setActionError(message);
      setDeletePending(false);
    }
  };

  const renderCommentsList = () => {
    if (commentsLoading) {
      return (
        <div className="flex items-center gap-2 py-3 text-xs text-[#6B5A73]">
          <Loader2 className="size-3.5 animate-spin" />
          <span>Ładowanie komentarzy...</span>
        </div>
      );
    }

    if (comments.length === 0) {
      return (
        <p className="py-2 text-xs text-[#7D6C85]">
          Nie ma jeszcze komentarzy. Bądź pierwszą osobą, która zabierze głos!
        </p>
      );
    }

    return (
      <div className="space-y-2.5">
        {comments.map((comment) => {
          const commenterName = getFullName(comment.author.firstName, comment.author.lastName);
          const commenterInitials = getInitials(comment.author.firstName, comment.author.lastName);
          return (
            <div
              key={comment.id}
              className="flex items-start gap-2.5 rounded-2xl border border-[#EFE6F3] bg-white p-3"
            >
              <Link
                to={`/profile/${encodeURIComponent(comment.authorId)}`}
                className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#2E1C2E] text-xs font-bold text-[#FFA6CC]"
              >
                {comment.author.avatarUrl ? (
                  <img
                    src={comment.author.avatarUrl}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <span>{commenterInitials}</span>
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    to={`/profile/${encodeURIComponent(comment.authorId)}`}
                    className="truncate text-xs font-bold text-[#2E1C2E] hover:text-[#6C5CFF]"
                  >
                    {commenterName}
                  </Link>
                  <span className="text-[11px] text-[#7D6C85]">
                    {formatSocialDate(comment.createdAt)}
                  </span>
                </div>
                {comment.author.headline && (
                  <p className="truncate text-[11px] text-[#6B5A73]">{comment.author.headline}</p>
                )}
                <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-relaxed text-[#2E1C2E]">
                  {comment.content}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const likeButtonClass = post.likedByMe
    ? "flex items-center gap-1.5 rounded-xl bg-[#FFA6CC]/30 px-3 py-2 text-xs font-bold text-[#8E1E57] transition hover:bg-[#FFA6CC]/45"
    : "flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#5E4D66] transition hover:bg-[#F5EEF8] hover:text-[#2E1C2E]";

  return (
    <article className="overflow-hidden rounded-3xl border border-[#E8DCE8] bg-white shadow-sm transition hover:border-[#D3C4F5]">
      <div className="p-5 sm:p-6">
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <Link
              to={`/profile/${encodeURIComponent(post.authorId)}`}
              className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#2E1C2E] via-[#4A2563] to-[#6C5CFF] text-sm font-extrabold text-[#FFA6CC] shadow-sm transition hover:opacity-95"
            >
              {post.author.avatarUrl ? (
                <img
                  src={post.author.avatarUrl}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                <span>{authorInitials}</span>
              )}
            </Link>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <Link
                  to={`/profile/${encodeURIComponent(post.authorId)}`}
                  className="truncate text-sm font-extrabold text-[#2E1C2E] hover:text-[#6C5CFF]"
                >
                  {authorName}
                </Link>
                <span className="text-[11px] font-medium text-[#7D6C85]">
                  · {formatSocialDate(post.createdAt)}
                </span>
              </div>

              {post.author.headline && (
                <p className="mt-0.5 line-clamp-1 text-xs font-medium text-[#5E4D66]">
                  {post.author.headline}
                </p>
              )}

              {post.author.badges && post.author.badges.length > 0 && (
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {post.author.badges.slice(0, 3).map((badge) => (
                    <span
                      key={badge.id}
                      className="inline-flex items-center gap-1 rounded-full bg-[#2E1C2E]/5 px-2 py-0.5 text-[10px] font-bold text-[#3C22A9]"
                    >
                      <Award className="size-3 text-[#6C5CFF]" />
                      {badge.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${categoryMeta.badgeClass}`}
            >
              {categoryMeta.shortLabel}
            </span>
          </div>
        </header>

        <div className="mt-4 space-y-3">
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[#2E1C2E] sm:text-[15px]">
            {post.content}
          </p>

          {post.wizytowkaCity && (
            <Link
              to={`/wydarzenie/${encodeURIComponent(post.wizytowkaCity)}#wizytowka`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#6C5CFF]/30 bg-[#F4F1FF] px-3 py-1 text-xs font-semibold text-[#3C22A9] transition hover:bg-[#EAE4FF]"
            >
              <MapPin className="size-3.5 text-[#6C5CFF]" />
              <span>Wizytówka Trasy 2027 · {wizytowkaCityLabel}</span>
            </Link>
          )}

          {post.imageUrl && (
            <div className="overflow-hidden rounded-2xl border border-[#ECE2F0] bg-[#FAF6FA]">
              <img
                src={post.imageUrl}
                alt=""
                loading="lazy"
                className="max-h-[480px] w-full object-cover"
              />
            </div>
          )}
        </div>

        {actionError && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {reportFeedback && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
            <span>{reportFeedback}</span>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1E8F5] pt-3">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => void handleToggleLike()}
              disabled={likePending}
              className={likeButtonClass}
            >
              <Heart
                className={post.likedByMe ? "size-4 fill-[#D63384] text-[#D63384]" : "size-4"}
              />
              <span>Poleć</span>
              <span className="rounded-full bg-black/5 px-1.5 py-0.5 text-[11px] font-bold">
                {post.likesCount ?? 0}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleToggleComments()}
              className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#5E4D66] transition hover:bg-[#F5EEF8] hover:text-[#2E1C2E]"
            >
              <MessageCircle className="size-4" />
              <span>Komentarze</span>
              <span className="rounded-full bg-black/5 px-1.5 py-0.5 text-[11px] font-bold">
                {post.commentsCount ?? 0}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setReportMenuOpen((prev) => !prev);
                setConfirmDeleteOpen(false);
                setReportError(null);
              }}
              className="flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#7D6C85] transition hover:bg-[#FFF0F6] hover:text-[#9E2A63]"
            >
              <Flag className="size-3.5" />
              <span>Zgłoś</span>
            </button>

            {canDelete && !confirmDeleteOpen && (
              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteOpen(true);
                  setReportMenuOpen(false);
                }}
                className="flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#7D6C85] transition hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="size-3.5" />
                <span>Usuń</span>
              </button>
            )}
          </div>
        </div>

        {confirmDeleteOpen && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-rose-50/70 px-3.5 py-2.5">
            <span className="text-xs font-semibold text-rose-900">
              Czy na pewno chcesz usunąć ten post?
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 rounded-xl px-3 text-xs"
                onClick={() => setConfirmDeleteOpen(false)}
                disabled={deletePending}
              >
                Anuluj
              </Button>
              <Button
                type="button"
                size="sm"
                className="h-8 rounded-xl bg-rose-600 px-3 text-xs text-white hover:bg-rose-700"
                onClick={() => void handleDelete()}
                disabled={deletePending}
              >
                {deletePending ? "Usuwanie..." : "Potwierdź usunięcie"}
              </Button>
            </div>
          </div>
        )}

        {reportMenuOpen && (
          <div className="mt-3 rounded-2xl border border-[#FFC8E0] bg-[#FFF7FB] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#2E1C2E]">Wybierz powód zgłoszenia posta:</p>
              <button
                type="button"
                onClick={() => setReportMenuOpen(false)}
                className="rounded-lg p-1 text-[#7D6C85] hover:bg-white hover:text-[#2E1C2E]"
              >
                <X className="size-3.5" />
                <span className="sr-only">Zamknij menu zgłoszeń</span>
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SOCIAL_REPORT_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  disabled={reportPending}
                  onClick={() => void handleReport(reason)}
                  className="rounded-full border border-[#F3B4D1] bg-white px-3 py-1.5 text-xs font-semibold text-[#8E1E57] transition hover:bg-[#8E1E57] hover:text-white disabled:opacity-60"
                >
                  {reason}
                </button>
              ))}
            </div>
            {reportError && (
              <p className="mt-2 text-xs font-medium text-rose-700">{reportError}</p>
            )}
          </div>
        )}
      </div>

      {commentsOpen && (
        <div className="space-y-3 border-t border-[#EFE6F3] bg-[#FAF6FA] px-5 py-4 sm:px-6">
          {renderCommentsList()}

          <form onSubmit={(event) => void handleSubmitComment(event)} className="space-y-2 pt-1">
            <label htmlFor={`comment-${post.id}`} className="sr-only">
              Treść komentarza
            </label>
            <div className="flex items-start gap-2">
              <Textarea
                id={`comment-${post.id}`}
                value={commentText}
                onChange={(event) => {
                  setCommentText(event.target.value);
                  if (commentError) setCommentError(null);
                }}
                placeholder="Dodaj merytoryczny komentarz, pytanie lub wsparcie..."
                rows={2}
                maxLength={1000}
                className="min-h-[60px] resize-none rounded-2xl border-[#E2D6E8] bg-white text-xs text-[#2E1C2E] focus-visible:ring-[#6C5CFF]"
              />
              <Button
                type="submit"
                size="sm"
                disabled={commentPending || commentText.trim().length === 0}
                className="mt-0.5 shrink-0 gap-1.5 rounded-2xl bg-[#6C5CFF] px-3.5 text-xs font-bold text-white hover:bg-[#5947E6]"
              >
                {commentPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Send className="size-3.5" />
                )}
                <span>Wyślij</span>
              </Button>
            </div>

            {commentError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                <span>{commentError}</span>
              </div>
            )}
          </form>
        </div>
      )}
    </article>
  );
}
