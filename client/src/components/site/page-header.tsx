import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  breadcrumb?: { label: string; href?: string }[];
  count?: string | number;
  backHref?: string;
  /** Label of the back button (default "Back"). */
  backLabel?: string;
  /** Render the title as a plain paragraph when the page has its own <h1> below. */
  titleAs?: "h1" | "p";
};

export function PageHeader({ title, subtitle, breadcrumb, count, backHref, backLabel = "Back", titleAs: Title = "h1" }: PageHeaderProps) {
  return (
    <section className="border-b-2 border-border bg-main text-main-foreground">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-4 py-8 md:px-6">
        {breadcrumb && breadcrumb.length > 0 ? (
          <Breadcrumb>
            <BreadcrumbList className="gap-2 text-sm font-bold text-main-foreground sm:gap-2">
              {breadcrumb.map((item, i) => (
                <Fragment key={`${item.label}-${i}`}>
                  {i > 0 ? <BreadcrumbSeparator>/</BreadcrumbSeparator> : null}
                  <BreadcrumbItem>
                    {item.href && i < breadcrumb.length - 1 ? (
                      <BreadcrumbLink render={<Link href={item.href} />}>{item.label}</BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage>{item.label}</BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Title className="font-heading text-[28px]/8 font-extrabold tracking-[-0.5px] md:text-[56px]/[60px] md:tracking-[-1.5px]">{title}</Title>
            {subtitle ? <p className="max-w-2xl text-base md:text-lg">{subtitle}</p> : null}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {count !== undefined ? (
              <Badge className="bg-accent-yellow px-4 py-1 text-sm text-main-foreground tabular-nums shadow-[2px_2px_0_0_var(--border)]">{count}</Badge>
            ) : null}
            {backHref ? (
              <Link href={backHref} className={cn(buttonVariants({ variant: "neutral" }))}>
                <ArrowLeft aria-hidden="true" />
                {backLabel}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
