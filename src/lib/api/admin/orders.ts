import { API_BASE_URL } from "@/lib/api/base-url";

export type AdminOrder = {
  _id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: Array<{
    productId: string;
    name: string;
    sku?: string;
    size?: string;
    color?: string;
    quantity: number;
    unitPrice: number;
    thumbnail?: string;
  }>;
  totalAmount: number;
  status: string;
  paymentMethod?: string;
  trackingUrl?: string;
  createdAt: string;
  shippingAddress?: {
    fullName?: string;
    phone?: string;
    address?: string;
    city?: string;
    postalCode?: string;
    note?: string;
  };
  returnRequest?: {
    status: string;
    reason: string;
    requestedAt: string;
    updatedAt?: string;
  } | null;
};

const ADMIN_ORDERS_URL = `${API_BASE_URL}/admin/orders`;

function headers(adminId: string, json = false) {
  if (!adminId.trim()) throw new Error("Admin ID is required to manage orders.");
  return { "x-admin-id": adminId, ...(json ? { "Content-Type": "application/json" } : {}) };
}

async function readResponse(response: Response) {
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
      ? body.message
      : `Order management request failed (${response.status}).`;
    throw new Error(message);
  }
  return body;
}

export async function getAdminOrders(adminId: string): Promise<AdminOrder[]> {
  const body = await readResponse(await fetch(ADMIN_ORDERS_URL, { headers: headers(adminId) }));
  if (typeof body !== "object" || body === null || !("orders" in body) || !Array.isArray(body.orders)) {
    throw new Error("Admin orders response is invalid.");
  }
  return body.orders as AdminOrder[];
}

export async function updateAdminOrder(
  adminId: string,
  orderId: string,
  update: { status: string } | { returnStatus: "approved" | "rejected" | "refunded" },
): Promise<AdminOrder> {
  const response = await fetch(`${ADMIN_ORDERS_URL}/${encodeURIComponent(orderId)}`, {
    method: "PATCH",
    headers: headers(adminId, true),
    body: JSON.stringify(update),
  });
  const body = await readResponse(response);
  if (typeof body !== "object" || body === null || !("order" in body)) throw new Error("Updated order response is invalid.");
  return body.order as AdminOrder;
}
