import { ExperienceManager } from "@/components/dashboard/experience/experience-manager";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Experience & Education" };

export default function ExperiencePage() {
  return <ExperienceManager />;
}
