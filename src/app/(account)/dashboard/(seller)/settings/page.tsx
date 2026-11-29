import type { Metadata } from "next";

import { SellerSettingsPage } from "@/components/account/seller-workspace-pages";
import { getRequiredSellerSession } from "@/lib/get-required-session";

export const metadata: Metadata = {
  title: "Store settings | Seller dashboard",
  description: "Manage your FrostFit store profile settings.",
};

export default async function SettingsPage() {
  const { user } = await getRequiredSellerSession();
  return <SellerSettingsPage sellerId={user.id} />;
}
