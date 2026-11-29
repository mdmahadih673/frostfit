import { API_BASE_URL } from "@/lib/api/base-url";

const PUBLIC_HERO_URL = `${API_BASE_URL}/site-settings/homepage-hero`;
const ADMIN_HERO_URL = `${API_BASE_URL}/admin/site-settings/homepage-hero`;
const ADMIN_HERO_UPLOAD_URL = `${API_BASE_URL}/admin/site-settings/homepage-hero/upload`;

export type HomepageHeroSlide = {
  id: string;
  imageUrl: string;
  eyebrow: string;
  headline: string;
  description: string;
  sideText: string;
  eyebrowColor: string;
  headlineColor: string;
  headlineAccentColor: string;
  descriptionColor: string;
  sideTextColor: string;
};

export const DEFAULT_HERO_SLIDES: HomepageHeroSlide[] = [{
  id: "winter-2026",
  imageUrl: "",
  eyebrow: "Winter 2026",
  headline: "Made for the wild cold.",
  description: "Technical warmth with a quieter point of view. Built for the first frost, long walks, and every layer between.",
  sideText: "Styled for Life.",
  eyebrowColor: "#6f746e",
  headlineColor: "#171817",
  headlineAccentColor: "#89908a",
  descriptionColor: "#626761",
  sideTextColor: "#1d2c27",
}];

export async function getHomepageHeroSlides(): Promise<HomepageHeroSlide[]> {
  const response = await fetch(PUBLIC_HERO_URL);
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new Error("Could not load homepage banner.");
  if (typeof body !== "object" || body === null || !("slides" in body) || !Array.isArray(body.slides)) {
    throw new Error("Homepage banner response is invalid.");
  }
  return body.slides.filter((slide): slide is HomepageHeroSlide =>
    typeof slide === "object" && slide !== null && "id" in slide && typeof slide.id === "string" && "imageUrl" in slide && typeof slide.imageUrl === "string",
  ).map((slide, index) => ({
    ...DEFAULT_HERO_SLIDES[0],
    ...slide,
    eyebrow: typeof slide.eyebrow === "string" ? slide.eyebrow : index === 0 ? DEFAULT_HERO_SLIDES[0].eyebrow : "",
    headline: typeof slide.headline === "string" ? slide.headline : index === 0 ? DEFAULT_HERO_SLIDES[0].headline : "",
    description: typeof slide.description === "string" ? slide.description : index === 0 ? DEFAULT_HERO_SLIDES[0].description : "",
    sideText: typeof slide.sideText === "string" ? slide.sideText : index === 0 ? DEFAULT_HERO_SLIDES[0].sideText : "",
    eyebrowColor: typeof slide.eyebrowColor === "string" ? slide.eyebrowColor : DEFAULT_HERO_SLIDES[0].eyebrowColor,
    headlineColor: typeof slide.headlineColor === "string" ? slide.headlineColor : DEFAULT_HERO_SLIDES[0].headlineColor,
    headlineAccentColor: typeof slide.headlineAccentColor === "string" ? slide.headlineAccentColor : DEFAULT_HERO_SLIDES[0].headlineAccentColor,
    descriptionColor: typeof slide.descriptionColor === "string" ? slide.descriptionColor : DEFAULT_HERO_SLIDES[0].descriptionColor,
    sideTextColor: typeof slide.sideTextColor === "string" ? slide.sideTextColor : DEFAULT_HERO_SLIDES[0].sideTextColor,
  }));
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
