import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const STICKER_COLORS = {
  main: "bg-main",
  yellow: "bg-accent-yellow",
  pink: "bg-accent-pink",
  green: "bg-accent-green",
} as const;

export const STICKER_ROTATIONS = {
  "-3": "-rotate-3",
  "-2": "-rotate-2",
  "-1": "-rotate-1",
  "1": "rotate-1",
  "2": "rotate-2",
  "3": "rotate-3",
} as const;

export type StickerColor = keyof typeof STICKER_COLORS;
export type StickerRotation = -3 | -2 | -1 | 1 | 2 | 3;

type StickerBadgeProps = {
  children: React.ReactNode;
  rotate?: StickerRotation;
  color?: StickerColor;
  className?: string;
};

export function StickerBadge({
  children,
  rotate,
  color = "yellow",
  className,
}: StickerBadgeProps) {
  return (
    <Badge
      className={cn(
        "px-4 py-1 text-xs font-bold text-main-foreground uppercase shadow-[2px_2px_0_0_var(--border)]",
        STICKER_COLORS[color],
        rotate !== undefined &&
          STICKER_ROTATIONS[String(rotate) as keyof typeof STICKER_ROTATIONS],
        className,
      )}
    >
      {children}
    </Badge>
  );
}
