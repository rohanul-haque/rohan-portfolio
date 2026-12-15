import {
  StickerBadge,
  type StickerColor,
} from "@/components/site/sticker-badge";

type DashboardPageHeaderProps = {
  title: string;
  description: string;
  badge?: { label: string; color?: StickerColor };
  actions?: React.ReactNode;
};

export function DashboardPageHeader({
  title,
  description,
  badge,
  actions,
}: DashboardPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-[28px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">{title}</h1>
          {badge ? (
            <StickerBadge color={badge.color ?? "green"}>
              {badge.label}
            </StickerBadge>
          ) : null}
        </div>
        <p className="mt-1 text-base text-muted-foreground">{description}</p>
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
