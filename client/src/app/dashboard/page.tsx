import { FilePlus2, Plus } from "lucide-react";
import Link from "next/link";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { OverviewDashboard } from "@/components/dashboard/overview/overview-dashboard";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Overview" };

export default function DashboardOverviewPage() {
  return (
    <div className="flex flex-col gap-8">
      <DashboardPageHeader
        title="Dashboard Overview"
        description="Real-time snapshot of your portfolio sections, publishing velocity, and client inquiries."
        actions={
          <>
            <Button nativeButton={false} render={<Link href="/dashboard/projects?new=1" />}>
              <Plus aria-hidden="true" />
              Add Project
            </Button>
            <Button variant="neutral" nativeButton={false} render={<Link href="/dashboard/blog?new=1" />}>
              <FilePlus2 aria-hidden="true" />
              Write Blog Post
            </Button>
          </>
        }
      />
      <OverviewDashboard />
    </div>
  );
}
