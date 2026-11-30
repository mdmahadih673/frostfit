"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AlertCircle, ArrowDown, ArrowUp, Image as ImageIcon, Plus, RefreshCw, Save, Trash2 } from "lucide-react";

import { DEFAULT_HERO_SLIDES, getHomepageHeroSlides, saveHomepageHeroSlides, uploadHomepageHeroImage, type HomepageHeroSlide } from "@/lib/api/homepage-hero";
import { showToast } from "@/lib/toast";

export function AdminHeroBannerSettings({ adminId }: { adminId: string }) {
  const [slides, setSlides] = useState<HomepageHeroSlide[]>(DEFAULT_HERO_SLIDES);
  const [savedSlides, setSavedSlides] = useState<HomepageHeroSlide[]>(DEFAULT_HERO_SLIDES);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingSlideId, setUploadingSlideId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [previewErrors, setPreviewErrors] = useState<Record<string, boolean>>({});
  const hasChanges = JSON.stringify(slides) !== JSON.stringify(savedSlides);

  useEffect(() => {
    let active = true;
    getHomepageHeroSlides()
      .then((saved) => { if (active && saved.length) { setSlides(saved); setSavedSlides(saved); } })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load homepage slides."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  const updateSlide = (slideId: string, imageUrl: string) => {
    setSlides((current) => current.map((slide) => slide.id === slideId ? { ...slide, imageUrl } : slide));
    setPreviewErrors((current) => ({ ...current, [slideId]: false }));
    setNotice(null);
  };

  const addSlide = () => {
    if (slides.length >= 8) return;
    setSlides((current) => [...current, { ...DEFAULT_HERO_SLIDES[0], id: crypto.randomUUID(), imageUrl: "", eyebrow: "", headline: "", description: "", sideText: "" }]);
    setNotice(null);
  };

  const updateSlideText = (slideId: string, field: "eyebrow" | "headline" | "description" | "sideText", value: string) => {
    setSlides((current) => current.map((slide) => slide.id === slideId ? { ...slide, [field]: value } : slide));
    setNotice(null);
  };

  const updateSlideColor = (slideId: string, field: "eyebrowColor" | "headlineColor" | "headlineAccentColor" | "descriptionColor" | "sideTextColor", value: string) => {
    setSlides((current) => current.map((slide) => slide.id === slideId ? { ...slide, [field]: value } : slide));
    setNotice(null);
  };

  const colorField = (slide: HomepageHeroSlide, field: "eyebrowColor" | "headlineColor" | "headlineAccentColor" | "descriptionColor" | "sideTextColor", label: string) => <label key={field} htmlFor={`hero-color-${slide.id}-${field}`} className="flex items-center justify-between gap-2 rounded-xl border border-[#e5e8e4] bg-white p-3 text-xs font-medium text-[#536057]">{label}<span className="flex items-center gap-2"><span className="uppercase text-[#89918b]">{slide[field]}</span><input id={`hero-color-${slide.id}-${field}`} type="color" aria-label={`${label} color`} value={slide[field]} disabled={isSaving} onChange={(event) => updateSlideColor(slide.id, field, event.target.value)} className="size-9 cursor-pointer rounded-lg border-0 bg-transparent p-0 disabled:opacity-60" /></span></label>;

  const moveSlide = (slideId: string, direction: -1 | 1) => {
    setSlides((current) => {
      const index = current.findIndex((slide) => slide.id === slideId);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setNotice(null);
  };

  const removeSlide = (slideId: string) => {
    if (slides.length <= 1 || uploadingSlideId === slideId) return;
    setSlides((current) => current.filter((slide) => slide.id !== slideId));
    setNotice(null);
  };

  const uploadImage = async (slideId: string, file?: File) => {
    if (!file) return;
    setError(null);
    setNotice(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Choose an image smaller than 5 MB.");
      return;
    }
    setUploadingSlideId(slideId);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = "";
      for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
      const uploadedUrl = await uploadHomepageHeroImage(adminId, { filename: file.name, mimeType: file.type, imageBase64: btoa(binary) });
      updateSlide(slideId, uploadedUrl);
      setNotice("Image uploaded. Save slides to add it to the homepage carousel.");
      showToast("Image uploaded. Save slides to add it to the homepage carousel.", "success");
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Could not upload image.";
      setError(message);
      showToast(message, "error");
    } finally {
      setUploadingSlideId(null);
    }
  };

  const save = async () => {
    if (slides.some((slide) => !slide.imageUrl.trim())) {
      setError("Upload an image or add a public image URL for every slide.");
      return;
    }
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      const cleaned = slides.map((slide) => ({ ...slide, imageUrl: slide.imageUrl.trim() }));
      await saveHomepageHeroSlides(adminId, cleaned);
      setSlides(cleaned);
      setSavedSlides(cleaned);
      setNotice("Hero slides saved. The homepage will cycle through them automatically.");
      showToast("Hero slides saved. The homepage will cycle through them automatically.", "success");
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Could not save hero slides.";
      setError(message);
      showToast(message, "error");
    } finally {
      setIsSaving(false);
    }
  };

  const reset = () => {
    setSlides(savedSlides);
    setPreviewErrors({});
    setError(null);
    setNotice(null);
  };

  return <section aria-labelledby="admin-hero-banner-heading" className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Homepage appearance</p><h1 id="admin-hero-banner-heading" className="mt-2 text-2xl font-semibold text-[#1d2c27]">Hero banner slides</h1><p className="mt-1 max-w-2xl text-sm leading-6 text-[#788079]">Add full-width images to the hero carousel. The headline and two buttons stay in place while each image slides across the whole banner.</p></div><span className="rounded-full bg-[#edf0ec] px-3 py-2 text-xs font-medium text-[#536057]">{slides.length} / 8 slides</span></div>

    {notice && <p role="status" className="mt-4 rounded-xl border border-[#d6e5d9] bg-[#f1f8f2] px-4 py-3 text-sm text-[#28563a]">{notice}</p>}
    {error && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4" />{error}</span><button type="button" onClick={reset} className="inline-flex items-center gap-1 underline"><RefreshCw aria-hidden="true" className="size-3.5" />Reset</button></div>}

    {isLoading ? <p className="py-12 text-center text-sm text-[#788079]">Loading hero slides…</p> : <div className="mt-5 space-y-4">{slides.map((slide, index) => <article key={slide.id} className="overflow-hidden rounded-2xl border border-[#e1e4df] bg-white"><div className="relative aspect-[16/7] min-h-44 w-full overflow-hidden bg-[#f1f2ef] sm:aspect-[16/6]">{slide.imageUrl && !previewErrors[slide.id] ? <Image src={slide.imageUrl} alt="" fill sizes="(max-width: 768px) 100vw, 1100px" unoptimized onError={() => setPreviewErrors((current) => ({ ...current, [slide.id]: true }))} className="object-cover" /> : <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#89918b]"><ImageIcon aria-hidden="true" className="size-8" /><span className="text-sm">{previewErrors[slide.id] ? "Image could not be loaded" : `Choose an image for slide ${index + 1}`}</span></div>}
      <div className="absolute inset-0 flex flex-col justify-center bg-black/10 p-4 sm:p-8"><div className="max-w-[60%] sm:max-w-[48%]"><p className="text-[9px] uppercase tracking-[0.15em] sm:text-xs" style={{ color: slide.eyebrowColor }}>{slide.eyebrow || "Top label"}</p><h2 className="mt-2 whitespace-pre-line text-xl font-semibold leading-[0.95] tracking-[-0.06em] sm:text-4xl"><span style={{ color: slide.headlineColor }}>{slide.headline.split("\n").slice(0, -1).join("\n") || (slide.headline.includes("\n") ? "" : slide.headline)}</span>{slide.headline.includes("\n") ? <><br /><span style={{ color: slide.headlineAccentColor }}>{slide.headline.split("\n").at(-1)}</span></> : null}</h2><p className="mt-2 line-clamp-2 max-w-sm text-[9px] leading-snug sm:mt-3 sm:text-xs" style={{ color: slide.descriptionColor }}>{slide.description || "Description preview"}</p><div className="mt-3 flex items-center gap-3 sm:mt-4"><span className="rounded-full bg-[#1d2c27] px-2 py-1 text-[8px] font-medium text-white sm:px-3 sm:text-[10px]">Shop outerwear</span><span className="border-b border-[#1d2c27] pb-0.5 text-[8px] font-medium text-[#1d2c27] sm:text-[10px]">View collection</span></div></div><p className="absolute bottom-4 right-4 max-w-[30%] text-right text-base font-semibold leading-none tracking-[-0.06em] sm:bottom-7 sm:right-7 sm:text-2xl" style={{ color: slide.sideTextColor }}>{slide.sideText || "Side text"}</p></div>
      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-[#1d2c27]">Slide {index + 1} preview</span></div>
      <div className="space-y-4 border-t border-[#e1e4df] p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <label htmlFor={`hero-slide-eyebrow-${slide.id}`} className="block text-sm font-medium text-[#1d2c27]">Top label<input id={`hero-slide-eyebrow-${slide.id}`} maxLength={100} value={slide.eyebrow} disabled={isSaving} onChange={(event) => updateSlideText(slide.id, "eyebrow", event.target.value)} placeholder="Winter 2026" className="mt-2 h-11 w-full rounded-xl border border-[#d8ddd8] bg-white px-3 text-sm outline-none focus:border-[#1d2c27] disabled:opacity-60" /></label>
          <label htmlFor={`hero-slide-side-${slide.id}`} className="block text-sm font-medium text-[#1d2c27]">Right-side text<input id={`hero-slide-side-${slide.id}`} maxLength={100} value={slide.sideText} disabled={isSaving} onChange={(event) => updateSlideText(slide.id, "sideText", event.target.value)} placeholder="Styled for Life." className="mt-2 h-11 w-full rounded-xl border border-[#d8ddd8] bg-white px-3 text-sm outline-none focus:border-[#1d2c27] disabled:opacity-60" /></label>
        </div>
        <label htmlFor={`hero-slide-headline-${slide.id}`} className="block text-sm font-medium text-[#1d2c27]">Headline<textarea id={`hero-slide-headline-${slide.id}`} maxLength={180} rows={2} value={slide.headline} disabled={isSaving} onChange={(event) => updateSlideText(slide.id, "headline", event.target.value)} placeholder="Made for the wild cold." className="mt-2 w-full resize-y rounded-xl border border-[#d8ddd8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#1d2c27] disabled:opacity-60" /><span className="mt-1 block text-xs font-normal text-[#788079]">Use a new line to split the headline into lines.</span></label>
        <label htmlFor={`hero-slide-description-${slide.id}`} className="block text-sm font-medium text-[#1d2c27]">Description<textarea id={`hero-slide-description-${slide.id}`} maxLength={500} rows={3} value={slide.description} disabled={isSaving} onChange={(event) => updateSlideText(slide.id, "description", event.target.value)} placeholder="Describe the collection for this slide…" className="mt-2 w-full resize-y rounded-xl border border-[#d8ddd8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#1d2c27] disabled:opacity-60" /></label>
        <fieldset className="space-y-2"><legend className="text-sm font-medium text-[#1d2c27]">Text colors <span className="font-normal text-[#788079]">(check each color against its banner image)</span></legend><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{colorField(slide, "eyebrowColor", "Top label")}{colorField(slide, "headlineColor", "Headline")}{colorField(slide, "headlineAccentColor", "Headline last line")}{colorField(slide, "descriptionColor", "Description")}{colorField(slide, "sideTextColor", "Right-side text")}</div></fieldset>
        <label htmlFor={`hero-slide-url-${slide.id}`} className="block text-sm font-medium text-[#1d2c27]">Public image URL<input id={`hero-slide-url-${slide.id}`} type="url" inputMode="url" maxLength={2000} value={slide.imageUrl} disabled={isSaving || uploadingSlideId === slide.id} onChange={(event) => updateSlide(slide.id, event.target.value)} placeholder="https://example.com/banner.jpg" className="mt-2 h-11 w-full rounded-xl border border-[#d8ddd8] bg-white px-3 text-sm outline-none focus:border-[#1d2c27] disabled:opacity-60" /><span className="mt-1.5 block text-xs font-normal text-[#788079]">Paste a direct image URL, or upload a file below. For ImgBB, use the direct image link (usually i.ibb.co), not the share-page URL.</span></label>
        <div className="flex flex-wrap items-end justify-between gap-3"><div><label htmlFor={`hero-slide-file-${slide.id}`} className="block text-sm font-medium text-[#1d2c27]">Upload slide image</label><p className="mt-1 text-xs text-[#788079]">JPG, PNG, or WebP · up to 5 MB. Uploaded images are stored with ImgBB.</p><input id={`hero-slide-file-${slide.id}`} type="file" accept="image/jpeg,image/png,image/webp" disabled={isSaving || uploadingSlideId !== null} onChange={(event) => { void uploadImage(slide.id, event.target.files?.[0]); event.currentTarget.value = ""; }} className="mt-2 block w-full text-sm text-[#536057] file:mr-3 file:rounded-full file:border-0 file:bg-[#1d2c27] file:px-4 file:py-2 file:text-xs file:font-medium file:text-white disabled:opacity-60" />{uploadingSlideId === slide.id && <p className="mt-1 text-xs text-[#536057]">Uploading…</p>}</div>
          <div className="flex shrink-0 items-center gap-1"><button type="button" aria-label={`Move slide ${index + 1} up`} disabled={index === 0 || isSaving || uploadingSlideId !== null} onClick={() => moveSlide(slide.id, -1)} className="flex size-9 items-center justify-center rounded-full border border-[#d8ddd8] text-[#536057] hover:bg-[#edf0ec] disabled:opacity-40"><ArrowUp aria-hidden="true" className="size-4" /></button><button type="button" aria-label={`Move slide ${index + 1} down`} disabled={index === slides.length - 1 || isSaving || uploadingSlideId !== null} onClick={() => moveSlide(slide.id, 1)} className="flex size-9 items-center justify-center rounded-full border border-[#d8ddd8] text-[#536057] hover:bg-[#edf0ec] disabled:opacity-40"><ArrowDown aria-hidden="true" className="size-4" /></button><button type="button" aria-label={`Remove slide ${index + 1}`} disabled={slides.length <= 1 || isSaving || uploadingSlideId !== null} onClick={() => removeSlide(slide.id)} className="flex size-9 items-center justify-center rounded-full border border-[#ead8d5] text-[#9e3f33] hover:bg-[#fff5f3] disabled:opacity-40"><Trash2 aria-hidden="true" className="size-4" /></button></div>
        </div>
      </div></article>)}</div>}

    <div className="mt-5 flex flex-wrap justify-between gap-3"><button type="button" disabled={isLoading || isSaving || uploadingSlideId !== null || slides.length >= 8} onClick={addSlide} className="inline-flex items-center gap-2 rounded-full border border-[#d8ddd8] bg-white px-4 py-2.5 text-sm font-medium text-[#1d2c27] hover:bg-[#edf0ec] disabled:opacity-50"><Plus aria-hidden="true" className="size-4" />Add slide</button><div className="flex gap-2"><button type="button" disabled={!hasChanges || isSaving || uploadingSlideId !== null} onClick={reset} className="rounded-full border border-[#d8ddd8] px-4 py-2.5 text-xs font-medium text-[#536057] disabled:opacity-50">Discard changes</button><button type="button" disabled={isLoading || isSaving || uploadingSlideId !== null || !hasChanges} onClick={() => void save()} className="inline-flex items-center gap-1.5 rounded-full bg-[#1d2c27] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#344a42] disabled:cursor-not-allowed disabled:opacity-50"><Save aria-hidden="true" className="size-3.5" />{isSaving ? "Saving…" : "Save slides"}</button></div></div>
    <p className="mt-3 text-xs text-[#788079]">Use 1–8 slides. The homepage advances every 6 seconds; visitors can also use the slide arrows and dots.</p>
  </section>;
}
