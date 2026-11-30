"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, Boxes, Check, Pencil, RefreshCw, Search, Star, X } from "lucide-react";

import { getAdminProducts } from "@/lib/api/admin/products";
import { updateAdminCatalogProduct, type AdminCatalogUpdates } from "@/lib/api/admin/catalog";
import type { SellerProduct } from "@/lib/api/product/get-seller-products";
import { showToast } from "@/lib/toast";

const seasons = ["Winter", "Summer", "Autumn", "Spring", "All season"] as const;

function formatPrice(value: number) {
  return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function AdminCatalogManagement({ adminId }: { adminId: string }) {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editing, setEditing] = useState<SellerProduct | null>(null);
  const [categoryId, setCategoryId] = useState("");
  const [season, setSeason] = useState<(typeof seasons)[number]>("Winter");
  const [discountPrice, setDiscountPrice] = useState("0");
  const [saving, setSaving] = useState(false);
  const [updatingFeaturedId, setUpdatingFeaturedId] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try { setProducts(await getAdminProducts(adminId)); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Could not load catalog."); }
    finally { setIsLoading(false); }
  }, [adminId]);

  useEffect(() => {
    let active = true;
    getAdminProducts(adminId).then((data) => { if (active) setProducts(data); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load catalog."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [adminId]);

  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return products.filter((product) => (statusFilter === "all" || product.status.toLowerCase() === statusFilter)
      && (!normalized || [product.name, product.categoryId, product.sellerId, product.status, product.details.season].some((value) => value.toLowerCase().includes(normalized))));
  }, [products, query, statusFilter]);

  const openEditor = (product: SellerProduct) => {
    setEditing(product);
    setCategoryId(product.categoryId);
    setSeason(seasons.includes(product.details.season as (typeof seasons)[number]) ? product.details.season as (typeof seasons)[number] : "All season");
    setDiscountPrice(String(product.pricing.discountPrice || 0));
    setError(null);
    setNotice(null);
  };

  const updateProduct = async (product: SellerProduct, updates: AdminCatalogUpdates) => {
    const updated = await updateAdminCatalogProduct(adminId, product._id, updates);
    setProducts((current) => current.map((item) => item._id === updated._id ? updated : item));
    return updated;
  };

  const saveCatalogDetails = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    const numericDiscount = Number(discountPrice || 0);
    if (!Number.isFinite(numericDiscount) || numericDiscount < 0 || (numericDiscount > 0 && numericDiscount >= editing.pricing.price)) {
      setError("Discount must be lower than the regular price. Enter 0 to remove it.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await updateProduct(editing, { categoryId, season, discountPrice: numericDiscount });
      setNotice("Catalog settings saved.");
      showToast("Catalog settings saved.", "success");
      setEditing(null);
    } catch (requestError) { const message = requestError instanceof Error ? requestError.message : "Could not save catalog settings."; setError(message); showToast(message, "error"); }
    finally { setSaving(false); }
  };

  const toggleFeatured = async (product: SellerProduct) => {
    if (product.status.toLowerCase() !== "active") return;
    setUpdatingFeaturedId(product._id);
    setError(null);
    setNotice(null);
    try {
      await updateProduct(product, { isFeatured: !product.isFeatured });
      setNotice(product.isFeatured ? "Product removed from the homepage featured section." : "Product added to the homepage featured section.");
      showToast(product.isFeatured ? "Product removed from the homepage featured section." : "Product added to the homepage featured section.", "success");
    } catch (requestError) { const message = requestError instanceof Error ? requestError.message : "Could not update featured products."; setError(message); showToast(message, "error"); }
    finally { setUpdatingFeaturedId(null); }
  };

  const featuredCount = products.filter((product) => product.status === "active" && product.isFeatured).length;

  return <section aria-labelledby="admin-catalog-management-heading" className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Storefront controls</p><h1 id="admin-catalog-management-heading" className="mt-2 text-2xl font-semibold text-[#1d2c27]">Catalog management</h1><p className="mt-1 text-sm text-[#788079]">Set product categories, seasons, discount prices, and homepage features.</p></div><span className="rounded-full bg-[#edf0ec] px-3 py-2 text-xs font-medium text-[#536057]">{featuredCount} featured on home</span></div>

    {notice && <p role="status" className="mt-4 rounded-xl border border-[#d6e5d9] bg-[#f1f8f2] px-4 py-3 text-sm text-[#28563a]">{notice}</p>}
    {error && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4 shrink-0" />{error}</span><button type="button" onClick={() => void loadProducts()} className="inline-flex items-center gap-1 font-medium underline"><RefreshCw aria-hidden="true" className="size-3.5" />Reload</button></div>}

    <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><div role="group" aria-label="Filter catalog by status" className="flex flex-wrap gap-2">{["all", "active", "pending", "rejected", "suspended"].map((status) => <button key={status} type="button" aria-pressed={statusFilter === status} onClick={() => setStatusFilter(status)} className={`rounded-full border px-3 py-1.5 text-xs font-medium capitalize ${statusFilter === status ? "border-[#1d2c27] bg-[#1d2c27] text-white" : "border-[#d8ddd8] bg-white text-[#536057] hover:bg-[#edf0ec]"}`}>{status === "all" ? `All (${products.length})` : `${status} (${products.filter((item) => item.status.toLowerCase() === status).length})`}</button>)}</div><label className="relative w-full sm:max-w-xs"><span className="sr-only">Search catalog products</span><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#89918b]" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search product, category, seller" className="h-10 w-full rounded-full border border-[#d8ddd8] bg-white pl-9 pr-4 text-sm outline-none focus:border-[#1d2c27]" /></label></div>

    {isLoading ? <p className="py-12 text-center text-sm text-[#788079]">Loading catalog…</p> : visibleProducts.length ? <div className="mt-4 space-y-3">{visibleProducts.map((product) => <article key={product._id} className="rounded-2xl border border-[#e1e4df] bg-white p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div className="flex min-w-0 items-center gap-3"><span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#edf0ec] text-[#536057]">{product.images.thumbnail ? <span aria-hidden="true" className="size-full bg-cover bg-center" style={{ backgroundImage: `url("${product.images.thumbnail}")` }} /> : <Boxes aria-hidden="true" className="size-5" />}</span><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#1d2c27]">{product.name}</p><p className="mt-1 truncate text-xs text-[#788079]">Seller {product.sellerId} · {product.categoryId || "No category"} · {product.details.season || "No season"}</p><p className="mt-1 text-xs text-[#536057]">{formatPrice(product.pricing.discountPrice || product.pricing.price)}{product.pricing.discountPrice > 0 ? <span className="ml-2 text-[#89918b] line-through">{formatPrice(product.pricing.price)}</span> : null}</p></div></div><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#edf0ec] px-2.5 py-1 text-xs capitalize text-[#536057]">{product.status}</span><button type="button" disabled={product.status.toLowerCase() !== "active" || updatingFeaturedId === product._id} aria-pressed={Boolean(product.isFeatured)} onClick={() => void toggleFeatured(product)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50 ${product.isFeatured ? "border-[#c9b57e] bg-[#fbf6e9] text-[#806a37]" : "border-[#d8ddd8] text-[#536057] hover:bg-[#edf0ec]"}`}><Star aria-hidden="true" className={`size-3.5 ${product.isFeatured ? "fill-current" : ""}`} />{updatingFeaturedId === product._id ? "Saving…" : product.isFeatured ? "Featured" : "Feature on home"}</button><button type="button" onClick={() => openEditor(product)} className="inline-flex items-center gap-1.5 rounded-full border border-[#d8ddd8] px-3 py-2 text-xs font-medium text-[#1d2c27] hover:bg-[#edf0ec]"><Pencil aria-hidden="true" className="size-3.5" />Edit catalog</button></div></div>
      {editing?._id === product._id && <form onSubmit={(event) => void saveCatalogDetails(event)} className="mt-4 border-t border-[#edf0ec] pt-4"><div className="grid gap-3 sm:grid-cols-3"><label className="text-xs font-medium text-[#536057]">Category<input required maxLength={80} value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-[#d8ddd8] bg-white px-3 text-sm outline-none focus:border-[#1d2c27]" /></label><label className="text-xs font-medium text-[#536057]">Season<select value={season} onChange={(event) => setSeason(event.target.value as (typeof seasons)[number])} className="mt-1.5 h-10 w-full rounded-xl border border-[#d8ddd8] bg-white px-3 text-sm outline-none focus:border-[#1d2c27]">{seasons.map((option) => <option key={option}>{option}</option>)}</select></label><label className="text-xs font-medium text-[#536057]">Discount price<input type="number" min="0" max={Math.max(product.pricing.price - 0.01, 0)} step="0.01" value={discountPrice} onChange={(event) => setDiscountPrice(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-[#d8ddd8] bg-white px-3 text-sm outline-none focus:border-[#1d2c27]" /><span className="mt-1 block font-normal text-[#89918b]">Regular price: {formatPrice(product.pricing.price)} · enter 0 to remove discount</span></label></div><div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => setEditing(null)} className="inline-flex items-center gap-1 rounded-full border border-[#d8ddd8] px-3 py-2 text-xs font-medium text-[#536057]"><X aria-hidden="true" className="size-3.5" />Cancel</button><button type="submit" disabled={saving} className="inline-flex items-center gap-1 rounded-full bg-[#1d2c27] px-4 py-2 text-xs font-medium text-white disabled:opacity-50">{saving ? "Saving…" : <><Check aria-hidden="true" className="size-3.5" />Save changes</>}</button></div></form>}
    </article>)}</div> : <div className="mt-4 rounded-2xl border border-dashed border-[#cbd2cc] bg-white px-5 py-12 text-center"><Boxes aria-hidden="true" className="mx-auto size-7 text-[#9aa39c]" /><p className="mt-3 text-sm font-medium text-[#1d2c27]">{products.length ? "No catalog items match this filter" : "No products to manage yet"}</p></div>}
  </section>;
}
