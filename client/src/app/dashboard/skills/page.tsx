import { SkillsEditor } from "@/components/dashboard/skills/skills-editor";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Skills" };

export default function SkillsPage() {
  return <SkillsEditor />;
}
