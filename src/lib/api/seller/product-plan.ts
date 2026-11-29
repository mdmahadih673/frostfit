import { API_BASE_URL } from "@/lib/api/base-url";

export type SellerProductPlan = {
  freeProductLimit: number;
  upgradeAmount: number;
  currency: "bdt" | "usd";
  productCount: number;
  hasUnlimited: boolean;
  remaining: number | null;
  checkoutEnabled: boolean;
};

async function readResponse<T>(response: Response): Promise<T> {
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
      ? body.message
      : `Product plan request failed (${response.status}).`;
    throw new Error(message);
  }
  return body as T;
}

function sellerHeaders(sellerId: string, json = false) {
  if (!sellerId.trim()) throw new Error("Seller ID is required.");
  return { "x-seller-id": sellerId, ...(json ? { "Content-Type": "application/json" } : {}) };
}

export async function getSellerProductPlan(sellerId: string) {
  return readResponse<SellerProductPlan>(await fetch(`${API_BASE_URL}/api/seller/product-plan`, {
    headers: sellerHeaders(sellerId), cache: "no-store",
  }));
}

export async function startSellerProductPlanCheckout(sellerId: string) {
  const body = await readResponse<{ url: string }>(await fetch(`${API_BASE_URL}/api/seller/product-plan/checkout`, {
    method: "POST", headers: sellerHeaders(sellerId, true), body: JSON.stringify({}),
  }));
  return body.url;
}

export async function verifySellerProductCheckout(sellerId: string, sessionId: string) {
  return readResponse<{ verified: boolean }>(await fetch(`${API_BASE_URL}/api/seller/product-plan/verify-checkout?session_id=${encodeURIComponent(sessionId)}`, {
    headers: sellerHeaders(sellerId), cache: "no-store",
  }));
}
