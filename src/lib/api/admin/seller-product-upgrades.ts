import { API_BASE_URL } from "@/lib/api/base-url";

export type SellerProductUpgradePayment = {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerEmail: string;
  amount: number;
  currency: string;
  transactionId: string;
  stripeSessionId: string;
  paidAt: string | null;
  status: "paid";
};

export type SellerProductUpgradeSummary = {
  totalPayments: number;
  revenueByCurrency: Array<{ currency: string; total: number; count: number }>;
};

async function readResponse<T>(response: Response): Promise<T> {
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
      ? body.message
      : `Payment request failed (${response.status}).`;
    throw new Error(message);
  }
  return body as T;
}

export async function getSellerProductUpgradePayments(adminId: string) {
  if (!adminId.trim()) throw new Error("Admin ID is required to view payments.");
  return readResponse<{ payments: SellerProductUpgradePayment[]; summary: SellerProductUpgradeSummary }>(await fetch(`${API_BASE_URL}/admin/seller-product-upgrades`, {
    headers: { "x-admin-id": adminId }, cache: "no-store",
  }));
}
