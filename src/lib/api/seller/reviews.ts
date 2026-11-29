import { API_BASE_URL } from "@/lib/api/base-url";

export type SellerProductReview = {
  _id: string;
  productId: string;
  productName: string;
  productThumbnail: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string | null;
  updatedAt: string | null;
};

export type SellerReviewsSummary = {
  reviews: SellerProductReview[];
  reviewCount: number;
  averageRating: number;
};

export async function getSellerReviews(sellerId: string): Promise<SellerReviewsSummary> {
  if (!sellerId.trim()) throw new Error("Seller ID is required to view reviews.");
  const response = await fetch(`${API_BASE_URL}/api/seller/reviews`, {
    headers: { "x-seller-id": sellerId },
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
      ? body.message
      : `Could not load reviews (${response.status}).`;
    throw new Error(message);
  }
  if (typeof body !== "object" || body === null || !("reviews" in body) || !Array.isArray(body.reviews)) {
    throw new Error("Seller reviews response is invalid.");
  }
  return body as SellerReviewsSummary;
}
