import type { Metadata } from "next";
import { FooterInfoPage } from "@/components/home/footer-info-page";
import { footerPages } from "@/lib/footer-pages";

export const metadata: Metadata = { title: "Size guide | FrostFit", description: "Tips for choosing a comfortable outerwear fit." };
export default function SizeGuidePage() { return <FooterInfoPage page={footerPages["size-guide"]} />; }
