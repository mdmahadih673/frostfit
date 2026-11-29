import { API_BASE_URL } from "@/lib/api/base-url";

export type ManagedSeller = {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: string;
  status: "active" | "suspended";
  createdAt: string | null;
  totalProducts: number;
  activeProducts: number;
  pendingProducts: number;
  suspendedProducts: number;
  rejectedProducts: number;
  orderCount: number;
  salesTotal: number;
  lastActivityAt: string | null;
};

const SELLERS_URL = `${API_BASE_URL}/admin/sellers`;

function adminHeaders(adminId: string, json = false) {
  if (!adminId.trim()) throw new Error("Admin ID is required to manage sellers.");
  return { "x-admin-id": adminId, ...(json ? { "Content-Type": "application/json" } : {}) };
}

async function readResponse(response: Response) {
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
      ? body.message
      : `Seller management request failed (${response.status}).`;
    throw new Error(message);
  }
  return body;
}

export async function getManagedSellers(adminId: string): Promise<ManagedSeller[]> {
  const body = await readResponse(await fetch(SELLERS_URL, { headers: adminHeaders(adminId) }));
  if (typeof body !== "object" || body === null || !("sellers" in body) || !Array.isArray(body.sellers)) {
    throw new Error("Seller management response is invalid.");
  }
  return body.sellers as ManagedSeller[];
}

export async function setManagedSellerStatus(adminId: string, sellerId: string, status: "active" | "suspended") {
  await readResponse(await fetch(`${SELLERS_URL}/${encodeURIComponent(sellerId)}/status`, {
    method: "PATCH",
    headers: adminHeaders(adminId, true),
    body: JSON.stringify({ status }),
  }));
}
