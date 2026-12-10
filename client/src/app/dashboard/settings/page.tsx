import type { Metadata } from "next";
import { SettingsForm } from "@/components/dashboard/settings/settings-form";

export const metadata: Metadata = { title: "Site Settings" };

export default function SettingsPage() {
  return <SettingsForm />;
}
