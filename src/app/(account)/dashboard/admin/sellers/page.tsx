import type { Metadata } from "next";

import { AdminSellerManagement } from "@/components/account/admin-seller-management";
import { getRequiredSession } from "@/lib/get-required-session";

export const metadata: Metadata = { title: "Seller management | FrostFit admin" };

export default async function AdminSellersRoute() {
  const { user } = await getRequiredSession();
  return <AdminSellerManagement adminId={user.id} />;
}
