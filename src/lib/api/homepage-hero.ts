import { API_BASE_URL } from "@/lib/api/base-url";

const PUBLIC_HERO_URL = `${API_BASE_URL}/site-settings/homepage-hero`;
const ADMIN_HERO_URL = `${API_BASE_URL}/admin/site-settings/homepage-hero`;
const ADMIN_HERO_UPLOAD_URL = `${API_BASE_URL}/admin/site-settings/homepage-hero/upload`;

export async function getHomepageHeroImage(): Promise<string> {
  const response = await fetch(PUBLIC_HERO_URL);
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new Error("Could not load homepage banner.");
  if (typeof body !== "object" || body === null || !("imageUrl" in body) || typeof body.imageUrl !== "string") {
    throw new Error("Homepage banner response is invalid.");
  }
  return body.imageUrl;
}

export async function saveHomepageHeroImage(adminId: string, imageUrl: string): Promise<void> {
  if (!adminId.trim()) throw new Error("Admin ID is required to change the homepage banner.");
  const response = await fetch(ADMIN_HERO_URL, {
    method: "PATCH",
    headers: { "x-admin-id": adminId, "Content-Type": "application/json" },
    body: JSON.stringify({ imageUrl }),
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
