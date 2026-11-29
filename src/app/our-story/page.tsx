import type { Metadata } from "next";
import { FooterInfoPage } from "@/components/home/footer-info-page";
import { footerPages } from "@/lib/footer-pages";

export const metadata: Metadata = { title: "Our story | FrostFit", description: "Learn about the FrostFit approach to considered winter outerwear." };
export default function OurStoryPage() { return <FooterInfoPage page={footerPages["our-story"]} />; }
