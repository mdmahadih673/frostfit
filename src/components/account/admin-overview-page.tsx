"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Activity, AlertCircle, ArrowRight, ArrowUpRight, Banknote, BarChart3, Boxes, CircleCheck, Clock3, Image as ImageIcon, MessageSquareText, PackageSearch, RefreshCw, Store, Tags, Users, WalletCards } from "lucide-react";

import { getAdminProducts } from "@/lib/api/admin/products";
import type { SellerProduct } from "@/lib/api/product/get-seller-products";

export function AdminOverviewPage({ adminId, name }: { adminId: string; name: string }) {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetchProducts = useCallback(() => getAdminProducts(adminId), [adminId]);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try { setProducts(await fetchProducts()); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Could not load catalog data."); }
    finally { setIsLoading(false); }
  }, [fetchProducts]);

  useEffect(() => {
    let active = true;
    fetchProducts().then((data) => { if (active) setProducts(data); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load catalog data."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [fetchProducts]);

  const pendingCount = products.filter((product) => product.status.toLowerCase() === "pending").length;
  const activeCount = products.filter((product) => product.status.toLowerCase() === "active").length;
  const stockCount = products.reduce((sum, product) => sum + (product.variants ?? []).reduce((total, variant) => total + (Number(variant.stock) || 0), 0), 0);
  const metrics = [
    { label: "Total listings", value: products.length, icon: Boxes, color: "bg-[#edf0ec] text-[#1d2c27]" },
    { label: "Active products", value: activeCount, icon: CircleCheck, color: "bg-[#e6f1e9] text-[#28563a]" },
    { label: "Pending review", value: pendingCount, icon: Clock3, color: "bg-[#f4efe3] text-[#806a37]" },
    { label: "Units in stock", value: stockCount, icon: PackageSearch, color: "bg-[#e9edf4] text-[#405a7b]" },
  ];
  const shortcuts = [
    { title: "Recent listings", description: "Browse recent seller submissions", href: "/dashboard/admin/recent-listings", icon: Store },
    { title: "Catalog health", description: "Review listing status and inventory", href: "/dashboard/admin/catalog", icon: Boxes },
    { title: "Platform analytics", description: "View sales and account activity by date", href: "/dashboard/admin/analytics", icon: BarChart3 },
    { title: "Seller management", description: "Check store and product activity", href: "/dashboard/admin/sellers", icon: Users },
    { title: "Catalog management", description: "Edit categories, seasons, discounts, and featured items", href: "/dashboard/admin/catalog-management", icon: Tags },
    { title: "Hero banner", description: "Change the homepage hero background image", href: "/dashboard/admin/hero-banner", icon: ImageIcon },
    { title: "Review moderation", description: "Hide or remove inappropriate reviews", href: "/dashboard/admin/reviews", icon: MessageSquareText },
    { title: "User accounts", description: "Manage customer, seller, and admin access", href: "/dashboard/admin/users", icon: Users },
    { title: "Admin activity", description: "Review account and product decisions", href: "/dashboard/admin/activity", icon: Activity },
    { title: "Payout requests", description: "Review seller payout requests", href: "/dashboard/admin/payouts", icon: WalletCards },
    { title: "Seller payments", description: "Review Stripe payments for seller product upgrades", href: "/dashboard/admin/payments", icon: Banknote },
  ];

  return <div className="space-y-5">
    <section className="overflow-hidden rounded-3xl bg-[#1d2c27] p-6 text-white sm:p-8"><p className="caption-3 uppercase tracking-[0.16em] text-[#bdc8c0]">Platform administration</p><h1 className="mt-3 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">Welcome back, {name}</h1><p className="mt-3 max-w-xl text-sm leading-6 text-[#d3d9d4]">Choose an area to manage FrostFit.</p><Link href="/all-products" className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-[#1d2c27] hover:bg-[#e8ece8]">Browse storefront <ArrowUpRight aria-hidden="true" className="size-4" /></Link></section>
    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e6d7d4] bg-[#fffaf9] px-5 py-4 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4 shrink-0" />{error}</span><button type="button" onClick={() => void loadProducts()} className="inline-flex items-center gap-1.5 font-medium underline underline-offset-2"><RefreshCw aria-hidden="true" className="size-3.5" />Retry</button></div>}
    <section aria-label="Catalog metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({ label, value, icon: Icon, color }) => <article key={label} className="rounded-2xl border border-[#e1e4df] bg-[#f9faf8] p-5"><div className="flex items-start justify-between gap-3"><p className="text-sm text-[#69736c]">{label}</p><span className={`flex size-9 items-center justify-center rounded-xl ${color}`}><Icon aria-hidden="true" className="size-4" /></span></div><p className="mt-4 text-2xl font-semibold tracking-[-0.04em] text-[#1d2c27]">{isLoading ? "…" : value.toLocaleString()}</p></article>)}</section>
    <section aria-label="Admin dashboard pages" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{shortcuts.map(({ title, description, href, icon: Icon }) => <Link key={href} href={href} className="group flex items-center justify-between gap-4 rounded-2xl border border-[#e1e4df] bg-[#f9faf8] p-5 transition hover:border-[#a9b4ac] hover:bg-white"><span className="flex min-w-0 items-center gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#edf0ec] text-[#1d2c27]"><Icon aria-hidden="true" className="size-5" /></span><span className="min-w-0"><span className="block text-sm font-semibold text-[#1d2c27]">{title}</span><span className="mt-1 block text-xs text-[#788079]">{description}</span></span></span><ArrowRight aria-hidden="true" className="size-4 shrink-0 text-[#89918b] transition group-hover:translate-x-0.5" /></Link>)}</section>
    <Link href="/dashboard/admin/pending-products" className="inline-flex items-center gap-2 rounded-full border border-[#d8ddd8] bg-white px-4 py-2.5 text-sm font-medium text-[#1d2c27] hover:bg-[#edf0ec]">Review {pendingCount} pending products <ArrowRight aria-hidden="true" className="size-4" /></Link>
  </div>;
}
