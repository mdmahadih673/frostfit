"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, RefreshCw, Search, ShieldAlert, Store, Users } from "lucide-react";

import { getManagedSellers, setManagedSellerStatus, type ManagedSeller } from "@/lib/api/admin/sellers";
import { showToast } from "@/lib/toast";

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function formatPrice(value: number) {
  return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function AdminSellerManagement({ adminId }: { adminId: string }) {
  const [sellers, setSellers] = useState<ManagedSeller[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "suspended">("all");
  const [pendingSeller, setPendingSeller] = useState<ManagedSeller | null>(null);
  const [updatingSellerId, setUpdatingSellerId] = useState<string | null>(null);

  const fetchSellers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setSellers(await getManagedSellers(adminId));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load sellers.");
    } finally {
      setIsLoading(false);
    }
  }, [adminId]);

  useEffect(() => {
    let active = true;
    getManagedSellers(adminId)
      .then((data) => { if (active) setSellers(data); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load sellers."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [adminId]);

  const visibleSellers = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return sellers.filter((seller) => (statusFilter === "all" || seller.status === statusFilter)
      && (!normalized || [seller.name, seller.email, seller.phone].some((value) => value.toLowerCase().includes(normalized))));
  }, [query, sellers, statusFilter]);

  const changeStatus = async (seller: ManagedSeller) => {
    const status = seller.status === "active" ? "suspended" : "active";
    setUpdatingSellerId(seller.id);
    setError(null);
    try {
      await setManagedSellerStatus(adminId, seller.id, status);
      setSellers((current) => current.map((item) => item.id === seller.id ? { ...item, status } : item));
      setPendingSeller(null);
      showToast(`Seller ${status === "active" ? "unsuspended" : "suspended"}.`, "success");
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Could not update seller status.";
      setError(message);
      showToast(message, "error");
    } finally {
      setUpdatingSellerId(null);
    }
  };

  const activeCount = sellers.filter((seller) => seller.status === "active").length;
  const suspendedCount = sellers.length - activeCount;
  const totalOrders = sellers.reduce((sum, seller) => sum + seller.orderCount, 0);

  return (
    <section id="seller-management" aria-labelledby="admin-sellers-heading" className="scroll-mt-28 rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Store accounts</p><h2 id="admin-sellers-heading" className="mt-2 text-xl font-semibold text-[#1d2c27]">Seller management</h2><p className="mt-1 text-sm text-[#788079]">Review each seller’s listings, orders, and account activity.</p></div>
        <label className="relative w-full sm:max-w-xs"><span className="sr-only">Search sellers</span><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#89918b]" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email, phone" className="h-10 w-full rounded-full border border-[#d8ddd8] bg-white pl-9 pr-4 text-sm outline-none focus:border-[#1d2c27]" /></label>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[{ label: "Total sellers", value: sellers.length, icon: Users }, { label: "Active stores", value: activeCount, icon: Store }, { label: "Suspended", value: suspendedCount, icon: ShieldAlert }].map(({ label, value, icon: Icon }) => <article key={label} className="rounded-2xl border border-[#e1e4df] bg-white p-4"><div className="flex items-center justify-between text-sm text-[#788079]"><span>{label}</span><Icon aria-hidden="true" className="size-4" /></div><p className="mt-3 text-2xl font-semibold text-[#1d2c27]">{value}</p></article>)}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Filter sellers by status" className="flex flex-wrap gap-2">{(["all", "active", "suspended"] as const).map((status) => <button key={status} type="button" aria-pressed={statusFilter === status} onClick={() => setStatusFilter(status)} className={`rounded-full border px-3 py-1.5 text-xs font-medium capitalize ${statusFilter === status ? "border-[#1d2c27] bg-[#1d2c27] text-white" : "border-[#d8ddd8] bg-white text-[#536057] hover:bg-[#edf0ec]"}`}>{status === "all" ? `All sellers (${sellers.length})` : `${status} (${sellers.filter((seller) => seller.status === status).length})`}</button>)}</div>
        <p className="text-xs text-[#788079]">{totalOrders} total orders across stores</p>
      </div>

      {error && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4 shrink-0" />{error}</span><button type="button" onClick={() => void fetchSellers()} className="inline-flex items-center gap-1 font-medium underline underline-offset-2"><RefreshCw aria-hidden="true" className="size-3.5" />Try again</button></div>}

      {isLoading ? <p className="py-12 text-center text-sm text-[#788079]">Loading seller activity…</p> : visibleSellers.length ? <div className="mt-4 space-y-3">
        {visibleSellers.map((seller) => <article key={seller.id} className="rounded-2xl border border-[#e1e4df] bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3"><span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#edf0ec] text-[#536057]">{seller.image ? <span className="size-full bg-cover bg-center" style={{ backgroundImage: `url("${seller.image}")` }} /> : <Store aria-hidden="true" className="size-5" />}</span><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#1d2c27]">{seller.name || "Unnamed seller"}</p><p className="truncate text-xs text-[#788079]">{seller.email}{seller.phone ? ` · ${seller.phone}` : ""}</p><p className="mt-1 text-xs text-[#788079]">Joined {formatDate(seller.createdAt)} · Last activity {formatDate(seller.lastActivityAt)}</p></div></div>
            <div className="flex items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${seller.status === "active" ? "bg-[#e6f1e9] text-[#28563a]" : "bg-[#f7eae7] text-[#9a4b40]"}`}>{seller.status}</span><button type="button" disabled={updatingSellerId === seller.id} onClick={() => seller.status === "active" ? setPendingSeller(seller) : void changeStatus(seller)} className={`rounded-full border px-3 py-2 text-xs font-medium disabled:opacity-50 ${seller.status === "active" ? "border-[#ead8d5] text-[#9e3f33] hover:bg-[#fff5f3]" : "border-[#d8ddd8] text-[#1d2c27] hover:bg-[#edf0ec]"}`}>{updatingSellerId === seller.id ? "Updating…" : seller.status === "active" ? "Suspend seller" : "Reactivate"}</button></div>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#edf0ec] pt-4 text-xs sm:grid-cols-4"><div><dt className="text-[#788079]">Products</dt><dd className="mt-1 font-medium text-[#1d2c27]">{seller.totalProducts} total · {seller.activeProducts} live</dd></div><div><dt className="text-[#788079]">Review queue</dt><dd className="mt-1 font-medium text-[#1d2c27]">{seller.pendingProducts} pending · {seller.rejectedProducts} rejected</dd></div><div><dt className="text-[#788079]">Orders</dt><dd className="mt-1 font-medium text-[#1d2c27]">{seller.orderCount}</dd></div><div><dt className="text-[#788079]">Sales value</dt><dd className="mt-1 font-medium text-[#1d2c27]">{formatPrice(seller.salesTotal)}</dd></div></dl>
          {seller.status === "suspended" && <p className="mt-3 text-xs text-[#806a37]">Suspended listings stay hidden after reactivation until an admin reviews them.</p>}
          {pendingSeller?.id === seller.id && <div className="mt-4 rounded-xl border border-[#ead8d5] bg-[#fff8f6] p-4"><p className="text-sm font-semibold text-[#5f2e28]">Suspend {seller.name || seller.email}?</p><p className="mt-1 text-xs leading-5 text-[#775f59]">Their active products will be hidden and their current sign-in sessions will end. You can reactivate the account later; its products will need review before returning to the storefront.</p><div className="mt-3 flex justify-end gap-2"><button type="button" onClick={() => setPendingSeller(null)} className="rounded-full border border-[#d8ddd8] bg-white px-3 py-2 text-xs font-medium text-[#536057]">Keep active</button><button type="button" disabled={updatingSellerId === seller.id} onClick={() => void changeStatus(seller)} className="rounded-full bg-[#a94e42] px-3 py-2 text-xs font-medium text-white disabled:opacity-50">{updatingSellerId === seller.id ? "Suspending…" : "Suspend account"}</button></div></div>}
        </article>)}
      </div> : <div className="mt-4 rounded-2xl border border-dashed border-[#cbd2cc] bg-white px-5 py-10 text-center"><Store aria-hidden="true" className="mx-auto size-7 text-[#9aa39c]" /><p className="mt-3 text-sm font-medium text-[#1d2c27]">{sellers.length ? "No sellers match your search" : "No seller accounts yet"}</p><p className="mt-1 text-sm text-[#788079]">Seller store and product activity will appear here.</p></div>}
    </section>
  );
}
