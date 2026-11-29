import type { Metadata } from "next";

import { AdminCatalogHealth } from "@/components/account/admin-catalog-health";
import { getRequiredSession } from "@/lib/get-required-session";

export const metadata: Metadata = { title: "Catalog health | FrostFit admin" };

export default async function AdminCatalogRoute() {
  const { user } = await getRequiredSession();
  return <AdminCatalogHealth adminId={user.id} />;
}
