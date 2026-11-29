import type { Metadata } from "next";

import { AdminPendingProducts } from "@/components/account/admin-pending-products";
import { getRequiredSession } from "@/lib/get-required-session";

export const metadata: Metadata = { title: "Pending products | FrostFit admin" };

export default async function AdminPendingProductsRoute() {
  const { user } = await getRequiredSession();
  return <AdminPendingProducts adminId={user.id} />;
}
