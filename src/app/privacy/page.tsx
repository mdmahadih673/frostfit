import type { Metadata } from "next";

import { PrivacyPolicyPage } from "@/components/home/privacy-policy-page";

export const metadata: Metadata = {
  title: "Privacy policy | FrostFit",
  description: "Learn how FrostFit uses account, order, and seller information.",
};

export default function PrivacyRoute() {
  return <PrivacyPolicyPage />;
}
