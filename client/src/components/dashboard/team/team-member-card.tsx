"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import type { AdminTeamMember } from "@/components/dashboard/team/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { shortUrl, tileColor } from "@/lib/text";
import { cn } from "@/lib/utils";

const ROLE_COLORS = ["bg-main", "bg-accent-yellow", "bg-accent-green"] as const;
const CHIP = "rounded-base border border-border px-2 py-0.5 text-xs font-bold text-main-foreground";

type Props = { member: AdminTeamMember; index: number; onEdit: () => void; onDelete: () => void };

export function TeamMemberCard({ member, index, onEdit, onDelete }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: member._id });
  const handles = [member.socials?.github, member.socials?.linkedin, member.socials?.facebook].map(shortUrl).filter(Boolean);

  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("list-none", isDragging && "relative z-10 opacity-80")}>
      <Card className={cn("h-full justify-between gap-4 bg-secondary-background p-4 [--card-spacing:--spacing(4)]", !member.isVisible && "opacity-70")}>
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <div className={cn("relative size-14 shrink-0 overflow-hidden rounded-base border-2 border-border", tileColor(member.name))}>
                {member.photo ? (
                  <Image src={member.photo.url} alt="" fill unoptimized sizes="56px" className="object-cover object-top" />
                ) : (
                  <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-heading text-xl text-main-foreground">
                    {member.initials}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <h2 className="font-heading text-lg/6 font-bold">{member.name}</h2>
                <span className={cn(CHIP, "mt-1 inline-block", ROLE_COLORS[index % ROLE_COLORS.length])}>{member.role}</span>
              </div>
            </div>
            <span className="shrink-0 rounded-base border border-border bg-background px-2 py-0.5 font-mono text-xs font-bold">#{index + 1}</span>
          </div>
          {member.bio ? <p className="text-sm text-muted-foreground">{member.bio}</p> : null}
          {handles.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1 font-mono text-xs text-muted-foreground">
              {handles.map((h) => (
                <span key={h} className="rounded-base border border-border bg-background px-2 py-0.5">
                  {h}
                </span>
              ))}
            </div>
          ) : null}
        </div>
        <div className="flex items-center justify-between gap-2 border-t-2 border-border pt-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={`Drag to reorder ${member.name}`}
              className="flex size-11 cursor-grab touch-none items-center justify-center rounded-base border-2 border-transparent hover:border-border focus-visible:outline-2 focus-visible:outline-offset-2 active:cursor-grabbing"
              {...attributes}
              {...listeners}
            >
              <GripVertical aria-hidden="true" className="size-4" />
            </button>
            <span className={cn(CHIP, member.isVisible ? "bg-accent-green" : "bg-accent-pink")}>{member.isVisible ? "Visible" : "Hidden"}</span>
          </div>
          <div className="flex items-center gap-1">
            <Button type="button" variant="neutral" className="h-11 bg-background px-2 text-xs" onClick={onEdit}>
              <Pencil aria-hidden="true" className="size-4" />
              Edit
            </Button>
            <Button type="button" size="icon-lg" className="bg-accent-pink text-main-foreground" aria-label={`Delete ${member.name}`} onClick={onDelete}>
              <Trash2 aria-hidden="true" />
            </Button>
          </div>
        </div>
      </Card>
    </li>
  );
}

