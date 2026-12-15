import { Empty } from "@/components/ui/empty";
import { StickerBadge } from "@/components/site/sticker-badge";

type StatusCardProps = {
  sticker: string;
  /** The big headline: "404" or "Oops". */
  title: string;
  description: string;
  actions: React.ReactNode;
};

/** Centered brutalist card used by the 404 page and the error boundary (Stitch not-found.html). */
export function StatusCard({ sticker, title, description, actions }: StatusCardProps) {
  return (
    <div className="flex items-center justify-center px-4 py-16 md:py-24">
      <Empty className="max-w-lg flex-none gap-5 border-solid bg-secondary-background p-8 shadow-shadow md:p-12">
        <StickerBadge rotate={-3} className="py-1">
          {sticker}
        </StickerBadge>
        <h1 className="font-heading text-[72px]/[72px] font-extrabold tracking-[-2px] md:text-[96px]/[96px] md:tracking-[-4px]">{title}</h1>
        <p className="text-lg text-muted-foreground">{description}</p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">{actions}</div>
      </Empty>
    </div>
  );
}
