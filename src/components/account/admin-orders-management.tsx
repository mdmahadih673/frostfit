"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Check, ChevronDown, ClipboardList, ExternalLink, RefreshCw, Search, Undo2, X } from "lucide-react";

import { getAdminOrders, updateAdminOrder, type AdminOrder } from "@/lib/api/admin/orders";

type OrderFilter = "all" | "pending" | "returns";

function formatPrice(value: number) {
  return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function statusStyle(status: string) {
  if (["confirmed", "delivered", "refunded"].includes(status)) return "bg-[#e6f1e9] text-[#28563a]";
  if (["rejected", "cancelled"].includes(status)) return "bg-[#f7eae7] text-[#9a4b40]";
  return "bg-[#f4efe3] text-[#806a37]";
}

export function AdminOrdersManagement({ adminId }: { adminId: string }) {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [query, setQuery] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [statusDraft, setStatusDraft] = useState("pending");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const fetchOrders = useCallback(() => getAdminOrders(adminId), [adminId]);
  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setOrders(await fetchOrders());
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load orders.");
    } finally {
      setIsLoading(false);
    }
  }, [fetchOrders]);

  useEffect(() => {
    let active = true;
    fetchOrders()
      .then((result) => { if (active) setOrders(result); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load orders."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [fetchOrders]);

  const pendingCount = orders.filter((order) => ["pending", "new"].includes(order.status.toLowerCase())).length;
  const returnCount = orders.filter((order) => order.returnRequest?.status === "requested").length;
  const visibleOrders = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesFilter = filter === "all"
        || (filter === "pending" && ["pending", "new"].includes(order.status.toLowerCase()))
        || (filter === "returns" && order.returnRequest?.status === "requested");
      const matchesQuery = !normalized || [order._id, order.customerName, order.customerEmail].some((value) => value.toLowerCase().includes(normalized));
      return matchesFilter && matchesQuery;
    });
  }, [filter, orders, query]);

  const counts = { all: orders.length, pending: pendingCount, returns: returnCount };

  const saveOrderStatus = async (order: AdminOrder) => {
    setUpdatingOrderId(order._id);
    setError(null);
    try {
      const updated = await updateAdminOrder(adminId, order._id, { status: statusDraft });
      setOrders((current) => current.map((item) => item._id === order._id ? updated : item));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not update order status.");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const saveReturnStatus = async (order: AdminOrder, returnStatus: "approved" | "rejected" | "refunded") => {
    setUpdatingOrderId(order._id);
    setError(null);
    try {
      const updated = await updateAdminOrder(adminId, order._id, { returnStatus });
      setOrders((current) => current.map((item) => item._id === order._id ? updated : item));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not update return request.");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return <section id="orders-returns" aria-labelledby="admin-orders-heading" className="scroll-mt-28 rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Platform operations</p><h2 id="admin-orders-heading" className="mt-2 text-xl font-semibold text-[#1d2c27]">Orders &amp; returns</h2><p className="mt-1 text-sm text-[#788079]">Review customer orders and manage return requests.</p></div>
      <label className="relative w-full sm:max-w-xs"><span className="sr-only">Search orders</span><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#89918b]" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search order or customer" className="h-10 w-full rounded-full border border-[#d8ddd8] bg-white pl-9 pr-4 text-sm outline-none focus:border-[#1d2c27]" /></label>
    </div>

    {error && <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4 shrink-0" />{error}</span>{!orders.length && <button type="button" onClick={() => void loadOrders()} className="inline-flex items-center gap-1.5 font-medium underline underline-offset-2"><RefreshCw aria-hidden="true" className="size-3.5" />Retry</button>}</div>}

    <div role="group" aria-label="Filter orders" className="mt-5 flex flex-wrap gap-2">
      {([ ["all", "All orders"], ["pending", "Pending"], ["returns", "Return requests"] ] as const).map(([key, label]) => <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)} className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition ${filter === key ? "border-[#1d2c27] bg-[#1d2c27] text-white" : "border-[#d8ddd8] bg-white text-[#536057] hover:bg-[#edf0ec]"}`}>{label}<span className={`rounded-full px-1.5 py-0.5 text-[10px] ${filter === key ? "bg-white/15 text-white" : "bg-[#edf0ec] text-[#536057]"}`}>{counts[key]}</span></button>)}
    </div>

    {isLoading ? <div className="py-14 text-center text-sm text-[#788079]">Loading orders…</div> : visibleOrders.length ? <div className="mt-4 space-y-3">
      {visibleOrders.map((order) => <article key={order._id} className="overflow-hidden rounded-2xl border border-[#e1e4df] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
          <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="font-mono text-sm font-semibold text-[#1d2c27]">#{order._id.slice(-6).toUpperCase()}</p><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyle(order.status)}`}>{order.status}</span>{order.returnRequest?.status === "requested" && <span className="rounded-full bg-[#f4efe3] px-2.5 py-1 text-xs font-medium text-[#806a37]">Return requested</span>}</div><p className="mt-1 truncate text-sm text-[#536057]">{order.customerName || "Customer"} · {order.customerEmail || "No email"}</p><p className="mt-1 text-xs text-[#788079]">{formatDate(order.createdAt)} · {order.items.length} {order.items.length === 1 ? "item" : "items"}</p></div>
          <div className="flex items-center gap-4"><div className="text-right"><p className="text-xs text-[#788079]">Order total</p><p className="mt-1 text-sm font-semibold text-[#1d2c27]">{formatPrice(order.totalAmount)}</p></div><button type="button" aria-expanded={expandedOrderId === order._id} onClick={() => { const next = expandedOrderId === order._id ? null : order._id; setExpandedOrderId(next); if (next) setStatusDraft(order.status); }} className="inline-flex items-center gap-1.5 rounded-full border border-[#d8ddd8] px-3 py-2 text-xs font-medium text-[#1d2c27] hover:bg-[#edf0ec]">Details<ChevronDown aria-hidden="true" className={`size-3.5 transition ${expandedOrderId === order._id ? "rotate-180" : ""}`} /></button></div>
        </div>

        {expandedOrderId === order._id && <div className="border-t border-[#e9ece8] bg-[#fafbf9] p-4 sm:p-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <div><h3 className="text-sm font-semibold text-[#1d2c27]">Items</h3><div className="mt-2 divide-y divide-[#e9ece8] rounded-xl border border-[#e1e4df] bg-white px-4">{order.items.map((item, index) => <div key={`${order._id}-${item.productId}-${index}`} className="flex justify-between gap-4 py-3 text-sm"><div><p className="font-medium text-[#1d2c27]">{item.name}</p><p className="mt-1 text-xs text-[#788079]">{item.size || "—"} / {item.color || "—"} · Qty {item.quantity}</p></div><p className="shrink-0 text-[#536057]">{formatPrice(item.unitPrice * item.quantity)}</p></div>)}</div></div>
            <div><h3 className="text-sm font-semibold text-[#1d2c27]">Customer &amp; delivery</h3><dl className="mt-2 grid gap-3 rounded-xl border border-[#e1e4df] bg-white p-4 text-sm sm:grid-cols-2"><div><dt className="text-xs text-[#788079]">Phone</dt><dd className="mt-1 text-[#536057]">{order.shippingAddress?.phone || "—"}</dd></div><div><dt className="text-xs text-[#788079]">Payment</dt><dd className="mt-1 uppercase text-[#536057]">{order.paymentMethod || "—"}</dd></div><div className="sm:col-span-2"><dt className="text-xs text-[#788079]">Address</dt><dd className="mt-1 text-[#536057]">{[order.shippingAddress?.address, order.shippingAddress?.city, order.shippingAddress?.postalCode].filter(Boolean).join(", ") || "—"}</dd></div></dl>{order.trackingUrl && <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#1d462b] underline">Tracking link<ExternalLink aria-hidden="true" className="size-3.5" /></a>}</div>
          </div>

          <div className="mt-5 rounded-xl border border-[#e1e4df] bg-white p-4"><p className="text-sm font-semibold text-[#1d2c27]">Order status</p><div className="mt-3 flex flex-wrap items-center gap-2"><select aria-label={`Order status for ${order._id}`} value={expandedOrderId === order._id ? statusDraft : order.status} onChange={(event) => setStatusDraft(event.target.value)} className="h-10 rounded-lg border border-[#d8ddd8] bg-white px-3 text-sm capitalize text-[#1d2c27]"><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="rejected">Rejected</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option></select><button type="button" disabled={updatingOrderId === order._id || statusDraft === order.status} onClick={() => void saveOrderStatus(order)} className="rounded-full bg-[#1d2c27] px-4 py-2 text-xs font-medium text-white disabled:opacity-50">{updatingOrderId === order._id ? "Saving…" : "Update status"}</button></div></div>

          {order.returnRequest && <div className="mt-4 rounded-xl border border-[#d8ddd8] bg-white p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold text-[#1d2c27]">Return / refund · <span className="capitalize">{order.returnRequest.status}</span></p><p className="mt-1 text-sm text-[#536057]">Reason: {order.returnRequest.reason}</p><p className="mt-1 text-xs text-[#788079]">Requested {formatDate(order.returnRequest.requestedAt)}</p></div><div className="flex flex-wrap gap-2">{order.returnRequest.status === "requested" && <><button type="button" disabled={updatingOrderId === order._id} onClick={() => void saveReturnStatus(order, "approved")} className="inline-flex items-center gap-1 rounded-full bg-[#1d462b] px-3 py-2 text-xs font-medium text-white disabled:opacity-50"><Check aria-hidden="true" className="size-3.5" />Approve</button><button type="button" disabled={updatingOrderId === order._id} onClick={() => void saveReturnStatus(order, "rejected")} className="inline-flex items-center gap-1 rounded-full border border-[#ead8d5] px-3 py-2 text-xs font-medium text-[#9e3f33] disabled:opacity-50"><X aria-hidden="true" className="size-3.5" />Reject</button></>}{order.returnRequest.status === "approved" && <button type="button" disabled={updatingOrderId === order._id} onClick={() => void saveReturnStatus(order, "refunded")} className="inline-flex items-center gap-1 rounded-full bg-[#1d462b] px-3 py-2 text-xs font-medium text-white disabled:opacity-50"><Undo2 aria-hidden="true" className="size-3.5" />Mark refunded</button>}</div></div></div>}
        </div>}
      </article>)}
    </div> : <div className="mt-4 rounded-2xl border border-dashed border-[#cbd2cc] bg-white px-5 py-12 text-center"><ClipboardList aria-hidden="true" className="mx-auto size-8 text-[#9aa39c]" /><p className="mt-3 text-sm font-medium text-[#1d2c27]">{orders.length ? "No matching orders" : "No orders yet"}</p><p className="mt-1 text-sm text-[#788079]">{orders.length ? "Try a different filter or search term." : "Customer orders will appear here."}</p></div>}
  </section>;
}
