import type { Metadata } from "next";
import { FooterInfoPage } from "@/components/home/footer-info-page";
import { footerPages } from "@/lib/footer-pages";

export const metadata: Metadata = { title: "Stockists | FrostFit", description: "Ask FrostFit about current product availability and stockists." };
export default function StockistsPage() { return <FooterInfoPage page={footerPages.stockists} />; }
