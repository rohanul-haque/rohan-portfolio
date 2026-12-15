import { HeroEditor } from "@/components/dashboard/hero/hero-editor";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Hero" };

export default function HeroPage() {
  return <HeroEditor />;
}
