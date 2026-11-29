import type { Metadata } from "next";

import { AdminSellerPayments } from "@/components/account/admin-seller-payments";
import { getRequiredSession } from "@/lib/get-required-session";

export const metadata: Metadata = { title: "Seller payments | FrostFit admin" };

export default async function AdminSellerPaymentsRoute() {
  const { user } = await getRequiredSession();
  return <AdminSellerPayments adminId={user.id} />;
}
