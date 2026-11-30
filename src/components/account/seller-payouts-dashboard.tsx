"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, ArrowDownToLine, CircleDollarSign, Clock3, RefreshCw, WalletCards } from "lucide-react";

import { getSellerPayoutSummary, requestSellerPayout, type SellerPayoutSummary } from "@/lib/api/seller/store";
import { showToast } from "@/lib/toast";

function formatPrice(value: number) {
  return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function statusClass(status: string) {
  if (status === "paid" || status === "completed") return "bg-[#e6f1e9] text-[#28563a]";
  if (status === "rejected") return "bg-[#f7eae7] text-[#9a4b40]";
  if (status === "processing") return "bg-[#e9edf4] text-[#405a7b]";
  return "bg-[#f4efe3] text-[#806a37]";
}

export function SellerPayoutsDashboard({ sellerId }: { sellerId: string }) {
  const [summary, setSummary] = useState<SellerPayoutSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRequesting, setIsRequesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadPayouts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try { setSummary(await getSellerPayoutSummary(sellerId)); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Could not load payout information."); }
    finally { setIsLoading(false); }
  }, [sellerId]);

  useEffect(() => {
    let active = true;
    getSellerPayoutSummary(sellerId)
      .then((data) => { if (active) setSummary(data); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load payout information."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [sellerId]);

  const submitRequest = async () => {
    setIsRequesting(true);
    setError(null);
    setNotice(null);
    try {
      await requestSellerPayout(sellerId);
      setNotice("Your payout request was saved for manual review.");
      showToast("Your payout request was saved for manual review.", "success");
      setSummary(await getSellerPayoutSummary(sellerId));
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Could not submit payout request.";
      setError(message);
      showToast(message, "error");
    } finally {
      setIsRequesting(false);
    }
  };

  const hasPendingRequest = summary?.requests.some((request) => request.status === "pending") ?? false;

  return <div className="space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#eadfc1] bg-[#fbf7eb] p-4 text-sm text-[#6d5c34]"><div className="flex items-start gap-3"><AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" /><p>Only delivered order items are counted. Requests are saved for manual review; no payment details are stored and no transfer is sent automatically. Keep your store contact email current.</p></div><button type="button" onClick={() => void loadPayouts()} disabled={isLoading} className="inline-flex shrink-0 items-center gap-1.5 font-medium underline underline-offset-2 disabled:opacity-50"><RefreshCw aria-hidden="true" className={`size-3.5 ${isLoading ? "animate-spin" : ""}`} />Refresh</button></div>

    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4 shrink-0" />{error}</span><button type="button" onClick={() => void loadPayouts()} className="inline-flex items-center gap-1 font-medium underline underline-offset-2"><RefreshCw aria-hidden="true" className="size-3.5" />Try again</button></div>}
    {notice && <p role="status" className="rounded-xl border border-[#d6e5d9] bg-[#f1f8f2] px-4 py-3 text-sm text-[#28563a]">{notice}</p>}

    <section aria-label="Payout balance" className="grid gap-3 sm:grid-cols-3">
      {[{ label: "Available to request", value: summary?.available ?? 0, icon: WalletCards, featured: true }, { label: "Delivered order sales", value: summary?.earned ?? 0, icon: CircleDollarSign }, { label: "In payout review", value: summary?.committed ?? 0, icon: Clock3 }].map(({ label, value, icon: Icon, featured }) => <article key={label} className={`rounded-2xl border p-5 ${featured ? "border-[#1d2c27] bg-[#1d2c27] text-white" : "border-[#e1e4df] bg-white text-[#1d2c27]"}`}><div className={`flex items-center justify-between gap-3 text-sm ${featured ? "text-[#c8d2ca]" : "text-[#788079]"}`}><span>{label}</span><Icon aria-hidden="true" className="size-4" /></div><p className="mt-4 text-2xl font-semibold">{isLoading ? "—" : formatPrice(value)}</p></article>)}
    </section>

    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e1e4df] bg-white p-4 sm:p-5"><div><p className="text-sm font-semibold text-[#1d2c27]">Request available balance</p><p className="mt-1 text-xs leading-5 text-[#788079]">Requests include your full available balance. One request can be pending at a time.</p></div><button type="button" disabled={isLoading || isRequesting || !summary || summary.available < 1 || hasPendingRequest} onClick={() => void submitRequest()} className="inline-flex h-10 items-center gap-2 rounded-full bg-[#1d2c27] px-4 text-sm font-medium text-white hover:bg-[#344a42] disabled:cursor-not-allowed disabled:opacity-45"><ArrowDownToLine aria-hidden="true" className="size-4" />{isRequesting ? "Submitting…" : hasPendingRequest ? "Request pending" : "Request payout"}</button></div>

    <section aria-labelledby="seller-payout-history-heading" className="overflow-hidden rounded-2xl border border-[#e1e4df] bg-white"><div className="border-b border-[#e9ece8] px-4 py-4 sm:px-5"><h2 id="seller-payout-history-heading" className="text-sm font-semibold text-[#1d2c27]">Payout request history</h2><p className="mt-1 text-xs text-[#788079]">Recent requests and their current status.</p></div>{isLoading ? <p className="px-5 py-10 text-center text-sm text-[#788079]">Loading payout history…</p> : summary?.requests.length ? <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-[#edf0ec] text-xs uppercase tracking-wide text-[#788079]"><tr><th className="px-4 py-3 font-medium sm:px-5">Requested</th><th className="px-4 py-3 font-medium">Amount</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium sm:px-5">Reference</th></tr></thead><tbody className="divide-y divide-[#e9ece8]">{summary.requests.map((request) => <tr key={request._id}><td className="whitespace-nowrap px-4 py-3 text-[#536057] sm:px-5">{formatDate(request.createdAt)}</td><td className="whitespace-nowrap px-4 py-3 font-medium text-[#1d2c27]">{formatPrice(request.amount)}</td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusClass(request.status)}`}>{request.status}</span>{request.reviewReason ? <p className="mt-1 max-w-48 text-xs leading-5 text-[#9a4b40]">{request.reviewReason}</p> : null}</td><td className="px-4 py-3 font-mono text-xs text-[#788079] sm:px-5">{request._id.slice(-8).toUpperCase()}</td></tr>)}</tbody></table></div> : <div className="px-5 py-10 text-center"><WalletCards aria-hidden="true" className="mx-auto size-7 text-[#9aa39c]" /><p className="mt-3 text-sm font-medium text-[#1d2c27]">No payout requests yet</p><p className="mt-1 text-sm text-[#788079]">When you request a payout, its status will be listed here.</p></div>}</section>
  </div>;
}
