import type { Metadata } from "next";

import { AdminRecentListings } from "@/components/account/admin-recent-listings";
import { getRequiredSession } from "@/lib/get-required-session";

export const metadata: Metadata = { title: "Recent listings | FrostFit admin" };

export default async function AdminRecentListingsRoute() {
  const { user } = await getRequiredSession();
  return <AdminRecentListings adminId={user.id} />;
}
