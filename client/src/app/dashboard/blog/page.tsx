import { Suspense } from "react";
import { PostsTable } from "@/components/dashboard/blog/posts-table";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Blog Posts" };

export default function BlogPage() {
  return (
    <Suspense>
      <PostsTable />
    </Suspense>
  );
}
