"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Eye, EyeOff, MessageSquareText, RefreshCw, Search, Star, Trash2 } from "lucide-react";

import { getReviewsForModeration, removeModeratedReview, setReviewVisibility, type ModeratedReview } from "@/lib/api/admin/reviews";
import { showToast } from "@/lib/toast";

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function AdminReviewModeration({ adminId }: { adminId: string }) {
  const [reviews, setReviews] = useState<ModeratedReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [visibility, setVisibility] = useState<"all" | "visible" | "hidden">("all");
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [updatingReviewId, setUpdatingReviewId] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setReviews(await getReviewsForModeration(adminId));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load reviews.");
    } finally {
      setIsLoading(false);
    }
  }, [adminId]);

  useEffect(() => {
    let active = true;
    getReviewsForModeration(adminId)
      .then((data) => { if (active) setReviews(data); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load reviews."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [adminId]);

  const filteredReviews = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return reviews.filter((review) => (visibility === "all" || (visibility === "hidden") === review.isHidden)
      && (!normalized || [review.productName, review.customerName, review.comment, review.sellerId].some((value) => value.toLowerCase().includes(normalized))));
  }, [query, reviews, visibility]);

  const changeVisibility = async (review: ModeratedReview) => {
    const isHidden = !review.isHidden;
    setUpdatingReviewId(review._id);
    setError(null);
    try {
      await setReviewVisibility(adminId, review._id, isHidden);
      setReviews((current) => current.map((item) => item._id === review._id ? { ...item, isHidden } : item));
      showToast(isHidden ? "Review hidden." : "Review is visible again.", "success");
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Could not update review visibility.";
      setError(message);
      showToast(message, "error");
    } finally {
      setUpdatingReviewId(null);
    }
  };

  const removeReview = async (reviewId: string) => {
    setUpdatingReviewId(reviewId);
    setError(null);
    try {
      await removeModeratedReview(adminId, reviewId);
      setReviews((current) => current.filter((review) => review._id !== reviewId));
      setConfirmRemoveId(null);
      showToast("Review removed.", "success");
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Could not remove review.";
      setError(message);
      showToast(message, "error");
    } finally {
      setUpdatingReviewId(null);
    }
  };

  const visibleCount = reviews.filter((review) => !review.isHidden).length;
  const hiddenCount = reviews.length - visibleCount;

  return (
    <section id="review-moderation" aria-labelledby="admin-review-moderation-heading" className="scroll-mt-28 rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Community safety</p><h2 id="admin-review-moderation-heading" className="mt-2 text-xl font-semibold text-[#1d2c27]">Review moderation</h2><p className="mt-1 text-sm text-[#788079]">Hide inappropriate reviews from product pages or permanently remove them.</p></div><label className="relative w-full sm:max-w-xs"><span className="sr-only">Search reviews</span><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#89918b]" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search product, customer, text" className="h-10 w-full rounded-full border border-[#d8ddd8] bg-white pl-9 pr-4 text-sm outline-none focus:border-[#1d2c27]" /></label></div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter reviews by visibility">{(["all", "visible", "hidden"] as const).map((filter) => <button key={filter} type="button" aria-pressed={visibility === filter} onClick={() => setVisibility(filter)} className={`rounded-full border px-3.5 py-2 text-xs font-medium capitalize ${visibility === filter ? "border-[#1d2c27] bg-[#1d2c27] text-white" : "border-[#d8ddd8] bg-white text-[#536057] hover:bg-[#edf0ec]"}`}>{filter === "all" ? `All reviews (${reviews.length})` : `${filter} (${filter === "visible" ? visibleCount : hiddenCount})`}</button>)}</div>

      {error && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4 shrink-0" />{error}</span><button type="button" onClick={() => void loadReviews()} className="inline-flex items-center gap-1 font-medium underline underline-offset-2"><RefreshCw aria-hidden="true" className="size-3.5" />Try again</button></div>}

      {isLoading ? <p className="py-12 text-center text-sm text-[#788079]">Loading reviews…</p> : filteredReviews.length ? <div className="mt-4 space-y-3">{filteredReviews.map((review) => <article key={review._id} className={`rounded-2xl border bg-white p-4 sm:p-5 ${review.isHidden ? "border-[#ead8d5]" : "border-[#e1e4df]"}`}>
        <div className="flex flex-wrap items-start justify-between gap-4"><div className="flex min-w-0 items-start gap-3"><span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#edf0ec] text-[#536057]">{review.productThumbnail ? <span className="size-full bg-cover bg-center" style={{ backgroundImage: `url("${review.productThumbnail}")` }} /> : <MessageSquareText aria-hidden="true" className="size-4" />}</span><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#1d2c27]">{review.productName}</p><p className="mt-0.5 text-xs text-[#788079]">By {review.customerName} · {formatDate(review.createdAt)}</p><p className="mt-1 text-[11px] text-[#89918b]">Seller ID: {review.sellerId || "—"}</p></div></div><div className="flex items-center gap-2">{review.isHidden && <span className="rounded-full bg-[#f7eae7] px-2.5 py-1 text-xs font-medium text-[#9a4b40]">Hidden</span>}<span className="inline-flex items-center gap-1 rounded-full bg-[#f4efe3] px-2.5 py-1 text-xs font-medium text-[#806a37]"><Star aria-hidden="true" className="size-3 fill-current" />{review.rating}/5</span></div></div>
        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-[#3e4942]">{review.comment}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0ec] pt-3"><p className="text-xs text-[#89918b]">Customer ID: {review.customerId || "—"}</p><div className="flex flex-wrap gap-2"><button type="button" disabled={updatingReviewId === review._id} onClick={() => void changeVisibility(review)} className="inline-flex items-center gap-1.5 rounded-full border border-[#d8ddd8] px-3 py-2 text-xs font-medium text-[#1d2c27] hover:bg-[#edf0ec] disabled:opacity-50">{review.isHidden ? <Eye aria-hidden="true" className="size-3.5" /> : <EyeOff aria-hidden="true" className="size-3.5" />}{review.isHidden ? "Show review" : "Hide review"}</button><button type="button" disabled={updatingReviewId === review._id} onClick={() => setConfirmRemoveId(confirmRemoveId === review._id ? null : review._id)} className="inline-flex items-center gap-1.5 rounded-full border border-[#ead8d5] px-3 py-2 text-xs font-medium text-[#9e3f33] hover:bg-[#fff5f3] disabled:opacity-50"><Trash2 aria-hidden="true" className="size-3.5" />Remove</button></div></div>
        {confirmRemoveId === review._id && <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#fff8f6] p-3"><p className="text-xs text-[#775f59]">Permanently remove this review? This can’t be undone.</p><div className="flex gap-2"><button type="button" onClick={() => setConfirmRemoveId(null)} className="rounded-full border border-[#d8ddd8] bg-white px-3 py-2 text-xs font-medium text-[#536057]">Cancel</button><button type="button" disabled={updatingReviewId === review._id} onClick={() => void removeReview(review._id)} className="rounded-full bg-[#a94e42] px-3 py-2 text-xs font-medium text-white disabled:opacity-50">{updatingReviewId === review._id ? "Removing…" : "Remove permanently"}</button></div></div>}
      </article>)}</div> : <div className="mt-4 rounded-2xl border border-dashed border-[#cbd2cc] bg-white px-5 py-10 text-center"><MessageSquareText aria-hidden="true" className="mx-auto size-7 text-[#9aa39c]" /><p className="mt-3 text-sm font-medium text-[#1d2c27]">{reviews.length ? "No reviews match this filter" : "No customer reviews yet"}</p><p className="mt-1 text-sm text-[#788079]">Reviews are collected from customer product pages.</p></div>}
    </section>
  );
}
