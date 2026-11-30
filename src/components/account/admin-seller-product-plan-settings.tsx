"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, Save } from "lucide-react";

import { getAdminSellerProductPlan, saveAdminSellerProductPlan, type AdminSellerProductPlan } from "@/lib/api/admin/seller-product-plan";
import { showToast } from "@/lib/toast";

export function AdminSellerProductPlanSettings({ adminId }: { adminId: string }) {
  const [plan, setPlan] = useState<AdminSellerProductPlan | null>(null);
  const [amount, setAmount] = useState("500");
  const [currency, setCurrency] = useState<"bdt" | "usd">("bdt");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getAdminSellerProductPlan(adminId)
      .then((result) => {
        if (!active) return;
        setPlan(result);
        setAmount(String(result.upgradeAmount));
        setCurrency(result.currency);
      })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load upgrade settings."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [adminId]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const result = await saveAdminSellerProductPlan(adminId, { upgradeAmount: Number(amount), currency });
      setPlan(result);
      setNotice("Seller upgrade price saved.");
      showToast("Seller upgrade price saved.", "success");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not save upgrade settings.");
    } finally { setSaving(false); }
  }

  return <section aria-labelledby="seller-upgrade-settings" className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Seller plans</p><h2 id="seller-upgrade-settings" className="mt-2 text-2xl font-semibold text-[#1d2c27]">Product limit & upgrade</h2><p className="mt-1 text-sm text-[#788079]">Each seller gets 5 free products. Set the one-time fee for unlimited listings.</p></div>
      <span className="rounded-full bg-[#edf0ec] px-3 py-2 text-xs font-medium text-[#536057]">5 free products</span>
    </div>
    {loading ? <p className="mt-6 flex items-center text-sm text-[#69736c]"><LoaderCircle className="mr-2 size-4 animate-spin" />Loading settings…</p> : <form onSubmit={save} className="mt-6">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px_auto] sm:items-end">
        <label className="block text-sm font-medium text-[#3f4942]">One-time upgrade fee
          <input type="number" required min="1" max="1000000" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-[#d8ddd8] bg-white px-3 text-sm text-[#26332c] outline-none focus:border-[#1d2c27] focus:ring-2 focus:ring-[#1d2c27]/10" />
        </label>
        <label className="block text-sm font-medium text-[#3f4942]">Currency
          <select value={currency} onChange={(event) => setCurrency(event.target.value as "bdt" | "usd")} className="mt-2 h-11 w-full rounded-xl border border-[#d8ddd8] bg-white px-3 text-sm text-[#26332c] outline-none focus:border-[#1d2c27] focus:ring-2 focus:ring-[#1d2c27]/10">
            <option value="bdt">BDT · ৳</option><option value="usd">USD · $</option>
          </select>
        </label>
        <button type="submit" disabled={saving} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#1d2c27] px-5 text-sm font-medium text-white hover:bg-[#344a42] disabled:opacity-60">{saving ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}Save price</button>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff1ef] px-4 py-3 text-sm text-[#8b4035]">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl bg-[#edf5ef] px-4 py-3 text-sm text-[#28513c]">{notice}</p>}
      {plan && <p className="mt-4 text-xs text-[#788079]">Stripe checkout: {plan.stripeConfigured ? "Ready to accept payments" : "Add STRIPE_SECRET_KEY (or STRIP_SECRET_KEY) to the backend environment"}. A webhook secret is optional but recommended for automatic confirmation.</p>}
    </form>}
  </section>;
}
