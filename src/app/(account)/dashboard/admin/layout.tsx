import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";

import { AdminDashboardLayout } from "@/components/account/admin-dashboard-layout";
import { getRequiredSession } from "@/lib/get-required-session";
import { USER_ROLES } from "@/lib/user-roles";

export default function AdminPagesLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<div className="min-h-screen bg-[#f1f2ef] p-8 text-[#788079]">Loading admin workspace…</div>}><AdminWorkspaceGuard>{children}</AdminWorkspaceGuard></Suspense>;
}

async function AdminWorkspaceGuard({ children }: { children: ReactNode }) {
  const { user } = await getRequiredSession();
  if (user.role !== USER_ROLES.admin) redirect("/dashboard");
  return <AdminDashboardLayout name={user.name?.trim() || user.email} email={user.email}>{children}</AdminDashboardLayout>;
}
