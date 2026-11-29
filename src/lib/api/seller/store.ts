import { API_BASE_URL } from "@/lib/api/base-url";

export type SellerStoreSettings = {
  storeName: string;
  contactEmail: string;
  description: string;
  updatedAt: string | null;
};

export type SellerPayoutRequest = {
  _id: string;
  amount: number;
  status: "pending" | "processing" | "paid" | "completed" | "rejected";
  createdAt: string;
  updatedAt: string;
  reviewReason?: string;
};

export type SellerPayoutSummary = {
  earned: number;
  committed: number;
  available: number;
  requests: SellerPayoutRequest[];
};

async function readResponse<T>(response: Response): Promise<T> {
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
      ? body.message
      : `Seller request failed (${response.status}).`;
    throw new Error(message);
  }
  return body as T;
}

function sellerHeaders(sellerId: string, json = false) {
  if (!sellerId.trim()) throw new Error("Seller ID is required.");
  return { "x-seller-id": sellerId, ...(json ? { "Content-Type": "application/json" } : {}) };
}

export async function getSellerStoreSettings(sellerId: string): Promise<SellerStoreSettings> {
  const body = await readResponse<{ settings: SellerStoreSettings }>(await fetch(`${API_BASE_URL}/api/seller/settings`, { headers: sellerHeaders(sellerId), cache: "no-store" }));
  return body.settings;
}

export async function saveSellerStoreSettings(sellerId: string, settings: Pick<SellerStoreSettings, "storeName" | "contactEmail" | "description">): Promise<SellerStoreSettings> {
  const body = await readResponse<{ settings: SellerStoreSettings }>(await fetch(`${API_BASE_URL}/api/seller/settings`, {
    method: "PUT",
    headers: sellerHeaders(sellerId, true),
    body: JSON.stringify(settings),
  }));
  return body.settings;
}

export async function getSellerPayoutSummary(sellerId: string): Promise<SellerPayoutSummary> {
  return readResponse<SellerPayoutSummary>(await fetch(`${API_BASE_URL}/api/seller/payouts`, { headers: sellerHeaders(sellerId), cache: "no-store" }));
}

export async function requestSellerPayout(sellerId: string): Promise<SellerPayoutRequest> {
  const body = await readResponse<{ request: SellerPayoutRequest }>(await fetch(`${API_BASE_URL}/api/seller/payouts/requests`, {
    method: "POST",
    headers: sellerHeaders(sellerId, true),
    body: JSON.stringify({}),
  }));
  return body.request;
}
