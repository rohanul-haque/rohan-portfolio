import Link from "next/link";
import { Button } from "@/components/ui/button";

type CtaBandProps = {
  title: string;
  text: string;
  label: string;
  href: string;
};

/** Full-width yellow call-to-action band: heading + line on the left, one button on the right. */
export function CtaBand({ title, text, label, href }: CtaBandProps) {
  return (
    <section aria-labelledby="cta-title" className="border-t-2 border-border bg-accent-yellow py-8 text-main-foreground">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 md:px-6">
        <div>
          <h2 id="cta-title" className="font-heading text-[26px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">
            {title}
          </h2>
          <p className="text-lg/7">{text}</p>
        </div>
        <Button size="lg" variant="neutral" className="bg-secondary-background px-8" nativeButton={false} render={<Link href={href} />}>
          {label}
        </Button>
      </div>
    </section>
  );
}
