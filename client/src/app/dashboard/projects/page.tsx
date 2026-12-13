import { Suspense } from "react";
import { ProjectsTable } from "@/components/dashboard/projects/projects-table";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Projects Manager" };

export default function ProjectsPage() {
  return (
    <Suspense>
      <ProjectsTable />
    </Suspense>
  );
}
