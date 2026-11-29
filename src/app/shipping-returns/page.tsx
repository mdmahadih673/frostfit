import type { Metadata } from "next";
import { FooterInfoPage } from "@/components/home/footer-info-page";
import { footerPages } from "@/lib/footer-pages";

export const metadata: Metadata = { title: "Shipping & returns | FrostFit", description: "Find FrostFit delivery and return request information." };
export default function ShippingReturnsPage() { return <FooterInfoPage page={footerPages["shipping-returns"]} />; }
