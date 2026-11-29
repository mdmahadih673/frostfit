import type { Metadata } from "next";

import { AdminHeroBannerSettings } from "@/components/account/admin-hero-banner-settings";
import { getRequiredSession } from "@/lib/get-required-session";

export const metadata: Metadata = { title: "Hero banner | FrostFit admin" };

export default async function AdminHeroBannerPage() {
  const { user } = await getRequiredSession();
  return <AdminHeroBannerSettings adminId={user.id} />;
}
