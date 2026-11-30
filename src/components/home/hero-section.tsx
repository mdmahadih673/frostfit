"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";

import { DEFAULT_HERO_SLIDES, getHomepageHeroSlides } from "@/lib/api/homepage-hero";

export function HeroSection() {
  const [slides, setSlides] = useState(DEFAULT_HERO_SLIDES);
  const [activeSlide, setActiveSlide] = useState(0);
  const [failedImageUrls, setFailedImageUrls] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    getHomepageHeroSlides().then((nextSlides) => {
      if (active && nextSlides.length) {
        setSlides(nextSlides);
        setActiveSlide(0);
      }
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => setActiveSlide((current) => (current + 1) % slides.length), 6000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const showPrevious = () => setActiveSlide((current) => (current - 1 + slides.length) % slides.length);
  const showNext = () => setActiveSlide((current) => (current + 1) % slides.length);
  const currentSlide = slides[activeSlide] ?? DEFAULT_HERO_SLIDES[0];
  const sideWords = currentSlide.sideText.trim().split(/\s+/).filter(Boolean);
  const sideSplit = Math.max(1, sideWords.length - 1);
  const headlineLines = currentSlide.headline.split("\n");

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {slides.map((slide, index) => {
          let isSharePageUrl = false;
          try {
            const hostname = new URL(slide.imageUrl).hostname.toLowerCase();
            isSharePageUrl = ["ibb.co", "www.ibb.co", "imgbb.com", "www.imgbb.com"].includes(hostname);
          } catch {
            isSharePageUrl = Boolean(slide.imageUrl);
          }
          const imageUnavailable = !slide.imageUrl || isSharePageUrl || failedImageUrls.includes(slide.imageUrl);
          return <div key={slide.id} className={`absolute inset-0 overflow-hidden transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${imageUnavailable ? "bg-[radial-gradient(ellipse_at_58%_42%,#ffffff_0%,#f7f7f4_48%,#eeefeb_100%)]" : "bg-[#f4f4f1]"}`} style={{ transform: `translateX(${(index - activeSlide) * 100}%)` }}>
            {!imageUnavailable && <Image src={slide.imageUrl} alt="" aria-hidden="true" fill sizes="100vw" unoptimized className="object-cover object-center" onError={() => setFailedImageUrls((current) => current.includes(slide.imageUrl) ? current : [...current, slide.imageUrl])} />}
          </div>;
        })}
      </div>
      <div className="relative z-10 grid min-h-[760px] items-center pt-14 lg:grid-cols-[minmax(250px,0.9fr)_minmax(260px,1fr)] lg:pt-0">
        <div className="relative z-20 self-start pt-4 lg:self-center lg:pt-0">
          {currentSlide.eyebrow ? <p className="caption-3 mb-4 uppercase tracking-[0.18em]" style={{ color: currentSlide.eyebrowColor }}>{currentSlide.eyebrow}</p> : null}
          {currentSlide.headline ? <h1 className="heading-1 max-w-[680px] text-balance tracking-[-0.075em] sm:text-7xl" style={{ color: currentSlide.headlineColor }}>{headlineLines.map((line, index) => <span key={`${index}-${line}`} style={{ color: index === headlineLines.length - 1 ? currentSlide.headlineAccentColor : currentSlide.headlineColor }}>{line}{index < headlineLines.length - 1 ? <br /> : null}</span>)}</h1> : null}
          {currentSlide.description ? <p className="body-6 mt-5 max-w-sm text-pretty" style={{ color: currentSlide.descriptionColor }}>{currentSlide.description}</p> : null}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a id="shop" href="#collection" className="button-sm inline-flex items-center rounded-full bg-[#1d2c27] px-3 py-2 text-white transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-[#344a42] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d2c27]">Shop outerwear</a>
            <a href="#collection" className="button-sm border-b border-[#1d2c27] pb-1 text-[#1d2c27] transition-colors duration-300 hover:text-[#718077] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d2c27]">View collection</a>
          </div>
        </div>
        <aside className="relative z-20 mt-8 self-end lg:mb-20 lg:mt-0">
          <p className="flex items-start justify-end gap-2 text-right text-3xl font-medium leading-none tracking-[-0.07em] sm:text-4xl" style={{ color: currentSlide.sideTextColor }}>
            <span className="mt-1 text-lg font-normal">/</span>
            <span>{sideWords.slice(0, sideSplit).join(" ")}<br />{sideWords.slice(sideSplit).join(" ")}</span>
          </p>
        </aside>
      </div>
      <div id="collection" className="absolute bottom-7 left-5 z-20 sm:bottom-10 sm:left-10 lg:left-14"><p className="caption-4 text-[#6f746e]">Scroll to explore</p></div>
      {slides.length > 1 && <div aria-label="Hero banner slides" className="absolute bottom-5 right-5 z-30 flex items-center gap-1.5 rounded-full bg-white/85 p-1.5 shadow-sm sm:bottom-8 sm:right-8">
        <button type="button" onClick={showPrevious} aria-label="Previous banner slide" className="flex size-8 items-center justify-center rounded-full text-[#1d2c27] transition hover:bg-[#edf0ec] focus-visible:outline-2 focus-visible:outline-[#1d2c27]"><ChevronLeft aria-hidden="true" className="size-4" /></button>
        {slides.map((slide, index) => <button key={slide.id} type="button" onClick={() => setActiveSlide(index)} aria-label={`Show banner slide ${index + 1}`} aria-current={activeSlide === index ? "true" : undefined} className={`size-2.5 rounded-full transition ${activeSlide === index ? "bg-[#1d2c27]" : "bg-[#aab1ab] hover:bg-[#69736c]"}`} />)}
        <button type="button" onClick={showNext} aria-label="Next banner slide" className="flex size-8 items-center justify-center rounded-full text-[#1d2c27] transition hover:bg-[#edf0ec] focus-visible:outline-2 focus-visible:outline-[#1d2c27]"><ChevronRight aria-hidden="true" className="size-4" /></button>
      </div>}
    </>
  );
}
