import { API_BASE_URL } from "@/lib/api/base-url";

export type AdminActivityEvent = {
  _id: string;
  action: "user_created" | "user_role_changed" | "product_approved" | "product_rejected" | "user_removed" | "payout_status_updated";
  actor: { id: string; name: string; email: string };
  target: { id: string; name: string; email?: string; role?: string; sellerId?: string };
  details?: { fromRole?: string; toRole?: string; reason?: string; fromStatus?: string; toStatus?: string; amount?: number };
  createdAt: string;
};

export async function getAdminActivity(adminId: string): Promise<AdminActivityEvent[]> {
  if (!adminId.trim()) throw new Error("Admin ID is required to view activity.");
  const response = await fetch(`${API_BASE_URL}/admin/activity`, {
    headers: { "x-admin-id": adminId },
    cache: "no-store",
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
      ? body.message
      : `Could not load admin activity (${response.status}).`;
    throw new Error(message);
  }
  if (typeof body !== "object" || body === null || !("events" in body) || !Array.isArray(body.events)) {
    throw new Error("Admin activity response is invalid.");
  }
  return body.events as AdminActivityEvent[];
}
