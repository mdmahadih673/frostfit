import type { Metadata } from "next";
import { FooterInfoPage } from "@/components/home/footer-info-page";
import { footerPages } from "@/lib/footer-pages";

export const metadata: Metadata = { title: "Fabric care | FrostFit", description: "General tips for caring for your FrostFit outerwear." };
export default function FabricCarePage() { return <FooterInfoPage page={footerPages["fabric-care"]} />; }
