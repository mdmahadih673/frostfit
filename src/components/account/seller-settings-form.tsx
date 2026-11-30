"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, Check, LoaderCircle } from "lucide-react";

import { getSellerStoreSettings, saveSellerStoreSettings } from "@/lib/api/seller/store";
import { showToast } from "@/lib/toast";

const inputClassName =
  "mt-2 h-11 w-full rounded-xl border border-[#d9ded8] bg-white px-3 text-sm text-[#1d2c27] outline-none transition focus:border-[#536b5e] focus:ring-2 focus:ring-[#536b5e]/15 placeholder:text-[#9aa39c]";

export function SellerSettingsForm({ sellerId }: { sellerId: string }) {
  const [storeName, setStoreName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getSellerStoreSettings(sellerId)
      .then((settings) => {
        if (!active) return;
        setStoreName(settings.storeName);
        setContactEmail(settings.contactEmail);
        setDescription(settings.description);
      })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : "Could not load store settings."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [sellerId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      const settings = await saveSellerStoreSettings(sellerId, { storeName, contactEmail, description });
      setStoreName(settings.storeName);
      setContactEmail(settings.contactEmail);
      setDescription(settings.description);
      setNotice("Your store settings have been saved.");
      showToast("Your store settings have been saved.", "success");
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Could not save store settings.";
      setError(message);
      showToast(message, "error");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)}>
      {isLoading ? <p role="status" className="mb-4 flex items-center gap-2 text-sm text-[#788079]"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Loading saved settings…</p> : null}
      {error ? <p role="alert" className="mb-4 flex items-center gap-2 rounded-xl border border-[#e6d7d4] bg-[#fffaf9] px-4 py-3 text-sm text-[#8b3a2f]"><AlertCircle aria-hidden="true" className="size-4 shrink-0" />{error}</p> : null}
      {notice ? <p role="status" className="mb-4 flex items-center gap-2 rounded-xl border border-[#d6e5d9] bg-[#f1f8f2] px-4 py-3 text-sm text-[#28563a]"><Check aria-hidden="true" className="size-4 shrink-0" />{notice}</p> : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-[#3f4942]">Store name</span>
          <input
            required
            maxLength={100}
            value={storeName}
            onChange={(event) => setStoreName(event.target.value)}
            placeholder="Your store name"
            className={inputClassName}
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-[#3f4942]">Contact email</span>
          <input
            required
            type="email"
            maxLength={254}
            value={contactEmail}
            onChange={(event) => setContactEmail(event.target.value)}
            placeholder="Your business email"
            className={inputClassName}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-[#3f4942]">Store description</span>
          <textarea
            rows={4}
            maxLength={1000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Tell customers about your store…"
            className="mt-2 w-full resize-none rounded-xl border border-[#d9ded8] bg-white px-3 py-3 text-sm text-[#1d2c27] outline-none transition focus:border-[#536b5e] focus:ring-2 focus:ring-[#536b5e]/15 placeholder:text-[#9aa39c]"
          />
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#e6e8e4] pt-5">
        <Link href="/profile" className="inline-flex items-center gap-1 text-sm font-medium text-[#1d2c27] hover:underline">
          Manage account profile <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
        <button
          type="submit"
          disabled={isLoading || isSaving}
          className="h-10 rounded-full bg-[#1d2c27] px-5 text-sm font-medium text-white transition-colors hover:bg-[#344a42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#536b5e] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Saving…" : "Save settings"}
        </button>
      </div>
    </form>
  );
}
