"use client";

import { useEffect, useState } from "react";
import { FooterInfoPage } from "@/components/home/footer-info-page";
import { Footer } from "@/components/home/footer";
import { Navbar } from "@/components/home/navbar";
import type { FooterPageContent } from "@/lib/footer-pages";
import { getPrivacyPolicy } from "@/lib/api/privacy-policy";

export function PrivacyPolicyPage() {
  const [page, setPage] = useState<FooterPageContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getPrivacyPolicy().then((policy) => { if (active) setPage(policy); })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load the privacy policy."); });
    return () => { active = false; };
  }, []);

  if (page) return <FooterInfoPage page={page} />;
  return <>
    <main id="top" className="min-h-screen bg-[#efefed] px-3 pt-3 pb-8 text-[#151515] sm:px-6 sm:pt-6 sm:pb-12">
      <div className="mx-auto min-h-[70vh] max-w-[1440px] bg-[#f9f9f7] px-5 pb-12 shadow-[0_24px_70px_rgba(34,34,31,0.08)] sm:px-10 lg:px-14">
        <Navbar />
        <section className="mx-auto max-w-5xl pt-16 sm:pt-24" aria-live="polite">
          <p className="caption-3 uppercase tracking-[0.18em] text-[#6f746e]">Legal · Privacy</p>
          <h1 className="heading-2 mt-4 tracking-[-0.06em] text-[#171817]">Privacy policy</h1>
          {error ? <div role="alert" className="mt-5 rounded-2xl border border-[#e6d7d4] bg-white p-5 text-sm text-[#8b3a2f]">{error}<button type="button" onClick={() => window.location.reload()} className="mt-3 block font-medium text-[#1d2c27] underline underline-offset-4">Reload page</button></div> : <p className="body-6 mt-5 text-[#626761]">Loading the latest privacy information…</p>}
        </section>
      </div>
    </main>
    <Footer />
  </>;
}
