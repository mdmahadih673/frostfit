import type { Metadata } from "next";

import { SellerPayoutsPage } from "@/components/account/seller-workspace-pages";
import { getRequiredSellerSession } from "@/lib/get-required-session";

export const metadata: Metadata = {
  title: "Payouts | Seller dashboard",
  description: "Review payout status for your FrostFit store.",
};

export default async function PayoutsPage() {
  const { user } = await getRequiredSellerSession();
  return <SellerPayoutsPage sellerId={user.id} />;
}
