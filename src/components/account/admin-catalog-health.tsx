"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Boxes, CircleCheck, Clock3, PackageSearch, RefreshCw } from "lucide-react";

import { getAdminProducts } from "@/lib/api/admin/products";
import type { SellerProduct } from "@/lib/api/product/get-seller-products";

export function AdminCatalogHealth({ adminId }: { adminId: string }) {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getAdminProducts(adminId).then((data) => { if (active) setProducts(data); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load catalog status."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [adminId]);

  const counts = [
    { label: "Active", status: "active", icon: CircleCheck, color: "bg-[#496b59]" },
    { label: "Pending", status: "pending", icon: Clock3, color: "bg-[#c7a967]" },
    { label: "Rejected", status: "rejected", icon: AlertCircle, color: "bg-[#a94e42]" },
    { label: "Suspended", status: "suspended", icon: PackageSearch, color: "bg-[#89918b]" },
  ].map((item) => ({ ...item, count: products.filter((product) => product.status.toLowerCase() === item.status).length }));
  const stockCount = products.reduce((sum, product) => sum + (product.variants ?? []).reduce((total, variant) => total + (Number(variant.stock) || 0), 0), 0);

  return <section aria-labelledby="admin-catalog-health-heading" className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7"><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Catalog oversight</p><h1 id="admin-catalog-health-heading" className="mt-2 text-2xl font-semibold text-[#1d2c27]">Catalog health</h1><p className="mt-1 text-sm text-[#788079]">Product approval state and inventory across seller stores.</p>
    {error && <div role="alert" className="mt-4 flex items-center gap-2 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><AlertCircle aria-hidden="true" className="size-4" />{error}<button type="button" onClick={() => { setIsLoading(true); setError(null); getAdminProducts(adminId).then(setProducts).catch((err) => setError(err instanceof Error ? err.message : "Could not load catalog status.")).finally(() => setIsLoading(false)); }} className="ml-auto inline-flex items-center gap-1 underline"><RefreshCw aria-hidden="true" className="size-3.5" />Retry</button></div>}
    <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{counts.map(({ label, count, icon: Icon, color }) => <article key={label} className="rounded-2xl border border-[#e1e4df] bg-white p-5"><div className="flex items-center justify-between text-sm text-[#788079]"><span>{label}</span><Icon aria-hidden="true" className="size-4" /></div><p className="mt-3 text-2xl font-semibold text-[#1d2c27]">{isLoading ? "…" : count}</p><div className="mt-3 h-2 overflow-hidden rounded-full bg-[#edf0ec]"><div className={`h-full rounded-full ${color}`} style={{ width: `${products.length ? (count / products.length) * 100 : 0}%` }} /></div></article>)}</div>
    <article className="mt-3 flex items-center justify-between rounded-2xl border border-[#e1e4df] bg-white p-5"><div><p className="text-sm text-[#788079]">Total listings</p><p className="mt-2 text-2xl font-semibold text-[#1d2c27]">{isLoading ? "…" : products.length.toLocaleString()}</p></div><Boxes aria-hidden="true" className="size-5 text-[#536057]" /></article>
    <div className="mt-3 rounded-2xl border border-[#e1e4df] bg-white p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-[#788079]">Units in stock</p><p className="mt-2 text-2xl font-semibold text-[#1d2c27]">{isLoading ? "…" : stockCount.toLocaleString()}</p></div><PackageSearch aria-hidden="true" className="size-5 text-[#536057]" /></div><p className="mt-3 text-xs leading-5 text-[#788079]">Pending products need an admin review. Suspended and rejected listings stay hidden from customers.</p></div>
  </section>;
}
