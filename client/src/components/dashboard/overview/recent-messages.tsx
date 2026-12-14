import { SUBJECT_LABELS } from "@rohan/shared";
import { Inbox } from "lucide-react";
import Link from "next/link";
import type { StatsSummary } from "@/components/dashboard/overview/types";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { relativeTime } from "@/lib/relative-time";
import { cn } from "@/lib/utils";

const STATUS: Record<StatsSummary["recentMessages"][number]["status"], { label: string; className: string }> = {
  unread: { label: "Unread", className: "bg-accent-pink" },
  read: { label: "Read", className: "bg-background" },
  replied: { label: "Replied", className: "bg-accent-green" },
  archived: { label: "Archived", className: "bg-secondary-background" },
};

export function RecentMessages({ messages }: { messages: StatsSummary["recentMessages"] }) {
  return (
    <Card className="gap-0 overflow-hidden bg-secondary-background p-0 lg:col-span-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-border p-4">
        <div>
          <h2 className="font-heading text-xl">Recent Contact Messages</h2>
          <p className="text-sm text-muted-foreground">Latest client inquiries from the public Contact page</p>
        </div>
        <Link href="/dashboard/messages" className={cn(buttonVariants({ variant: "neutral", size: "sm" }), "bg-background")}>
          View All Messages
        </Link>
      </div>
      {messages.length === 0 ? (
        <div className="flex flex-col items-center gap-2 p-10 text-center text-muted-foreground">
          <Inbox aria-hidden="true" className="size-8" />
          <p className="font-bold text-foreground">No messages yet</p>
          <p className="text-sm">Inquiries from the Contact page will show up here.</p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="bg-main text-main-foreground hover:bg-main">
              <TableHead className="px-3 text-main-foreground uppercase">Sender &amp; Email</TableHead>
              <TableHead className="px-3 text-main-foreground uppercase">Subject</TableHead>
              <TableHead className="px-3 text-main-foreground uppercase">Category</TableHead>
              <TableHead className="px-3 text-main-foreground uppercase">Status</TableHead>
              <TableHead className="px-3 text-main-foreground uppercase">Received</TableHead>
              <TableHead className="px-3 text-right text-main-foreground uppercase">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {messages.map((m) => (
              <TableRow key={m._id}>
                <TableCell className="px-3">
                  <div className="font-bold">{m.name}</div>
                  <div className="font-mono text-xs text-muted-foreground">{m.email}</div>
                </TableCell>
                <TableCell className="max-w-28 truncate px-3" title={m.preview}>
                  {m.preview}
                </TableCell>
                <TableCell className="px-3 text-xs font-bold">{SUBJECT_LABELS[m.subject]}</TableCell>
                <TableCell className="px-3 whitespace-nowrap">
                  <Badge className={cn("text-main-foreground", STATUS[m.status].className, m.status === "read" && "text-foreground")}>{STATUS[m.status].label}</Badge>
                </TableCell>
                <TableCell className="px-3 font-mono text-xs whitespace-nowrap text-muted-foreground">
                  <time dateTime={m.createdAt}>{relativeTime(m.createdAt)}</time>
                </TableCell>
                <TableCell className="px-3 text-right whitespace-nowrap">
                  <Link href={`/dashboard/messages?id=${m._id}`} className={cn(buttonVariants({ variant: "neutral", size: "sm" }), "bg-background")}>
                    View
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}

export function RecentMessagesSkeleton() {
  return (
    <Card aria-hidden="true" className="gap-3 bg-secondary-background p-4 lg:col-span-8">
      <Skeleton className="h-6 w-60" />
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </Card>
  );
}
