import type { Metadata } from "next";
import { PasswordCard } from "@/components/dashboard/settings/password-card";
import { SettingsForm } from "@/components/dashboard/settings/settings-form";

export const metadata: Metadata = { title: "Site Settings" };

export default function SettingsPage() {
  return (
    <>
      <SettingsForm />
      <div className="grid lg:grid-cols-2">
        <PasswordCard />
      </div>
    </>
  );
}
