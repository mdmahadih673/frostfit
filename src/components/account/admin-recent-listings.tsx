"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Boxes, RefreshCw, Search } from "lucide-react";

import { getAdminProducts } from "@/lib/api/admin/products";
import type { SellerProduct } from "@/lib/api/product/get-seller-products";

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function formatPrice(value: number) {
  return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function AdminRecentListings({ adminId }: { adminId: string }) {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    getAdminProducts(adminId).then((data) => { if (active) setProducts(data); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load recent listings."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [adminId]);

  const recent = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return [...products].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((product) => !normalized || [product.name, product.sellerId, product.status].some((value) => value.toLowerCase().includes(normalized)));
  }, [products, query]);

  const retry = () => {
    setIsLoading(true);
    setError(null);
    getAdminProducts(adminId).then(setProducts).catch((requestError) => setError(requestError instanceof Error ? requestError.message : "Could not load recent listings.")).finally(() => setIsLoading(false));
  };

  return <section aria-labelledby="admin-recent-listings-heading" className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Catalog activity</p><h1 id="admin-recent-listings-heading" className="mt-2 text-2xl font-semibold text-[#1d2c27]">Recent listings</h1><p className="mt-1 text-sm text-[#788079]">Newest products submitted by sellers.</p></div><label className="relative w-full sm:max-w-xs"><span className="sr-only">Search listings</span><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#89918b]" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search product, seller, status" className="h-10 w-full rounded-full border border-[#d8ddd8] bg-white pl-9 pr-4 text-sm outline-none focus:border-[#1d2c27]" /></label></div>
    {error && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4" />{error}</span><button type="button" onClick={retry} className="inline-flex items-center gap-1 underline"><RefreshCw aria-hidden="true" className="size-3.5" />Retry</button></div>}
    {isLoading ? <p className="py-12 text-center text-sm text-[#788079]">Loading listings…</p> : recent.length ? <div className="mt-5 overflow-x-auto rounded-2xl border border-[#e1e4df] bg-white"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-[#edf0ec] text-xs uppercase tracking-wide text-[#788079]"><tr><th className="px-4 py-3 font-medium">Product</th><th className="px-4 py-3 font-medium">Seller</th><th className="px-4 py-3 font-medium">Date added</th><th className="px-4 py-3 font-medium">Stock</th><th className="px-4 py-3 font-medium">Status</th></tr></thead><tbody className="divide-y divide-[#e9ece8]">{recent.map((product) => <tr key={product._id} className="hover:bg-[#fafbf9]"><td className="px-4 py-3"><div className="flex items-center gap-3"><span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#edf0ec] text-[#788079]">{product.images?.thumbnail ? <span aria-hidden="true" className="size-full bg-cover bg-center" style={{ backgroundImage: `url("${product.images.thumbnail}")` }} /> : <Boxes aria-hidden="true" className="size-4" />}</span><span><span className="block max-w-[220px] truncate font-medium text-[#1d2c27]">{product.name}</span><span className="mt-0.5 block text-xs text-[#788079]">{formatPrice(product.pricing?.discountPrice || product.pricing?.price || 0)}</span></span></div></td><td className="max-w-[150px] truncate px-4 py-3 text-xs text-[#536057]">{product.sellerId}</td><td className="whitespace-nowrap px-4 py-3 text-xs text-[#536057]">{formatDate(product.createdAt)}</td><td className="px-4 py-3 text-xs text-[#536057]">{(product.variants ?? []).reduce((sum, variant) => sum + (Number(variant.stock) || 0), 0)}</td><td className="px-4 py-3"><span className="rounded-full bg-[#edf0ec] px-2.5 py-1 text-xs capitalize text-[#536057]">{product.status}</span></td></tr>)}</tbody></table></div> : <div className="mt-5 rounded-2xl border border-dashed border-[#cbd2cc] bg-white px-5 py-10 text-center"><Boxes aria-hidden="true" className="mx-auto size-7 text-[#9aa39c]" /><p className="mt-3 text-sm font-medium text-[#1d2c27]">{products.length ? "No listings match your search" : "No product listings yet"}</p><p className="mt-1 text-sm text-[#788079]">Products will appear here when sellers submit them.</p></div>}
  </section>;
}
