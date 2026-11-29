import type { Metadata } from "next";
import { FooterInfoPage } from "@/components/home/footer-info-page";
import { footerPages } from "@/lib/footer-pages";

export const metadata: Metadata = { title: "Journal | FrostFit", description: "Field notes on winter layers, cold days, and caring for outerwear." };
export default function JournalPage() { return <FooterInfoPage page={footerPages.journal} />; }
