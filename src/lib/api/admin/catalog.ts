import { API_BASE_URL } from "@/lib/api/base-url";
import type { SellerProduct } from "@/lib/api/product/get-seller-products";

const CATALOG_URL = `${API_BASE_URL}/admin/seller-products`;

export type AdminCatalogUpdates = {
  categoryId?: string;
  season?: "Winter" | "Summer" | "Autumn" | "Spring" | "All season";
  discountPrice?: number;
  isFeatured?: boolean;
};

export async function updateAdminCatalogProduct(adminId: string, productId: string, updates: AdminCatalogUpdates): Promise<SellerProduct> {
  if (!adminId.trim()) throw new Error("Admin ID is required to manage the catalog.");
  const response = await fetch(`${CATALOG_URL}/${encodeURIComponent(productId)}/catalog`, {
    method: "PATCH",
    headers: { "x-admin-id": adminId, "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
      ? body.message
      : `Could not update catalog product (${response.status}).`;
    throw new Error(message);
  }
  if (typeof body !== "object" || body === null || !("product" in body)) throw new Error("Catalog update response is invalid.");
  return body.product as SellerProduct;
}
