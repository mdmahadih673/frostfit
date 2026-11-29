import type { Metadata } from "next";

import { AdminPlatformAnalytics } from "@/components/account/admin-platform-analytics";
import { getRequiredSession } from "@/lib/get-required-session";

export const metadata: Metadata = { title: "Platform analytics | FrostFit admin" };

export default async function AdminAnalyticsRoute() {
  const { user } = await getRequiredSession();
  return <AdminPlatformAnalytics adminId={user.id} />;
}
