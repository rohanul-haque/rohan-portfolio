import { SUBJECT_LABELS } from "@rohan/shared";
import type { AdminMessage } from "@/components/dashboard/messages/types";
import { relativeTime } from "@/lib/relative-time";
import { cn } from "@/lib/utils";

function Chip({ message }: { message: AdminMessage }) {
  const time = relativeTime(message.createdAt);
  const state = message.status === "unread" ? "New" : message.status === "replied" ? "Replied" : message.status === "archived" ? "Archived" : null;
  const color = message.status === "unread" ? "bg-accent-yellow" : message.status === "replied" ? "bg-accent-green" : "bg-background";
  return (
    <span className={cn("shrink-0 rounded-base border border-border px-1.5 py-0.5 font-mono text-xs text-main-foreground", color)}>
      {time}
      {state ? ` • ${state}` : ""}
    </span>
  );
}

type Props = { items: AdminMessage[]; selectedId: string | null; onSelect: (id: string) => void };

export function MessageList({ items, selectedId, onSelect }: Props) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((m) => {
        const unread = m.status === "unread";
        const selected = m._id === selectedId;
        return (
          <li key={m._id}>
            <button
              type="button"
              onClick={() => onSelect(m._id)}
              aria-current={selected ? "true" : undefined}
              className={cn(
                "flex w-full flex-col gap-1 rounded-base border-2 border-border p-3 text-left transition-colors hover:bg-main/15",
                selected ? "bg-main/25" : "bg-background",
                unread && "border-l-[6px] border-l-main",
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className={cn("min-w-0 truncate text-base", unread ? "font-heading" : "font-bold")}>{m.name}</span>
                <Chip message={m} />
              </span>
              <span className={cn("truncate font-heading text-base", !unread && "font-bold")}>{SUBJECT_LABELS[m.subject]}</span>
              <span className="truncate text-xs text-muted-foreground">{m.message.replace(/\s+/g, " ")}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
