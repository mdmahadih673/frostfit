import { API_BASE_URL } from "@/lib/api/base-url";

export type AdminSellerProductPlan = {
  freeProductLimit: number;
  upgradeAmount: number;
  currency: "bdt" | "usd";
  stripeConfigured: boolean;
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

function adminHeaders(adminId: string, json = false) {
  if (!adminId.trim()) throw new Error("Admin ID is required.");
  return { "x-admin-id": adminId, ...(json ? { "Content-Type": "application/json" } : {}) };
}

export async function getAdminSellerProductPlan(adminId: string) {
  return readResponse<AdminSellerProductPlan>(await fetch(`${API_BASE_URL}/admin/seller-product-plan`, {
    headers: adminHeaders(adminId), cache: "no-store",
  }));
}

export async function saveAdminSellerProductPlan(adminId: string, settings: Pick<AdminSellerProductPlan, "upgradeAmount" | "currency">) {
  return readResponse<AdminSellerProductPlan>(await fetch(`${API_BASE_URL}/admin/seller-product-plan`, {
    method: "PATCH",
    headers: adminHeaders(adminId, true),
    body: JSON.stringify(settings),
  }));
}
