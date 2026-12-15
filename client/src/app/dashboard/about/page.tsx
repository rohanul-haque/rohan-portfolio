import { AboutEditor } from "@/components/dashboard/about/about-editor";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return <AboutEditor />;
}
