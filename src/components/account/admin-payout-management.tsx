"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Banknote, Check, Clock3, LoaderCircle, RefreshCw, Search, X } from "lucide-react";

import { getAdminPayoutRequests, updateAdminPayoutRequest, type AdminPayoutRequest } from "@/lib/api/admin/payouts";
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

export function AdminPayoutManagement({ adminId }: { adminId: string }) {
  const [requests, setRequests] = useState<AdminPayoutRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const loadRequests = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try { setRequests(await getAdminPayoutRequests(adminId)); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Could not load payout requests."); }
    finally { setIsLoading(false); }
  }, [adminId]);

  useEffect(() => {
    let active = true;
    getAdminPayoutRequests(adminId)
      .then((data) => { if (active) setRequests(data); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load payout requests."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [adminId]);

  const visibleRequests = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return requests.filter((request) => (statusFilter === "all" || request.status === statusFilter)
      && (!normalized || [request.seller.name, request.seller.email, request.status, request._id].some((value) => value.toLowerCase().includes(normalized))));
  }, [query, requests, statusFilter]);

  const updateStatus = async (request: AdminPayoutRequest, status: "processing" | "paid" | "rejected", rejectionReason = "") => {
    setUpdatingId(request._id);
    setError(null);
    try {
      const updated = await updateAdminPayoutRequest(adminId, request._id, status, rejectionReason);
      setRequests((current) => current.map((item) => item._id === request._id ? { ...item, ...updated, seller: item.seller } : item));
      setRejectingId(null);
      setReason("");
      showToast(`Payout request marked ${status}.`, "success");
    } catch (requestError) { const message = requestError instanceof Error ? requestError.message : "Could not update payout request."; setError(message); showToast(message, "error"); }
    finally { setUpdatingId(null); }
  };

  const pendingCount = requests.filter((request) => request.status === "pending").length;
  const processingCount = requests.filter((request) => request.status === "processing").length;
  const paidTotal = requests.filter((request) => ["paid", "completed"].includes(request.status)).reduce((sum, request) => sum + request.amount, 0);

  return <section aria-labelledby="admin-payouts-heading" className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Seller finance</p><h1 id="admin-payouts-heading" className="mt-2 text-2xl font-semibold text-[#1d2c27]">Payout requests</h1><p className="mt-1 max-w-2xl text-sm leading-6 text-[#788079]">Review seller requests and record when a manual transfer is in progress or complete.</p></div><button type="button" onClick={() => void loadRequests()} disabled={isLoading} className="inline-flex items-center gap-2 rounded-full border border-[#d8ddd8] bg-white px-4 py-2.5 text-sm font-medium text-[#1d2c27] hover:bg-[#edf0ec] disabled:opacity-50"><RefreshCw aria-hidden="true" className={`size-4 ${isLoading ? "animate-spin" : ""}`} />Refresh</button></div>

    <div className="mt-5 grid gap-3 sm:grid-cols-3">{[{ label: "Awaiting review", value: pendingCount }, { label: "Processing", value: processingCount }, { label: "Recorded as paid", value: formatPrice(paidTotal) }].map((item) => <article key={item.label} className="rounded-2xl border border-[#e1e4df] bg-white p-4"><p className="text-sm text-[#788079]">{item.label}</p><p className="mt-2 text-2xl font-semibold text-[#1d2c27]">{isLoading ? "—" : item.value}</p></article>)}</div>

    <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><div role="group" aria-label="Filter payout requests by status" className="flex flex-wrap gap-2">{["all", "pending", "processing", "paid", "rejected"].map((status) => <button key={status} type="button" aria-pressed={statusFilter === status} onClick={() => setStatusFilter(status)} className={`rounded-full border px-3 py-1.5 text-xs font-medium capitalize ${statusFilter === status ? "border-[#1d2c27] bg-[#1d2c27] text-white" : "border-[#d8ddd8] bg-white text-[#536057] hover:bg-[#edf0ec]"}`}>{status === "all" ? `All (${requests.length})` : `${status} (${requests.filter((request) => request.status === status).length})`}</button>)}</div><label className="relative w-full sm:max-w-xs"><span className="sr-only">Search payout requests</span><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#89918b]" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search seller or request" className="h-10 w-full rounded-full border border-[#d8ddd8] bg-white pl-9 pr-4 text-sm outline-none focus:border-[#1d2c27]" /></label></div>

    {error && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4 shrink-0" />{error}</span><button type="button" onClick={() => void loadRequests()} className="inline-flex items-center gap-1 font-medium underline underline-offset-2"><RefreshCw aria-hidden="true" className="size-3.5" />Try again</button></div>}

    {isLoading ? <p className="py-12 text-center text-sm text-[#788079]">Loading payout requests…</p> : visibleRequests.length ? <div className="mt-4 space-y-3">{visibleRequests.map((request) => <article key={request._id} className="rounded-2xl border border-[#e1e4df] bg-white p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-semibold text-[#1d2c27]">{request.seller.name}</h2><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusClass(request.status)}`}>{request.status}</span></div><p className="mt-1 break-all text-xs text-[#788079]">{request.seller.email}</p><p className="mt-2 text-xs text-[#788079]">Requested {formatDate(request.createdAt)} · Ref {request._id.slice(-8).toUpperCase()}</p></div><p className="text-xl font-semibold text-[#1d2c27]">{formatPrice(request.amount)}</p></div>
      {request.reviewReason && <p className="mt-3 rounded-xl bg-[#fff8f6] px-3 py-2 text-xs text-[#8b3a2f]">Rejection reason: {request.reviewReason}</p>}
      {request.status === "pending" || request.status === "processing" ? <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-[#edf0ec] pt-4">{request.status === "pending" && <button type="button" disabled={updatingId === request._id} onClick={() => void updateStatus(request, "processing")} className="inline-flex items-center gap-1.5 rounded-full border border-[#d8ddd8] px-3 py-2 text-xs font-medium text-[#405a7b] disabled:opacity-50"><Clock3 aria-hidden="true" className="size-3.5" />Mark processing</button>}<button type="button" disabled={updatingId === request._id} onClick={() => void updateStatus(request, "paid")} className="inline-flex items-center gap-1.5 rounded-full bg-[#1d462b] px-3 py-2 text-xs font-medium text-white disabled:opacity-50"><Check aria-hidden="true" className="size-3.5" />{updatingId === request._id ? "Saving…" : "Mark paid"}</button><button type="button" disabled={updatingId === request._id} onClick={() => { setRejectingId(rejectingId === request._id ? null : request._id); setReason(""); }} className="inline-flex items-center gap-1.5 rounded-full border border-[#ead8d5] px-3 py-2 text-xs font-medium text-[#9e3f33] disabled:opacity-50"><X aria-hidden="true" className="size-3.5" />Reject</button></div> : null}
      {rejectingId === request._id && <div className="mt-4 rounded-xl bg-[#fff8f6] p-4"><label htmlFor={`payout-reason-${request._id}`} className="text-sm font-medium text-[#5f2e28]">Reason for rejection</label><textarea id={`payout-reason-${request._id}`} value={reason} onChange={(event) => setReason(event.target.value)} minLength={5} maxLength={300} rows={2} className="mt-2 w-full rounded-xl border border-[#e3d2cf] bg-white px-3 py-2 text-sm text-[#34201c] outline-none focus:border-[#a94e42]" /><div className="mt-3 flex justify-end gap-2"><button type="button" onClick={() => setRejectingId(null)} className="rounded-full border border-[#d8ddd8] px-3 py-2 text-xs font-medium text-[#536057]">Cancel</button><button type="button" disabled={updatingId === request._id || reason.trim().length < 5} onClick={() => void updateStatus(request, "rejected", reason.trim())} className="rounded-full bg-[#a94e42] px-3 py-2 text-xs font-medium text-white disabled:opacity-50">{updatingId === request._id ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : "Confirm rejection"}</button></div></div>}
    </article>)}</div> : <div className="mt-4 rounded-2xl border border-dashed border-[#cbd2cc] bg-white px-5 py-12 text-center"><Banknote aria-hidden="true" className="mx-auto size-7 text-[#9aa39c]" /><p className="mt-3 text-sm font-medium text-[#1d2c27]">No payout requests found</p><p className="mt-1 text-sm text-[#788079]">Seller requests will appear here when submitted.</p></div>}
  </section>;
}
