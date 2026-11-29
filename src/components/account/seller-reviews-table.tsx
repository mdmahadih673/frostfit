"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AlertCircle, MessageSquareText, RefreshCw, Star } from "lucide-react";

import { getSellerReviews, type SellerProductReview, type SellerReviewsSummary } from "@/lib/api/seller/reviews";

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function RatingStars({ rating }: { rating: number }) {
  return <span className="inline-flex items-center gap-0.5 text-[#9b7b3f]" aria-label={`${rating} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, index) => <Star key={index} aria-hidden="true" className={`size-3.5 ${index < rating ? "fill-current" : "text-[#d7dcd6]"}`} />)}
  </span>;
}

export function SellerReviewsTable({ sellerId }: { sellerId: string }) {
  const [summary, setSummary] = useState<SellerReviewsSummary>({ reviews: [], reviewCount: 0, averageRating: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setSummary(await getSellerReviews(sellerId));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load customer reviews.");
    } finally {
      setIsLoading(false);
    }
  }, [sellerId]);

  useEffect(() => {
    let active = true;
    getSellerReviews(sellerId)
      .then((result) => { if (active) setSummary(result); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Unable to load customer reviews."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [sellerId]);

  return <div>
    {error && <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4 shrink-0" />{error}</span><button type="button" onClick={() => void loadReviews()} className="inline-flex items-center gap-1.5 font-medium underline underline-offset-2"><RefreshCw aria-hidden="true" className="size-3.5" />Retry</button></div>}

    <section aria-label="Review summary" className="grid gap-3 sm:grid-cols-2">
      <article className="rounded-2xl border border-[#e1e4df] bg-white p-5"><p className="text-sm text-[#788079]">Average rating</p><div className="mt-3 flex items-center gap-3"><p className="text-3xl font-semibold tracking-[-0.04em] text-[#1d2c27]">{isLoading ? "—" : summary.reviewCount ? summary.averageRating.toFixed(1) : "—"}</p><RatingStars rating={isLoading ? 0 : Math.round(summary.averageRating)} /></div><p className="mt-1 text-xs text-[#89918b]">Across reviews for your products</p></article>
      <article className="rounded-2xl border border-[#e1e4df] bg-white p-5"><p className="text-sm text-[#788079]">Total reviews</p><p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[#1d2c27]">{isLoading ? "—" : summary.reviewCount.toLocaleString()}</p><p className="mt-1 text-xs text-[#89918b]">Customer feedback received</p></article>
    </section>

    <div className="mt-6 flex items-end justify-between gap-4"><div><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Your catalog</p><h2 className="mt-2 text-xl font-semibold text-[#1d2c27]">Customer reviews</h2></div><span className="text-sm text-[#788079]">{isLoading ? "Loading…" : `${summary.reviewCount} ${summary.reviewCount === 1 ? "review" : "reviews"}`}</span></div>

    {isLoading ? <div className="py-14 text-center text-sm text-[#788079]">Loading reviews…</div> : summary.reviews.length ? <div className="mt-4 space-y-3">
      {summary.reviews.map((review: SellerProductReview) => <article key={review._id} className="rounded-2xl border border-[#e1e4df] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#edf0ec] text-[#788079]">{review.productThumbnail ? <span className="size-full bg-cover bg-center" style={{ backgroundImage: `url("${review.productThumbnail}")` }} /> : <MessageSquareText className="size-5" />}</span>
            <div className="min-w-0"><Link href={`/all-products/${encodeURIComponent(review.productId)}`} className="block truncate text-sm font-semibold text-[#1d2c27] hover:underline">{review.productName}</Link><p className="mt-1 text-xs text-[#788079]">Reviewed by {review.customerName} · {formatDate(review.createdAt)}</p></div>
          </div>
          <RatingStars rating={review.rating} />
        </div>
        <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#536057]">{review.comment}</p>
      </article>)}
    </div> : <div className="mt-4 rounded-2xl border border-dashed border-[#cbd2cc] bg-white px-5 py-12 text-center"><MessageSquareText aria-hidden="true" className="mx-auto size-8 text-[#9aa39c]" /><p className="mt-3 text-sm font-medium text-[#1d2c27]">No reviews yet</p><p className="mt-1 text-sm text-[#788079]">Reviews customers leave on your products will appear here.</p></div>}
  </div>;
}
