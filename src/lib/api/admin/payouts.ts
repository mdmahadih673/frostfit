import { API_BASE_URL } from "@/lib/api/base-url";

export type AdminPayoutRequest = {
  _id: string;
  amount: number;
  status: "pending" | "processing" | "paid" | "completed" | "rejected";
  createdAt: string;
  updatedAt: string;
  reviewReason?: string;
  seller: { id: string; name: string; email: string };
};

const PAYOUTS_URL = `${API_BASE_URL}/admin/payout-requests`;

async function readResponse<T>(response: Response): Promise<T> {
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
      ? body.message
      : `Payout request failed (${response.status}).`;
    throw new Error(message);
  }
  return body as T;
}

function adminHeaders(adminId: string, json = false) {
  if (!adminId.trim()) throw new Error("Admin ID is required to manage payout requests.");
  return { "x-admin-id": adminId, ...(json ? { "Content-Type": "application/json" } : {}) };
}

export async function getAdminPayoutRequests(adminId: string): Promise<AdminPayoutRequest[]> {
  const body = await readResponse<{ requests: AdminPayoutRequest[] }>(await fetch(PAYOUTS_URL, { headers: adminHeaders(adminId), cache: "no-store" }));
  return body.requests;
}

export async function updateAdminPayoutRequest(adminId: string, requestId: string, status: "processing" | "paid" | "rejected", reason = ""): Promise<AdminPayoutRequest> {
  const body = await readResponse<{ request: AdminPayoutRequest }>(await fetch(`${PAYOUTS_URL}/${encodeURIComponent(requestId)}`, {
    method: "PATCH",
    headers: adminHeaders(adminId, true),
    body: JSON.stringify({ status, reason }),
  }));
  return body.request;
}
