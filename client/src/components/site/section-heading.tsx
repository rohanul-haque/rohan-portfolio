import { StickerBadge, type StickerColor, type StickerRotation } from "@/components/site/sticker-badge";

type SectionHeadingProps = {
  label: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  labelColor?: StickerColor;
  labelRotate?: StickerRotation;
};

export function SectionHeading({ label, title, subtitle, action, labelColor = "main", labelRotate = -2 }: SectionHeadingProps) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col items-start gap-3">
        <StickerBadge color={labelColor} rotate={labelRotate}>
          {label}
        </StickerBadge>
        <h2 className="text-3xl font-heading md:text-4xl">{title}</h2>
        {subtitle ? <p className="max-w-2xl text-muted-foreground">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
