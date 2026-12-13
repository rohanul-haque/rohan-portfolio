"use client";

import { BUDGET_LABELS, SUBJECT_LABELS } from "@rohan/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, ArrowLeft, ArchiveRestore, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDelete } from "@/components/dashboard/confirm-delete";
import {
  MESSAGES_KEY,
  MESSAGES_UNREAD_KEY,
  messageDetailKey,
  type AdminMessageDetail,
  type MessageStatus,
} from "@/components/dashboard/messages/types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { adminApi, AdminApiError } from "@/lib/admin-api";
import { fullDateTime } from "@/lib/relative-time";

type Props = { id: string; onBack: () => void; onDeleted: () => void };

export function MessageReader({ id, onBack, onDeleted }: Props) {
  const queryClient = useQueryClient();
  const detailKey = messageDetailKey(id);
  const [draft, setDraft] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const refreshLists = () => {
    void queryClient.invalidateQueries({ queryKey: MESSAGES_KEY, predicate: (q) => q.queryKey[1] !== "detail" });
  };

  // Opening a message marks it read on the server, so the list and the sidebar badge refresh afterwards.
  const { data, error, isPending } = useQuery({
    queryKey: detailKey,
    queryFn: async () => {
      const message = await adminApi<AdminMessageDetail>(`/messages/${id}`);
      refreshLists();
      void queryClient.invalidateQueries({ queryKey: MESSAGES_UNREAD_KEY });
      return message;
    },
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  const setStatus = useMutation({
    mutationFn: (status: MessageStatus) => adminApi<AdminMessageDetail>(`/messages/${id}`, { method: "PATCH", body: { status } }),
    onSuccess: (updated, status) => {
      queryClient.setQueryData<AdminMessageDetail>(detailKey, (old) => (old ? { ...old, status: updated.status } : old));
      refreshLists();
      void queryClient.invalidateQueries({ queryKey: MESSAGES_UNREAD_KEY });
      toast.add({ type: "success", title: status === "unread" ? "Marked as unread" : status === "archived" ? "Message archived" : "Message restored" });
    },
    onError: (err) => toast.add({ type: "error", title: "Could not update the message", description: err.message }),
  });

  const sendReply = useMutation({
    mutationFn: (body: string) => adminApi<AdminMessageDetail>(`/messages/${id}/reply`, { method: "POST", body: { body } }),
    onMutate: () => setReplyError(null),
    onSuccess: (updated) => {
      queryClient.setQueryData<AdminMessageDetail>(detailKey, (old) => (old ? { ...old, status: updated.status, replies: updated.replies } : old));
      setDraft("");
      refreshLists();
      toast.add({ type: "success", title: "Reply sent", description: `Emailed to ${updated.email}` });
    },
    onError: (err) => setReplyError(err instanceof AdminApiError ? err.message : "The reply could not be sent."),
  });

  const remove = useMutation({
    mutationFn: () => adminApi<void>(`/messages/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      setConfirmDelete(false);
      queryClient.removeQueries({ queryKey: detailKey });
      refreshLists();
      void queryClient.invalidateQueries({ queryKey: MESSAGES_UNREAD_KEY });
      toast.add({ type: "success", title: "Message deleted" });
      onDeleted();
    },
    onError: (err) => toast.add({ type: "error", title: "Could not delete the message", description: err.message }),
  });

  const back = (
    <Button type="button" variant="neutral" size="sm" className="self-start lg:hidden" onClick={onBack}>
      <ArrowLeft aria-hidden="true" />
      All messages
    </Button>
  );

  if (isPending) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        {back}
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }
  if (error || !data) {
    return (
      <div className="flex flex-col gap-4">
        {back}
        <Alert variant="destructive">
          <AlertDescription className="text-white">{error instanceof AdminApiError ? error.message : "Could not load this message."}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const firstName = data.name.split(" ")[0] ?? data.name;
  const archived = data.status === "archived";

  return (
    <div className="flex flex-col gap-4">
      {back}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-border pb-3">
        <div className="min-w-0">
          <h2 className="font-heading text-2xl/8">{SUBJECT_LABELS[data.subject]}</h2>
          <p className="mt-1 break-words font-mono text-xs text-muted-foreground">
            From: {data.name} &lt;{data.email}&gt; • {fullDateTime(data.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {data.budget ? (
            <span className="rounded-base border border-border bg-accent-yellow px-2 py-0.5 text-xs font-bold text-main-foreground">Budget: {BUDGET_LABELS[data.budget]}</span>
          ) : null}
          <span className="rounded-base border border-border bg-background px-2 py-0.5 text-xs font-bold">{SUBJECT_LABELS[data.subject]}</span>
        </div>
      </div>

      {/* Plain text only — never HTML. */}
      <div className="whitespace-pre-wrap break-words rounded-base border-2 border-border bg-background p-4 text-base leading-relaxed">{data.message}</div>

      {data.replies.length > 0 ? (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold uppercase">Your replies</span>
          {data.replies.map((r) => (
            <div key={r.sentAt} className="rounded-base border-2 border-border bg-accent-green/25 p-3 text-sm">
              <p className="mb-1 font-mono text-xs text-muted-foreground">Sent {fullDateTime(r.sentAt)}</p>
              <p className="whitespace-pre-wrap break-words">{r.body}</p>
            </div>
          ))}
        </div>
      ) : null}

      <form
        className="flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim().length >= 2) sendReply.mutate(draft.trim());
        }}
      >
        <label htmlFor="quick-reply" className="text-xs font-bold uppercase">
          Quick Reply
        </label>
        <Textarea id="quick-reply" rows={3} maxLength={5000} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Write a quick reply to ${firstName}...`} />
        {replyError ? (
          <Alert variant="destructive">
            <AlertDescription className="text-white">{replyError}</AlertDescription>
          </Alert>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-border pt-3">
          <div className="flex flex-wrap gap-2">
            <Button type="submit" className="h-11 px-4" disabled={sendReply.isPending || draft.trim().length < 2}>
              <Send aria-hidden="true" />
              {sendReply.isPending ? "Sending…" : "Send Reply"}
            </Button>
            <Button type="button" variant="neutral" className="h-11 px-4" render={<a href={`mailto:${data.email}?subject=${encodeURIComponent(`Re: ${SUBJECT_LABELS[data.subject]}`)}`} />}>
              Open Mail App
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="neutral" className="h-11 px-4" disabled={setStatus.isPending || data.status === "unread"} onClick={() => setStatus.mutate("unread")}>
              Mark Unread
            </Button>
            <Button type="button" variant="neutral" className="h-11 px-4" disabled={setStatus.isPending} onClick={() => setStatus.mutate(archived ? "read" : "archived")}>
              {archived ? <ArchiveRestore aria-hidden="true" /> : <Archive aria-hidden="true" />}
              {archived ? "Unarchive" : "Archive"}
            </Button>
            <Button type="button" className="h-11 bg-accent-pink px-4" onClick={() => setConfirmDelete(true)}>
              <Trash2 aria-hidden="true" />
              Delete
            </Button>
          </div>
        </div>
      </form>

      <ConfirmDelete
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        itemName={`the message from ${data.name}`}
        description="This permanently removes the message and its replies. It cannot be undone."
        onConfirm={() => remove.mutate()}
      />
    </div>
  );
}
