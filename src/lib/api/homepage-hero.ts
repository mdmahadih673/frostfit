import { API_BASE_URL } from "@/lib/api/base-url";

const PUBLIC_HERO_URL = `${API_BASE_URL}/site-settings/homepage-hero`;
const ADMIN_HERO_URL = `${API_BASE_URL}/admin/site-settings/homepage-hero`;
const ADMIN_HERO_UPLOAD_URL = `${API_BASE_URL}/admin/site-settings/homepage-hero/upload`;

export type HomepageHeroSlide = { id: string; imageUrl: string };

export const DEFAULT_HERO_SLIDES: HomepageHeroSlide[] = [{ id: "winter-2026", imageUrl: "" }];

export async function getHomepageHeroSlides(): Promise<HomepageHeroSlide[]> {
  const response = await fetch(PUBLIC_HERO_URL);
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new Error("Could not load homepage banner.");
  if (typeof body !== "object" || body === null || !("slides" in body) || !Array.isArray(body.slides)) {
    throw new Error("Homepage banner response is invalid.");
  }
  return body.slides.filter((slide): slide is HomepageHeroSlide =>
    typeof slide === "object" && slide !== null && "id" in slide && typeof slide.id === "string" && "imageUrl" in slide && typeof slide.imageUrl === "string",
  );
}

export async function saveHomepageHeroSlides(adminId: string, slides: HomepageHeroSlide[]): Promise<void> {
  if (!adminId.trim()) throw new Error("Admin ID is required to change the homepage banner.");
  const response = await fetch(ADMIN_HERO_URL, {
    method: "PATCH",
    headers: { "x-admin-id": adminId, "Content-Type": "application/json" },
    body: JSON.stringify({ slides }),
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
      ? body.message
      : `Could not save banner (${response.status}).`;
    throw new Error(message);
  }
}

export async function uploadHomepageHeroImage(
  adminId: string,
  file: { filename: string; mimeType: string; imageBase64: string },
): Promise<string> {
  if (!adminId.trim()) throw new Error("Admin ID is required to upload the homepage banner.");
  const response = await fetch(ADMIN_HERO_UPLOAD_URL, {
    method: "POST",
    headers: { "x-admin-id": adminId, "Content-Type": "application/json" },
    body: JSON.stringify(file),
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
      ? body.message
      : `Image upload failed (${response.status}).`;
    throw new Error(message);
  }
  if (typeof body !== "object" || body === null || !("imageUrl" in body) || typeof body.imageUrl !== "string") {
    throw new Error("Image upload response is invalid.");
  }
  return body.imageUrl;
}
