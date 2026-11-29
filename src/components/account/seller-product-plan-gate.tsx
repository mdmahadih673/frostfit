"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, CheckCircle2, LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react";

import { getSellerProductPlan, startSellerProductPlanCheckout, verifySellerProductCheckout, type SellerProductPlan } from "@/lib/api/seller/product-plan";
import { SellerAddProductForm } from "./seller-add-product-form";

function formatFee(amount: number, currency: "bdt" | "usd") {
  return new Intl.NumberFormat(currency === "bdt" ? "en-BD" : "en-US", {
    style: "currency", currency: currency.toUpperCase(), maximumFractionDigits: 2,
  }).format(amount);
}

export function SellerProductPlanGate({ sellerId }: { sellerId: string }) {
  const [plan, setPlan] = useState<SellerProductPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams(window.location.search);
      const sessionId = params.get("upgrade") === "success" ? params.get("session_id") : null;
      if (sessionId) await verifySellerProductCheckout(sellerId, sessionId);
      setPlan(await getSellerProductPlan(sellerId));
    }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Could not load your product plan."); }
    finally { setLoading(false); }
  }, [sellerId]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("upgrade") === "success" ? params.get("session_id") : null;
    const loadPlan = async () => {
      if (sessionId) await verifySellerProductCheckout(sellerId, sessionId);
      return getSellerProductPlan(sellerId);
    };
    loadPlan()
      .then((result) => { if (active) setPlan(result); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load your product plan."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [sellerId]);

  async function upgrade() {
    setWorking(true);
    setError(null);
    try {
      const checkoutUrl = await startSellerProductPlanCheckout(sellerId);
      window.location.assign(checkoutUrl);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not start checkout.");
      setWorking(false);
    }
  }

  if (loading) return <div className="flex min-h-44 items-center justify-center rounded-3xl border border-[#e1e4df] bg-[#f9faf8] text-sm text-[#69736c]"><LoaderCircle className="mr-2 size-4 animate-spin" />Loading seller plan…</div>;

  const atLimit = Boolean(plan && !plan.hasUnlimited && plan.productCount >= plan.freeProductLimit);
  return <div className="space-y-5">
    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ead3ce] bg-[#fff7f5] px-4 py-3 text-sm text-[#8b4035]">
      <span>{error}</span><button type="button" onClick={() => void refresh()} className="inline-flex items-center gap-1 font-medium"><RefreshCw className="size-4" /> Retry</button>
    </div>}
    {plan && <section className="rounded-3xl border border-[#e1e4df] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#1d2c27]">Your product plan</p>
          <p className="mt-1 text-sm text-[#69736c]">{plan.hasUnlimited ? "Unlimited product listings are active on your store." : `${plan.productCount} of ${plan.freeProductLimit} free product slots used.`}</p>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${plan.hasUnlimited ? "bg-[#e8f2ec] text-[#28513c]" : "bg-[#f1f0ea] text-[#6b634b]"}`}>
          {plan.hasUnlimited ? <><CheckCircle2 className="size-4" /> Unlimited</> : `${plan.remaining} free slots left`}
        </span>
      </div>
    </section>}

    {atLimit && plan && <section className="rounded-3xl border border-[#dce2dc] bg-[#f7f8f5] p-6 sm:p-8">
      <div className="mx-auto max-w-xl text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#e8ede8] text-[#1d2c27]"><ShieldCheck aria-hidden="true" className="size-6" /></span>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#788079]">One-time upgrade</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#1d2c27]">Keep growing your catalog</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#69736c]">Your free plan includes {plan.freeProductLimit} products. Upgrade once to publish unlimited products on your seller account.</p>
        <p className="mt-5 text-3xl font-semibold tracking-tight text-[#1d2c27]">{formatFee(plan.upgradeAmount, plan.currency)}</p>
        <p className="mt-1 text-xs text-[#788079]">One payment · unlimited listings</p>
        <button type="button" disabled={working || !plan.checkoutEnabled} onClick={() => void upgrade()} className="mx-auto mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#1d2c27] px-6 text-sm font-semibold text-white transition hover:bg-[#344a42] disabled:cursor-not-allowed disabled:opacity-50">
          {working ? <LoaderCircle className="size-4 animate-spin" /> : <>Upgrade with Stripe <ArrowUpRight className="size-4" /></>}
        </button>
        {!plan.checkoutEnabled && <p className="mt-3 text-xs text-[#8b4035]">Checkout is not configured yet. Contact the store administrator.</p>}
      </div>
    </section>}

    {plan?.hasUnlimited || !atLimit ? <SellerAddProductForm sellerId={sellerId} /> : null}
  </div>;
}
