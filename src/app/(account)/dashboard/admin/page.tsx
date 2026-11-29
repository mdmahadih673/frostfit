import type { Metadata } from "next";

import { AdminOverviewPage } from "@/components/account/admin-overview-page";
import { getRequiredSession } from "@/lib/get-required-session";

export const metadata: Metadata = { title: "Admin overview | FrostFit" };

export default async function AdminOverviewRoute() {
  const { user } = await getRequiredSession();
  return <AdminOverviewPage adminId={user.id} name={user.name?.trim() || user.email} />;
}
