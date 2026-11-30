"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Boxes, Check, CircleCheck, RefreshCw, X } from "lucide-react";

import { getAdminProducts, reviewSellerProduct } from "@/lib/api/admin/products";
import type { SellerProduct } from "@/lib/api/product/get-seller-products";
import { showToast } from "@/lib/toast";

function formatPrice(value: number) {
  return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function AdminPendingProducts({ adminId }: { adminId: string }) {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try { setProducts((await getAdminProducts(adminId)).filter((product) => product.status.toLowerCase() === "pending")); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Could not load pending listings."); }
    finally { setIsLoading(false); }
  }, [adminId]);

  useEffect(() => {
    let active = true;
    getAdminProducts(adminId)
      .then((data) => { if (active) setProducts(data.filter((product) => product.status.toLowerCase() === "pending")); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load pending listings."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [adminId]);

  const review = async (product: SellerProduct, decision: "approved" | "rejected") => {
    if (decision === "rejected" && reason.trim().length < 5) return;
    setReviewingId(product._id);
    setError(null);
    try {
      await reviewSellerProduct(adminId, product._id, decision, reason.trim());
      setProducts((current) => current.filter((item) => item._id !== product._id));
      setRejectingId(null);
      setReason("");
      showToast(`Product ${decision}.`, "success");
    } catch (requestError) { const message = requestError instanceof Error ? requestError.message : "Could not update the product review."; setError(message); showToast(message, "error"); }
    finally { setReviewingId(null); }
  };

  return <section aria-labelledby="admin-pending-products-heading" className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Seller submissions</p><h1 id="admin-pending-products-heading" className="mt-2 text-2xl font-semibold text-[#1d2c27]">Pending product review</h1><p className="mt-1 text-sm text-[#788079]">Approve listings for the storefront or send sellers a clear reason.</p></div><span className="rounded-full bg-[#f4efe3] px-3 py-1.5 text-xs font-medium text-[#806a37]">{isLoading ? "…" : products.length} waiting</span></div>
    {error && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4" />{error}</span><button type="button" onClick={() => void loadProducts()} className="inline-flex items-center gap-1 font-medium underline"><RefreshCw aria-hidden="true" className="size-3.5" />Retry</button></div>}
    {isLoading ? <p className="py-12 text-center text-sm text-[#788079]">Loading pending products…</p> : products.length ? <div className="mt-5 space-y-3">{products.map((product) => <article key={product._id} className="rounded-2xl border border-[#e1e4df] bg-white p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div className="flex min-w-0 gap-4"><span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#edf0ec] text-[#788079]">{product.images?.thumbnail ? <span aria-hidden="true" className="size-full bg-cover bg-center" style={{ backgroundImage: `url("${product.images.thumbnail}")` }} /> : <Boxes aria-hidden="true" className="size-5" />}</span><div className="min-w-0"><h2 className="truncate text-sm font-semibold text-[#1d2c27]">{product.name}</h2><p className="mt-1 text-xs text-[#788079]">{product.brand || "FrostFit"} · {product.categoryId || "Uncategorized"} · Seller {product.sellerId}</p><p className="mt-2 line-clamp-3 text-sm text-[#536057]">{product.description || "No description provided."}</p><p className="mt-2 text-sm font-medium text-[#1d2c27]">{formatPrice(product.pricing?.discountPrice || product.pricing?.price || 0)}</p></div></div><div className="flex shrink-0 gap-2"><button type="button" disabled={reviewingId === product._id} onClick={() => void review(product, "approved")} className="inline-flex items-center gap-1.5 rounded-full bg-[#1d462b] px-3 py-2 text-xs font-medium text-white hover:bg-[#24553a] disabled:opacity-50"><Check aria-hidden="true" className="size-3.5" />Approve</button><button type="button" disabled={reviewingId === product._id} onClick={() => { setRejectingId(rejectingId === product._id ? null : product._id); setReason(""); }} className="inline-flex items-center gap-1.5 rounded-full border border-[#e3d2cf] px-3 py-2 text-xs font-medium text-[#9e3f33] hover:bg-[#fff5f3] disabled:opacity-50"><X aria-hidden="true" className="size-3.5" />Reject</button></div></div>
      {rejectingId === product._id && <div className="mt-4 rounded-xl bg-[#faf7f5] p-4"><label htmlFor={`reject-reason-${product._id}`} className="text-sm font-medium text-[#34201c]">Reason for rejection</label><p className="mt-1 text-xs text-[#775f59]">The seller will see this on the product in My products.</p><textarea id={`reject-reason-${product._id}`} value={reason} onChange={(event) => setReason(event.target.value)} minLength={5} maxLength={500} rows={3} placeholder="Explain what needs to change before listing" className="mt-3 w-full rounded-xl border border-[#e3d2cf] bg-white px-3 py-2 text-sm text-[#34201c] outline-none focus:border-[#a94e42]" /><div className="mt-3 flex justify-end gap-2"><button type="button" onClick={() => { setRejectingId(null); setReason(""); }} className="rounded-full border border-[#d8ddd8] px-3 py-2 text-xs font-medium text-[#536057]">Cancel</button><button type="button" disabled={reviewingId === product._id || reason.trim().length < 5} onClick={() => void review(product, "rejected")} className="rounded-full bg-[#a94e42] px-3 py-2 text-xs font-medium text-white disabled:opacity-50">{reviewingId === product._id ? "Saving…" : "Reject product"}</button></div></div>}
    </article>)}</div> : <div className="mt-5 rounded-2xl border border-dashed border-[#cbd2cc] bg-white px-5 py-12 text-center"><CircleCheck aria-hidden="true" className="mx-auto size-7 text-[#4e795c]" /><p className="mt-3 text-sm font-medium text-[#1d2c27]">All caught up</p><p className="mt-1 text-sm text-[#788079]">There are no products waiting for review.</p></div>}
  </section>;
}
