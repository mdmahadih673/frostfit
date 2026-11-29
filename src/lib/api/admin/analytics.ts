import { API_BASE_URL } from "@/lib/api/base-url";

export type DailyPlatformAnalytics = {
  date: string;
  sales: number;
  orders: number;
  customers: number;
  sellers: number;
};

export type PlatformAnalytics = {
  from: string;
  to: string;
  totals: { sales: number; orders: number; customers: number; sellers: number };
  daily: DailyPlatformAnalytics[];
};

export async function getPlatformAnalytics(adminId: string, from: string, to: string): Promise<PlatformAnalytics> {
  if (!adminId.trim()) throw new Error("Admin ID is required to view platform analytics.");
  const query = new URLSearchParams({ from, to });
  const response = await fetch(`${API_BASE_URL}/admin/analytics?${query}`, { headers: { "x-admin-id": adminId } });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
      ? body.message
      : `Could not load analytics (${response.status}).`;
    throw new Error(message);
  }
  if (typeof body !== "object" || body === null || !("daily" in body) || !Array.isArray(body.daily) || !("totals" in body)) {
    throw new Error("Platform analytics response is invalid.");
  }
  return body as PlatformAnalytics;
}
