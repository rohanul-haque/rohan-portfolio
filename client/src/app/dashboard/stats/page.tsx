import { StatsEditor } from "@/components/dashboard/stats/stats-editor";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Stats" };

export default function StatsPage() {
  return <StatsEditor />;
}
