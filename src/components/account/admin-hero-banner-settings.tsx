"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { AlertCircle, Image as ImageIcon, RefreshCw, Save, Upload, X } from "lucide-react";

import { getHomepageHeroImage, saveHomepageHeroImage, uploadHomepageHeroImage } from "@/lib/api/homepage-hero";

export function AdminHeroBannerSettings({ adminId }: { adminId: string }) {
  const [imageUrl, setImageUrl] = useState("");
  const [savedImageUrl, setSavedImageUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    let active = true;
    getHomepageHeroImage()
      .then((url) => { if (active) { setImageUrl(url); setSavedImageUrl(url); } })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load homepage banner."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      await saveHomepageHeroImage(adminId, imageUrl.trim());
      setImageUrl(imageUrl.trim());
      setSavedImageUrl(imageUrl.trim());
      setNotice(imageUrl.trim() ? "Hero background image updated." : "Hero background image removed.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not save homepage banner.");
    } finally {
      setIsSaving(false);
    }
  };

  const uploadImage = async (file?: File) => {
    if (!file) return;
    setError(null);
    setNotice(null);
    setPreviewError(false);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Choose an image smaller than 5 MB.");
      return;
    }
    setIsUploading(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = "";
      for (let offset = 0; offset < bytes.length; offset += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
      }
      const uploadedUrl = await uploadHomepageHeroImage(adminId, {
        filename: file.name,
        mimeType: file.type,
        imageBase64: btoa(binary),
      });
      setImageUrl(uploadedUrl);
      setNotice("Image uploaded. Save the banner below to publish it on the homepage.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not upload image.");
    } finally {
      setIsUploading(false);
    }
  };

  const reset = () => {
    setImageUrl(savedImageUrl);
    setPreviewError(false);
    setError(null);
    setNotice(null);
  };

  const previewUrl = imageUrl.trim();

  return <section aria-labelledby="admin-hero-banner-heading" className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
    <p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">Homepage appearance</p>
    <h1 id="admin-hero-banner-heading" className="mt-2 text-2xl font-semibold text-[#1d2c27]">Hero banner image</h1>
    <p className="mt-1 max-w-2xl text-sm leading-6 text-[#788079]">Change only the hero section’s background image. The headline, product image, and both buttons will stay as they are.</p>

    {notice && <p role="status" className="mt-4 rounded-xl border border-[#d6e5d9] bg-[#f1f8f2] px-4 py-3 text-sm text-[#28563a]">{notice}</p>}
    {error && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><span className="flex items-center gap-2"><AlertCircle aria-hidden="true" className="size-4" />{error}</span><button type="button" onClick={reset} className="inline-flex items-center gap-1 underline"><RefreshCw aria-hidden="true" className="size-3.5" />Reset</button></div>}

    <div className="mt-5 overflow-hidden rounded-2xl border border-[#e1e4df] bg-[#f1f2ef]">
      <div className="relative aspect-[16/7] min-h-44 w-full overflow-hidden bg-[#f9f9f7] sm:aspect-[16/6]">
        {previewUrl && !previewError ? <><Image src={previewUrl} alt="" fill sizes="(max-width: 768px) 100vw, 1100px" unoptimized onError={() => setPreviewError(true)} className="object-cover" /><div aria-hidden="true" className="absolute inset-0 bg-[#f9f9f7]/55" /></> : <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#89918b]"><ImageIcon aria-hidden="true" className="size-8" /><span className="text-sm">{previewError ? "Image could not be loaded" : "No custom banner image set"}</span></div>}
        <div className="absolute inset-0 flex items-center justify-center"><span className="rounded-full border border-[#1d2c27]/30 bg-white/80 px-4 py-2 text-xs font-medium text-[#1d2c27]">Hero background preview</span></div>
      </div>
      <form onSubmit={(event) => void save(event)} className="space-y-4 border-t border-[#e1e4df] bg-white p-4 sm:p-5">
        <label htmlFor="hero-banner-url" className="block text-sm font-medium text-[#1d2c27]">Public image URL<input id="hero-banner-url" type="url" inputMode="url" maxLength={2000} value={imageUrl} disabled={isLoading} onChange={(event) => { setImageUrl(event.target.value); setPreviewError(false); setNotice(null); }} placeholder="https://example.com/hero-banner.jpg" className="mt-2 h-11 w-full rounded-xl border border-[#d8ddd8] bg-white px-3 text-sm outline-none focus:border-[#1d2c27] disabled:opacity-60" /></label>
        <div className="rounded-xl border border-dashed border-[#cbd2cc] bg-[#f9faf8] p-4"><label htmlFor="hero-banner-file" className="text-sm font-medium text-[#1d2c27]">Upload an image file</label><p className="mt-1 text-xs text-[#788079]">JPG, PNG, or WebP · up to 5 MB. Image uploads are stored with ImgBB.</p><input id="hero-banner-file" type="file" accept="image/jpeg,image/png,image/webp" disabled={isUploading || isSaving} onChange={(event) => void uploadImage(event.target.files?.[0])} className="mt-3 block w-full text-sm text-[#536057] file:mr-3 file:rounded-full file:border-0 file:bg-[#1d2c27] file:px-4 file:py-2 file:text-xs file:font-medium file:text-white disabled:opacity-60" />{isUploading && <p className="mt-2 text-xs text-[#536057]">Uploading image…</p>}</div>
        <p className="text-xs leading-5 text-[#788079]">The image fills the hero background with a light overlay so the existing text stays readable. To remove the image, clear the URL and save.</p>
        <div className="flex flex-wrap justify-end gap-2"><button type="button" disabled={isSaving || isUploading || !imageUrl} onClick={() => { setImageUrl(""); setPreviewError(false); setNotice(null); }} className="inline-flex items-center gap-1.5 rounded-full border border-[#d8ddd8] px-3.5 py-2.5 text-xs font-medium text-[#536057] hover:bg-[#edf0ec] disabled:opacity-50"><X aria-hidden="true" className="size-3.5" />Clear URL</button><button type="submit" disabled={isLoading || isSaving || isUploading || imageUrl === savedImageUrl} className="inline-flex items-center gap-1.5 rounded-full bg-[#1d2c27] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#344a42] disabled:cursor-not-allowed disabled:opacity-50"><Save aria-hidden="true" className="size-3.5" />{isSaving ? "Saving…" : <><Upload aria-hidden="true" className="size-3.5" />Save banner</>}</button></div>
      </form>
    </div>
  </section>;
}
