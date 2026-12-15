import { SettingsForm } from "@/components/dashboard/settings/settings-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Site Settings" };

export default function SettingsPage() {
  return <SettingsForm />;
}
