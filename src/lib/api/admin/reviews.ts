import { API_BASE_URL } from "@/lib/api/base-url";

export type ModeratedReview = {
  _id: string;
  productId: string;
  productName: string;
  sellerId: string;
  productThumbnail: string;
  customerName: string;
  customerId: string;
  rating: number;
  comment: string;
  isHidden: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

const REVIEWS_URL = `${API_BASE_URL}/admin/reviews`;

function adminHeaders(adminId: string, json = false) {
  if (!adminId.trim()) throw new Error("Admin ID is required to moderate reviews.");
  return { "x-admin-id": adminId, ...(json ? { "Content-Type": "application/json" } : {}) };
}

async function readResponse(response: Response) {
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
      ? body.message
      : `Review moderation request failed (${response.status}).`;
    throw new Error(message);
  }
  return body;
}

export async function getReviewsForModeration(adminId: string): Promise<ModeratedReview[]> {
  const body = await readResponse(await fetch(REVIEWS_URL, { headers: adminHeaders(adminId) }));
  if (typeof body !== "object" || body === null || !("reviews" in body) || !Array.isArray(body.reviews)) {
    throw new Error("Review moderation response is invalid.");
  }
  return body.reviews as ModeratedReview[];
}

export async function setReviewVisibility(adminId: string, reviewId: string, isHidden: boolean) {
  await readResponse(await fetch(`${REVIEWS_URL}/${encodeURIComponent(reviewId)}/moderation`, {
    method: "PATCH",
    headers: adminHeaders(adminId, true),
    body: JSON.stringify({ isHidden }),
  }));
}

export async function removeModeratedReview(adminId: string, reviewId: string) {
  await readResponse(await fetch(`${REVIEWS_URL}/${encodeURIComponent(reviewId)}`, {
    method: "DELETE",
    headers: adminHeaders(adminId),
  }));
}
