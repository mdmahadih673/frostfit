import type { FooterPageContent } from "@/lib/footer-pages";

export async function getPrivacyPolicy(): Promise<FooterPageContent> {
  const response = await fetch("/api/privacy-policy", { cache: "no-store" });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
      ? body.message
      : `Privacy policy request failed (${response.status}).`;
    throw new Error(message);
  }
  if (typeof body !== "object" || body === null || !("policy" in body)) throw new Error("Privacy policy response is invalid.");
  return body.policy as FooterPageContent;
}
