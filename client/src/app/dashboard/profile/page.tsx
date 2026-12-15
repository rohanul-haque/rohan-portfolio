import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { PasswordCard } from "@/components/dashboard/settings/password-card";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <>
      <DashboardPageHeader title="Profile" description="Your account and sign-in security." />
      <div className="grid lg:grid-cols-2">
        <PasswordCard />
      </div>
    </>
  );
}
