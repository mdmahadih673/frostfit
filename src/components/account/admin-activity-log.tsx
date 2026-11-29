"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Banknote, Check, Clock3, RefreshCw, ShieldCheck, UserRound, UserRoundCog, UserRoundPlus, X } from "lucide-react";

import { getAdminActivity, type AdminActivityEvent } from "@/lib/api/admin/activity";

type ActivityFilter = "all" | "users" | "products";

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function describeActivity(event: AdminActivityEvent) {
  if (event.action === "user_created") return { label: "Created a user account", Icon: UserRoundPlus, tone: "bg-[#e6f1e9] text-[#28563a]", detail: event.target.role ? `Account role: ${event.target.role}` : "Account created." };
  if (event.action === "user_role_changed") return { label: "Changed a user role", Icon: UserRoundCog, tone: "bg-[#edf2f7] text-[#405a7b]", detail: `${event.details?.fromRole ?? "unknown"} → ${event.details?.toRole ?? "unknown"}` };
  if (event.action === "product_approved") return { label: "Approved a product", Icon: Check, tone: "bg-[#e6f1e9] text-[#28563a]", detail: "Product is now approved for the storefront." };
  if (event.action === "product_rejected") return { label: "Rejected a product", Icon: X, tone: "bg-[#f7eae7] text-[#9a4b40]", detail: event.details?.reason ? `Reason: ${event.details.reason}` : "No reason was recorded." };
  if (event.action === "payout_status_updated") return { label: "Updated a payout request", Icon: Banknote, tone: "bg-[#e9edf4] text-[#405a7b]", detail: `${event.details?.fromStatus ?? "unknown"} → ${event.details?.toStatus ?? "unknown"}${event.details?.amount ? ` · ${event.details.amount.toLocaleString()}` : ""}${event.details?.reason ? ` · ${event.details.reason}` : ""}` };
  return { label: "Removed a user account", Icon: UserRound, tone: "bg-[#f4efe3] text-[#806a37]", detail: event.target.role ? `Account role: ${event.target.role}` : "Account removed." };
}

export function AdminActivityLog({ adminId }: { adminId: string }) {
  const [events, setEvents] = useState<AdminActivityEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ActivityFilter>("all");

  const loadEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try { setEvents(await getAdminActivity(adminId)); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Could not load admin activity."); }
    finally { setIsLoading(false); }
  }, [adminId]);

  useEffect(() => {
    let active = true;
    getAdminActivity(adminId)
      .then((data) => { if (active) setEvents(data); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load admin activity."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [adminId]);

  const visibleEvents = useMemo(() => events.filter((event) => filter === "all" || (filter === "users" ? event.action.startsWith("user_") : event.action.startsWith("product_"))), [events, filter]);

  return <section aria-labelledby="admin-activity-heading" className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Accountability</p><h1 id="admin-activity-heading" className="mt-2 text-2xl font-semibold text-[#1d2c27]">Admin activity</h1><p className="mt-1 max-w-2xl text-sm leading-6 text-[#788079]">A record of role changes, product decisions, and removed accounts.</p></div>
      <button type="button" onClick={() => void loadEvents()} disabled={isLoading} className="inline-flex items-center gap-2 rounded-full border border-[#d8ddd8] bg-white px-4 py-2.5 text-sm font-medium text-[#1d2c27] hover:bg-[#edf0ec] disabled:opacity-50"><RefreshCw aria-hidden="true" className={`size-4 ${isLoading ? "animate-spin" : ""}`} />Refresh</button>
    </div>

    <div className="mt-5 grid gap-3 sm:grid-cols-3">
      {[{ label: "All activity", value: events.length }, { label: "User changes", value: events.filter((event) => event.action.startsWith("user_")).length }, { label: "Product reviews", value: events.filter((event) => event.action.startsWith("product_")).length }].map((item) => <article key={item.label} className="rounded-2xl border border-[#e1e4df] bg-white p-4"><p className="text-sm text-[#788079]">{item.label}</p><p className="mt-2 text-2xl font-semibold text-[#1d2c27]">{isLoading ? "—" : item.value}</p></article>)}
    </div>

    <div role="group" aria-label="Filter activity" className="mt-5 flex flex-wrap gap-2">
      {([ ["all", "All activity"], ["users", "User changes"], ["products", "Product reviews"] ] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`rounded-full border px-3.5 py-2 text-xs font-medium transition ${filter === value ? "border-[#1d2c27] bg-[#1d2c27] text-white" : "border-[#d8ddd8] bg-white text-[#536057] hover:bg-[#edf0ec]"}`}>{label}</button>)}
    </div>

    {error && <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4 shrink-0" />{error}</span><button type="button" onClick={() => void loadEvents()} className="inline-flex items-center gap-1 font-medium underline underline-offset-2"><RefreshCw aria-hidden="true" className="size-3.5" />Try again</button></div>}

    {isLoading ? <p className="py-14 text-center text-sm text-[#788079]">Loading activity…</p> : visibleEvents.length ? <ol className="mt-5 space-y-3">
      {visibleEvents.map((event) => {
        const activity = describeActivity(event);
        const Icon = activity.Icon;
        return <li key={event._id} className="flex gap-3 rounded-2xl border border-[#e1e4df] bg-white p-4 sm:gap-4 sm:p-5">
          <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${activity.tone}`}><Icon aria-hidden="true" className="size-4" /></span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-semibold text-[#1d2c27]">{activity.label}</p><p className="mt-1 text-xs text-[#788079]">by {event.actor.name || event.actor.email || "Admin"}{event.actor.email ? ` · ${event.actor.email}` : ""}</p></div><time dateTime={event.createdAt} className="inline-flex items-center gap-1.5 text-xs text-[#788079]"><Clock3 aria-hidden="true" className="size-3.5" />{formatDate(event.createdAt)}</time></div>
            <p className="mt-3 break-words text-sm text-[#354139]">{event.target.name || "Unnamed target"}{event.target.email ? ` · ${event.target.email}` : ""}</p>
            <p className="mt-1 break-words text-xs leading-5 text-[#788079]">{activity.detail}</p>
          </div>
        </li>;
      })}
    </ol> : <div className="mt-5 rounded-2xl border border-dashed border-[#cbd2cc] bg-white px-5 py-12 text-center"><ShieldCheck aria-hidden="true" className="mx-auto size-7 text-[#89918b]" /><p className="mt-3 text-sm font-medium text-[#1d2c27]">No activity recorded yet</p><p className="mt-1 text-sm text-[#788079]">Admin changes will appear here and stay saved in the database.</p></div>}
    {!isLoading && events.length > 0 && <p className="mt-4 text-center text-xs text-[#788079]">Showing the latest {events.length} events.</p>}
  </section>;
}
