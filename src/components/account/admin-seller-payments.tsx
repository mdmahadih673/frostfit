"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Banknote, RefreshCw, Search } from "lucide-react";

import { getSellerProductUpgradePayments, type SellerProductUpgradePayment, type SellerProductUpgradeSummary } from "@/lib/api/admin/seller-product-upgrades";

function formatMoney(value: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: currency.toUpperCase(), maximumFractionDigits: 2 }).format(value);
  } catch {
    return `${currency.toUpperCase()} ${value.toLocaleString()}`;
  }
}

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function AdminSellerPayments({ adminId }: { adminId: string }) {
  const [payments, setPayments] = useState<SellerProductUpgradePayment[]>([]);
  const [summary, setSummary] = useState<SellerProductUpgradeSummary>({ totalPayments: 0, revenueByCurrency: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getSellerProductUpgradePayments(adminId);
      setPayments(result.payments);
      setSummary(result.summary);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load seller payments.");
    } finally { setLoading(false); }
  }, [adminId]);

  useEffect(() => {
    let active = true;
    getSellerProductUpgradePayments(adminId).then((result) => {
      if (!active) return;
      setPayments(result.payments);
      setSummary(result.summary);
    }).catch((requestError) => {
      if (active) setError(requestError instanceof Error ? requestError.message : "Could not load seller payments.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [adminId]);

  const visiblePayments = useMemo(() => {
    const term = query.trim().toLowerCase();
    return payments.filter((payment) => !term || [payment.sellerName, payment.sellerEmail, payment.sellerId, payment.currency, payment.transactionId, payment.stripeSessionId].some((value) => value.toLowerCase().includes(term)));
  }, [payments, query]);

  return <div className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Payments</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.055em] text-[#1d2c27] sm:text-4xl">Seller upgrades</h1><p className="mt-3 max-w-2xl text-sm text-[#69736c]">Review completed one-time payments for unlimited product listings.</p></div>
      <label className="relative w-full sm:max-w-xs"><span className="sr-only">Search payments</span><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#89918b]" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search seller or payment" className="h-10 w-full rounded-full border border-[#d8ddd8] bg-white pl-9 pr-4 text-sm outline-none focus:border-[#1d2c27]" /></label>
    </header>

    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4" />{error}</span><button type="button" onClick={() => void load()} className="inline-flex items-center gap-1 font-medium underline"><RefreshCw aria-hidden="true" className="size-3.5" />Retry</button></div>}

    <section aria-label="Seller upgrade revenue" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <article className="rounded-2xl border border-[#e1e4df] bg-[#f9faf8] p-5"><p className="text-sm text-[#69736c]">Completed upgrades</p><p className="mt-3 text-2xl font-semibold text-[#1d2c27]">{loading ? "…" : summary.totalPayments.toLocaleString()}</p></article>
      {summary.revenueByCurrency.map((item) => <article key={item.currency} className="rounded-2xl border border-[#e1e4df] bg-[#f9faf8] p-5"><p className="text-sm text-[#69736c]">Total received · {item.currency.toUpperCase()}</p><p className="mt-3 text-2xl font-semibold text-[#1d2c27]">{loading ? "…" : formatMoney(item.total, item.currency)}</p><p className="mt-1 text-xs text-[#788079]">{item.count.toLocaleString()} payment{item.count === 1 ? "" : "s"}</p></article>)}
    </section>

    <section className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
      <div><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Payment history</p><h2 className="mt-2 text-xl font-semibold text-[#1d2c27]">Completed seller payments</h2><p className="mt-1 text-sm text-[#788079]">Verified payments are saved in the database with their Stripe session reference.</p></div>
      {loading ? <p className="py-12 text-center text-sm text-[#788079]">Loading payments…</p> : visiblePayments.length ? <div className="mt-5 overflow-x-auto rounded-2xl border border-[#e1e4df] bg-white"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-[#edf0ec] text-xs uppercase tracking-wide text-[#788079]"><tr><th className="px-4 py-3 font-medium">Seller</th><th className="px-4 py-3 font-medium">Amount</th><th className="px-4 py-3 font-medium">Paid at</th><th className="px-4 py-3 font-medium">Transaction number</th><th className="px-4 py-3 font-medium">Status</th></tr></thead><tbody className="divide-y divide-[#e9ece8]">{visiblePayments.map((payment) => <tr key={payment.id} className="hover:bg-[#fafbf9]"><td className="px-4 py-3"><span className="block font-medium text-[#1d2c27]">{payment.sellerName}</span><span className="mt-0.5 block text-xs text-[#788079]">{payment.sellerEmail || payment.sellerId}</span></td><td className="whitespace-nowrap px-4 py-3 font-medium text-[#1d2c27]">{formatMoney(payment.amount, payment.currency)}</td><td className="whitespace-nowrap px-4 py-3 text-xs text-[#536057]">{formatDate(payment.paidAt)}</td><td className="max-w-[230px] truncate px-4 py-3 font-mono text-xs text-[#536057]" title={payment.transactionId}>{payment.transactionId || "—"}</td><td className="px-4 py-3"><span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f2ec] px-2.5 py-1 text-xs font-medium text-[#28513c]"><Banknote aria-hidden="true" className="size-3.5" />Paid</span></td></tr>)}</tbody></table></div> : <div className="mt-5 rounded-2xl border border-dashed border-[#cbd2cc] bg-white px-5 py-10 text-center"><Banknote aria-hidden="true" className="mx-auto size-7 text-[#9aa39c]" /><p className="mt-3 text-sm font-medium text-[#1d2c27]">{payments.length ? "No payments match your search" : "No seller upgrades yet"}</p><p className="mt-1 text-sm text-[#788079]">Verified Stripe payments will appear here.</p></div>}
    </section>
  </div>;
}
