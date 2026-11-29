import type { Metadata } from "next";

import { AdminUsersManagement } from "@/components/account/admin-users-management";
import { getRequiredSession } from "@/lib/get-required-session";

export const metadata: Metadata = { title: "Users | FrostFit admin" };

export default async function AdminUsersRoute() {
  const { user } = await getRequiredSession();
  return <AdminUsersManagement adminId={user.id} />;
}
