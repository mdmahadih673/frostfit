"use client";

import { useEffect, useState } from "react";
import { AlertCircle, BarChart3, RefreshCw } from "lucide-react";

import { getPlatformAnalytics, type PlatformAnalytics } from "@/lib/api/admin/analytics";

function toInputDate(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function defaultRange() {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 29);
  return { from: toInputDate(start), to: toInputDate(end) };
}

function formatPrice(value: number) {
  return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDay(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function AdminPlatformAnalytics({ adminId }: { adminId: string }) {
  const [range, setRange] = useState(defaultRange);
  const [draftRange, setDraftRange] = useState(defaultRange);
  const [report, setReport] = useState<PlatformAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getPlatformAnalytics(adminId, range.from, range.to)
      .then((data) => { if (active) setReport(data); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load analytics."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [adminId, range]);

  const updateReport = () => {
    if (!draftRange.from || !draftRange.to || draftRange.from > draftRange.to) {
      setError("Choose a valid start date and end date.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setRange(draftRange);
  };

  const retryReport = () => {
    setIsLoading(true);
    setError(null);
    setRange({ ...range });
  };

  const totals = report?.totals;
  const maxSales = Math.max(1, ...(report?.daily.map((day) => day.sales) ?? []));
  const cards = [
    { label: "Sales value", value: totals ? formatPrice(totals.sales) : "—", note: "Excludes cancelled and rejected orders" },
    { label: "Orders", value: totals?.orders.toLocaleString() ?? "—", note: "Orders placed in this period" },
    { label: "New customers", value: totals?.customers.toLocaleString() ?? "—", note: "Accounts created in this period" },
    { label: "New sellers", value: totals?.sellers.toLocaleString() ?? "—", note: "Seller accounts created in this period" },
  ];

  return (
    <section id="platform-analytics" aria-labelledby="admin-analytics-heading" className="scroll-mt-28 rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Platform performance</p><h2 id="admin-analytics-heading" className="mt-2 text-xl font-semibold text-[#1d2c27]">Platform analytics</h2><p className="mt-1 text-sm text-[#788079]">Daily sales, orders, and new account activity for the selected dates.</p></div><div className="flex flex-wrap items-end gap-2"><label className="text-xs font-medium text-[#536057]">From<input type="date" value={draftRange.from} max={draftRange.to || undefined} onChange={(event) => setDraftRange((current) => ({ ...current, from: event.target.value }))} className="mt-1 block h-10 rounded-xl border border-[#d8ddd8] bg-white px-3 text-sm text-[#1d2c27]" /></label><label className="text-xs font-medium text-[#536057]">To<input type="date" value={draftRange.to} min={draftRange.from || undefined} onChange={(event) => setDraftRange((current) => ({ ...current, to: event.target.value }))} className="mt-1 block h-10 rounded-xl border border-[#d8ddd8] bg-white px-3 text-sm text-[#1d2c27]" /></label><button type="button" disabled={isLoading} onClick={updateReport} className="inline-flex h-10 items-center gap-2 rounded-full bg-[#1d2c27] px-4 text-xs font-medium text-white hover:bg-[#344a42] disabled:opacity-50"><BarChart3 aria-hidden="true" className="size-4" />{isLoading ? "Loading…" : "Update report"}</button></div></div>

      {error && <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4 shrink-0" />{error}</span><button type="button" onClick={retryReport} className="inline-flex items-center gap-1 font-medium underline underline-offset-2"><RefreshCw aria-hidden="true" className="size-3.5" />Retry</button></div>}

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{cards.map((card) => <article key={card.label} className="rounded-2xl border border-[#e1e4df] bg-white p-4"><p className="text-sm text-[#788079]">{card.label}</p><p className="mt-3 truncate text-2xl font-semibold tracking-[-0.04em] text-[#1d2c27]">{isLoading ? "…" : card.value}</p><p className="mt-1 text-xs text-[#89918b]">{card.note}</p></article>)}</div>

      <article className="mt-4 rounded-2xl border border-[#e1e4df] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h3 className="text-sm font-semibold text-[#1d2c27]">Daily sales</h3><p className="mt-1 text-xs text-[#788079]">Gross order value by date</p></div>
          <p className="text-xs text-[#788079]">{report ? `${formatDay(report.from)} – ${formatDay(report.to)}` : ""}</p>
        </div>
        {isLoading ? <p className="py-12 text-center text-sm text-[#788079]">Loading report…</p> : report?.daily.length ? (
          <div className="mt-5 overflow-x-auto pb-2">
            <div role="img" aria-label="Bar chart showing daily sales" className="grid h-40 min-w-[720px] items-end gap-1 border-b border-[#e9ece8] px-1" style={{ gridTemplateColumns: `repeat(${report.daily.length}, minmax(12px, 1fr))` }}>
              {report.daily.map((day) => <div key={day.date} title={`${formatDay(day.date)} · ${formatPrice(day.sales)} · ${day.orders} orders`} className="flex h-full items-end"><div aria-hidden="true" className="w-full rounded-t-md bg-[#597564] transition-[height]" style={{ height: `${day.sales > 0 ? Math.max(4, (day.sales / maxSales) * 100) : 1}%` }} /></div>)}
            </div>
          </div>
        ) : <div className="flex min-h-40 flex-col items-center justify-center text-center"><BarChart3 aria-hidden="true" className="size-7 text-[#9aa39c]" /><p className="mt-2 text-sm font-medium text-[#1d2c27]">No activity for these dates</p><p className="mt-1 text-xs text-[#788079]">Try a wider date range.</p></div>}
      </article>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-[#e1e4df] bg-white"><table className="w-full min-w-[640px] text-left text-sm"><thead className="bg-[#edf0ec] text-xs uppercase tracking-wide text-[#788079]"><tr><th className="px-4 py-3 font-medium">Date</th><th className="px-4 py-3 font-medium">Sales</th><th className="px-4 py-3 font-medium">Orders</th><th className="px-4 py-3 font-medium">Customers</th><th className="px-4 py-3 font-medium">Sellers</th></tr></thead><tbody className="divide-y divide-[#e9ece8]">{isLoading ? <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-[#788079]">Loading…</td></tr> : report?.daily.length ? [...report.daily].reverse().map((day) => <tr key={day.date}><td className="whitespace-nowrap px-4 py-3 text-[#536057]">{formatDay(day.date)}</td><td className="whitespace-nowrap px-4 py-3 font-medium text-[#1d2c27]">{formatPrice(day.sales)}</td><td className="px-4 py-3 text-[#536057]">{day.orders}</td><td className="px-4 py-3 text-[#536057]">{day.customers}</td><td className="px-4 py-3 text-[#536057]">{day.sellers}</td></tr>) : !isLoading ? <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-[#788079]">No daily activity in this date range.</td></tr> : null}</tbody></table></div>
    </section>
  );
}
