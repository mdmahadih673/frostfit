import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Snowflake } from "lucide-react";

import { Footer } from "@/components/home/footer";
import { Navbar } from "@/components/home/navbar";

export default function NotFound() {
  return (
    <>
      <main className="min-h-[calc(100vh-1rem)] bg-[#efefed] px-3 pt-3 pb-8 text-[#151515] sm:min-h-[calc(100vh-1.5rem)] sm:px-6 sm:pt-6">
        <Navbar />
        <section aria-labelledby="not-found-title" className="relative mx-auto flex min-h-[68vh] max-w-[1440px] items-center overflow-hidden bg-[#f9f9f7] px-6 py-16 shadow-[0_24px_70px_rgba(34,34,31,0.08)] sm:px-12 lg:px-20">
          <div aria-hidden="true" className="pointer-events-none absolute right-[-0.08em] top-1/2 -translate-y-1/2 select-none text-[clamp(15rem,38vw,34rem)] font-semibold leading-none tracking-[-0.12em] text-[#f0f1ed]">
            404
          </div>

          <div className="relative z-10 max-w-2xl">
            <div className="flex size-12 items-center justify-center rounded-full bg-[#e9ede8] text-[#1d2c27]">
              <Snowflake aria-hidden="true" className="size-5" />
            </div>
            <p className="caption-3 mt-8 uppercase tracking-[0.18em] text-[#788079]">Page not found · 404</p>
            <h1 id="not-found-title" className="mt-4 max-w-xl text-4xl font-semibold leading-none tracking-[-0.07em] text-balance sm:text-6xl">
              Looks like this layer is missing.
            </h1>
            <p className="body-6 mt-5 max-w-lg text-pretty text-[#626b64] sm:text-base sm:leading-7">
              The page you’re looking for isn’t here. Head back to FrostFit or browse the latest outerwear.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/" className="button-sm inline-flex min-h-11 items-center gap-2 rounded-full bg-[#1d2c27] px-5 py-3 text-white transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#344a42] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d2c27]">
                <ArrowLeft aria-hidden="true" className="size-4" />Back home
              </Link>
              <Link href="/all-products" className="button-sm inline-flex min-h-11 items-center gap-2 rounded-full border border-[#cbd2cc] px-5 py-3 text-[#1d2c27] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#edf0ec] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d2c27]">
                Explore outerwear<ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
            <p className="caption-4 mt-12 text-[#89918b]">Made for the wild cold.</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
