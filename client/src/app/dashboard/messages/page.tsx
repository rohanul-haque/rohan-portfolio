import { Suspense } from "react";
import { MessagesManager } from "@/components/dashboard/messages/messages-manager";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact & Messages" };

export default function MessagesPage() {
  return (
    <Suspense>
      <MessagesManager />
    </Suspense>
  );
}
