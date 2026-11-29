import type { Metadata } from "next";

import { AdminPayoutManagement } from "@/components/account/admin-payout-management";
import { getRequiredSession } from "@/lib/get-required-session";

export const metadata: Metadata = { title: "Payout requests | FrostFit admin" };

export default async function AdminPayoutsRoute() {
  const { user } = await getRequiredSession();
  return <AdminPayoutManagement adminId={user.id} />;
}
