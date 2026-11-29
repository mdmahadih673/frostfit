import type { Metadata } from "next";

import { AdminCatalogManagement } from "@/components/account/admin-catalog-management";
import { getRequiredSession } from "@/lib/get-required-session";

export const metadata: Metadata = { title: "Catalog management | FrostFit admin" };

export default async function AdminCatalogManagementRoute() {
  const { user } = await getRequiredSession();
  return <AdminCatalogManagement adminId={user.id} />;
}
