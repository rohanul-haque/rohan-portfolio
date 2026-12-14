"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useBrand } from "@/hooks/use-brand";
import { cn } from "@/lib/utils";

/** The site logo (as on the public navbar) in a bordered square, used across the dashboard chrome. */
export function BrandAvatar({ className }: { className?: string }) {
  const { label, logoUrl } = useBrand();
  return (
    <Avatar className={cn("size-11 overflow-hidden rounded-base! border-2 border-border shadow-[2px_2px_0_0_var(--border)] outline-0", className)}>
      <AvatarImage src={logoUrl} alt="" className="rounded-base! object-cover" />
      <AvatarFallback className="rounded-base! bg-main font-heading text-main-foreground">{Array.from(label)[0]?.toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}
