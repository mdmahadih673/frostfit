import type { Metadata } from "next";
import { FooterInfoPage } from "@/components/home/footer-info-page";
import { footerPages } from "@/lib/footer-pages";

export const metadata: Metadata = { title: "Careers | FrostFit", description: "Get in touch with FrostFit about future opportunities." };
export default function CareersPage() { return <FooterInfoPage page={footerPages.careers} />; }
