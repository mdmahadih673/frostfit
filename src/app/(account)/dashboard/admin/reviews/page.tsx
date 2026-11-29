import type { Metadata } from "next";

import { AdminReviewModeration } from "@/components/account/admin-review-moderation";
import { getRequiredSession } from "@/lib/get-required-session";

export const metadata: Metadata = { title: "Review moderation | FrostFit admin" };

export default async function AdminReviewsRoute() {
  const { user } = await getRequiredSession();
  return <AdminReviewModeration adminId={user.id} />;
}
