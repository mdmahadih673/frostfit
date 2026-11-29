import type { Metadata } from "next";

import { SellerReviewsPage } from "@/components/account/seller-workspace-pages";
import { getRequiredSellerSession } from "@/lib/get-required-session";

export const metadata: Metadata = {
  title: "Reviews | Seller dashboard",
  description: "Read customer ratings and reviews for your FrostFit products.",
};

export default async function ReviewsPage() {
  const { user } = await getRequiredSellerSession();
  return <SellerReviewsPage sellerId={user.id} />;
}
