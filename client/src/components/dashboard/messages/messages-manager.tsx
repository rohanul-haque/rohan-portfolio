"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCheck, MailOpen } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { CONTACT_FORM_ID, ContactSettingsCard } from "@/components/dashboard/messages/contact-settings-card";
import { MessageList } from "@/components/dashboard/messages/message-list";
import { MessageReader } from "@/components/dashboard/messages/message-reader";
import {
  MESSAGES_KEY,
  MESSAGES_LIST_KEY,
  MESSAGES_PAGE_SIZE,
  MESSAGES_UNREAD_KEY,
  type AdminMessage,
  type AdminMessagesMeta,
  type AdminMessagesPage,
} from "@/components/dashboard/messages/types";
import { SearchInput } from "@/components/dashboard/search-input";
import { SectionVisibilitySwitch } from "@/components/dashboard/section-visibility-switch";
import { StatusTabs } from "@/components/dashboard/status-tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { adminApi, adminApiWithMeta, AdminApiError } from "@/lib/admin-api";
import { cn } from "@/lib/utils";

const TAB_ITEMS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "replied", label: "Replied" },
  { value: "archived", label: "Archived" },
];

export function MessagesManager() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const status = searchParams.get("status") ?? "all";
  const q = searchParams.get("q") ?? "";
  const id = searchParams.get("id");
  const [savingContact, setSavingContact] = useState(false);

  const { data, error, isPending } = useQuery({
    queryKey: [...MESSAGES_LIST_KEY, status, q],
    queryFn: () => {
      const params = new URLSearchParams({ status, limit: String(MESSAGES_PAGE_SIZE) });
      if (q) params.set("q", q);
      return adminApiWithMeta<AdminMessage[], AdminMessagesMeta>(`/messages?${params.toString()}`).then(({ data: items, meta }): AdminMessagesPage => ({ items, meta }));
    },
    placeholderData: (prev) => prev,
  });
  const items = data?.items ?? [];
  const unread = data?.meta.counts.unread ?? 0;

  const select = (next: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next) params.set("id", next);
    else params.delete("id");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const markAll = useMutation({
    mutationFn: () => adminApi<{ modified: number }>("/messages/mark-all-read", { method: "POST" }),
    onSuccess: ({ modified }) => {
      void queryClient.invalidateQueries({ queryKey: MESSAGES_KEY });
      void queryClient.invalidateQueries({ queryKey: MESSAGES_UNREAD_KEY });
      toast.add({ type: "success", title: modified ? `${modified} message${modified === 1 ? "" : "s"} marked as read` : "Nothing to mark — all caught up" });
    },
    onError: (err) => toast.add({ type: "error", title: "Could not mark messages as read", description: err.message }),
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-[28px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">Contact &amp; Messages</h1>
            <SectionVisibilitySwitch sectionKey="contact" show="chip" chipLabel="Section Visible" />
            {data ? <span className="rounded-base border border-border bg-accent-yellow px-2 py-0.5 text-xs font-bold tabular-nums text-main-foreground">{unread} Unread</span> : null}
          </div>
          <p className="mt-1 text-base text-muted-foreground">Review client inquiries submitted from your portfolio and manage your public contact details.</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <SectionVisibilitySwitch sectionKey="contact" show="control" />
          <Button type="button" variant="neutral" className="h-11 px-4 whitespace-nowrap" disabled={markAll.isPending || unread === 0} onClick={() => markAll.mutate()}>
            <CheckCheck aria-hidden="true" />
            Mark All Read
          </Button>
          <Button type="submit" form={CONTACT_FORM_ID} className="h-11 px-6 whitespace-nowrap" disabled={savingContact}>
            {savingContact ? "Saving…" : "Save Contact Info"}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusTabs pills items={TAB_ITEMS} counts={data?.meta.counts} />
        <SearchInput placeholder="Search messages..." className="min-w-60 bg-secondary-background sm:w-72" />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section aria-label="Inbox list" className={cn("flex flex-col gap-3 rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow lg:col-span-5", id && "max-lg:hidden")}>
          {error && !data ? (
            <Alert variant="destructive">
              <AlertDescription className="text-white">{error instanceof AdminApiError ? error.message : "Could not load messages."}</AlertDescription>
            </Alert>
          ) : isPending ? (
            <div className="flex flex-col gap-3" aria-busy="true">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : items.length === 0 ? (
            <p className="rounded-base border-2 border-dashed border-border bg-background p-8 text-center text-sm font-bold text-muted-foreground">
              {q || status !== "all" ? "No messages match this filter." : "No messages yet. Inquiries from your contact form land here."}
            </p>
          ) : (
            <MessageList items={items} selectedId={id} onSelect={select} />
          )}
          {data && data.meta.total > MESSAGES_PAGE_SIZE ? <p className="text-xs text-muted-foreground">Showing the latest {MESSAGES_PAGE_SIZE} of {data.meta.total}. Use search to narrow down.</p> : null}
        </section>

        <section aria-label="Selected message" className={cn("rounded-base border-2 border-border bg-secondary-background p-4 shadow-shadow md:p-6 lg:col-span-7", !id && "max-lg:hidden")}>
          {id ? (
            <MessageReader key={id} id={id} onBack={() => select(null)} onDeleted={() => select(null)} />
          ) : (
            <div className="flex flex-col items-center gap-2 py-16 text-center text-muted-foreground">
              <MailOpen aria-hidden="true" className="size-10" />
              <p className="font-heading text-lg text-foreground">Select a message</p>
              <p className="text-sm">Pick one from the inbox to read it and reply.</p>
            </div>
          )}
        </section>
      </div>

      <ContactSettingsCard onSavingChange={setSavingContact} />
    </div>
  );
}
