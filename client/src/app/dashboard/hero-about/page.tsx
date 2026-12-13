import { HeroAboutEditor } from "@/components/dashboard/hero-about/hero-about-editor";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Hero & About" };

export default function HeroAboutPage() {
  return <HeroAboutEditor />;
}
