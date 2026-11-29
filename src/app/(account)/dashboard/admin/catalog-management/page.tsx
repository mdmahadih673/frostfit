import type { Metadata } from "next";

import { AdminCatalogManagement } from "@/components/account/admin-catalog-management";
import { AdminSellerProductPlanSettings } from "@/components/account/admin-seller-product-plan-settings";
import { getRequiredSession } from "@/lib/get-required-session";

export const metadata: Metadata = { title: "Catalog management | FrostFit admin" };

export default async function AdminCatalogManagementRoute() {
  const { user } = await getRequiredSession();
  return <div className="space-y-7"><AdminSellerProductPlanSettings adminId={user.id} /><AdminCatalogManagement adminId={user.id} /></div>;
}
