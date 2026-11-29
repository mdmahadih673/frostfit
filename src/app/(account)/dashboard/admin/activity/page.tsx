import type { Metadata } from "next";

import { AdminActivityLog } from "@/components/account/admin-activity-log";
import { getRequiredSession } from "@/lib/get-required-session";

export const metadata: Metadata = { title: "Admin activity | FrostFit admin" };

export default async function AdminActivityRoute() {
  const { user } = await getRequiredSession();
  return <AdminActivityLog adminId={user.id} />;
}
