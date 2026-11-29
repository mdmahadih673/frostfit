import type { Metadata } from "next";
import { FooterInfoPage } from "@/components/home/footer-info-page";
import { footerPages } from "@/lib/footer-pages";

export const metadata: Metadata = { title: "Contact | FrostFit", description: "Contact FrostFit about products, orders, or sizing." };
export default function ContactPage() { return <FooterInfoPage page={footerPages.contact} />; }
