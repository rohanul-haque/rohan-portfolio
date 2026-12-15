import Link from "next/link";
import { optimizedImage } from "@/lib/cloudinary";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Settings } from "@/types/api";

/** Logo avatar + brand label linking home. Shared by the navbar and the footer. */
type BrandLinkProps = Pick<Settings, "brandLabel" | "brandLogo"> & {
  /** Avatar background: `main` on the white navbar, `surface` on the main-coloured footer. */
  tone?: "main" | "surface";
};

export function BrandLink({ brandLabel, brandLogo, tone = "surface" }: BrandLinkProps) {
  const bg = tone === "main" ? "bg-main text-main-foreground" : "bg-secondary-background text-foreground";
  return (
    <Link
      href="/"
      aria-label={`${brandLabel} — home`}
      className="flex w-fit items-center gap-3 rounded-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border"
    >
      <Avatar size="lg" className={`overflow-hidden rounded-base! border-2 border-border shadow-[2px_2px_0_0_var(--border)] outline-0 ${bg}`}>
        <AvatarImage src={brandLogo ? optimizedImage(brandLogo.url, 96) : "/logo.jpg"} alt="" className="rounded-base! object-cover" />
        <AvatarFallback className={`rounded-base! font-heading ${bg}`}>
          {Array.from(brandLabel)[0]?.toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <span className="font-heading text-[22px]/7 font-black tracking-tight">{brandLabel}</span>
    </Link>
  );
}
