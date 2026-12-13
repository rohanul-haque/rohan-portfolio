import { TeamManager } from "@/components/dashboard/team/team-manager";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Core Team" };

export default function TeamPage() {
  return <TeamManager />;
}
