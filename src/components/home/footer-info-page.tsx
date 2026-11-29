import Link from "next/link";

import { Footer } from "@/components/home/footer";
import { Navbar } from "@/components/home/navbar";
import type { FooterPageContent } from "@/lib/footer-pages";

export function FooterInfoPage({ page }: { page: FooterPageContent }) {
  const emailSubject = encodeURIComponent(`FrostFit · ${page.title}`);

  return (
    <>
      <main id="top" className="min-h-screen bg-[#efefed] px-3 pt-3 pb-8 text-[#151515] sm:px-6 sm:pt-6 sm:pb-12">
        <div className="mx-auto max-w-[1440px] bg-[#f9f9f7] px-5 pb-12 shadow-[0_24px_70px_rgba(34,34,31,0.08)] sm:px-10 sm:pb-16 lg:px-14">
          <Navbar />
          <div className="mx-auto max-w-5xl pt-12 sm:pt-16 lg:pt-20">
            <nav aria-label="Breadcrumb" className="caption-4 mb-8 flex items-center gap-2 text-[#788079]">
              <Link href="/" className="transition-colors hover:text-[#1d2c27]">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="text-[#3f413e]">{page.title}</span>
            </nav>

            <header className="max-w-3xl border-b border-[#dcdcd6] pb-10 sm:pb-12">
              <p className="caption-3 uppercase tracking-[0.18em] text-[#6f746e]">{page.eyebrow}</p>
              <h1 className="heading-2 mt-4 text-balance tracking-[-0.06em] text-[#171817]">{page.title}</h1>
              <p className="body-3 mt-5 max-w-2xl text-pretty text-[#626761]">{page.description}</p>
            </header>

            <div className={`mt-8 grid gap-4 ${page.sections.length > 2 ? "md:grid-cols-2" : ""}`}>
              {page.sections.map((section, index) => (
                <article key={section.title} className="rounded-2xl border border-[#e1e4df] bg-white p-5 sm:p-7">
                  <p className="caption-3 uppercase tracking-[0.14em] text-[#89918b]">{section.label || `0${index + 1} / ${page.eyebrow.split("·").at(-1)?.trim()}`}</p>
                  <h2 className="heading-5 mt-3 text-balance tracking-[-0.04em] text-[#1d2c27]">{section.title}</h2>
                  {section.body?.map((paragraph) => <p key={paragraph} className="body-6 mt-3 max-w-2xl text-pretty text-[#626761]">{paragraph}</p>)}
                  {section.points?.length ? <ul className="mt-4 space-y-2 border-t border-[#edf0ec] pt-4">{section.points.map((point) => <li key={point} className="body-6 flex gap-3 text-[#3f4942]"><span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-[#839086]" />{point}</li>)}</ul> : null}
                </article>
              ))}
            </div>

            {page.note ? <p className="body-6 mt-6 rounded-2xl bg-[#edf0ec] p-5 text-[#536057]">{page.note}</p> : null}

            {page.emailLabel ? <div className="mt-8 flex flex-col gap-4 rounded-2xl bg-[#1d2c27] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <div><p className="caption-3 uppercase tracking-[0.14em] text-[#bdc8c0]">Need a hand?</p><p className="title-2 mt-2">We are happy to help.</p></div>
              <a href={`mailto:hello@frostfit.com?subject=${emailSubject}`} className="button-sm inline-flex w-fit items-center rounded-full bg-white px-4 py-2 text-[#1d2c27] transition-colors hover:bg-[#e8ece8]">{page.emailLabel}</a>
            </div> : null}

            <div className="mt-8 border-t border-[#dcdcd6] pt-5">
              <Link href="/" className="caption-4 text-[#536057] underline decoration-[#aab1ab] underline-offset-4 transition-colors hover:text-[#1d2c27]">Back to FrostFit</Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
