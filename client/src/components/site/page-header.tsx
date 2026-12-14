import { ArrowLeft } from "lucide-react";
import Link from "next/link";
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
};

export function PageHeader({ title, subtitle, breadcrumb, count, backHref }: PageHeaderProps) {
  return (
    <section className="border-b-2 border-border bg-main text-main-foreground">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-4 py-8 md:px-6">
        {breadcrumb && breadcrumb.length > 0 ? (
          <Breadcrumb>
            <BreadcrumbList className="gap-2 text-sm font-bold text-main-foreground sm:gap-2">
              {breadcrumb.map((item, i) => (
                <BreadcrumbItem key={`${item.label}-${i}`}>
                  {i > 0 ? <BreadcrumbSeparator>/</BreadcrumbSeparator> : null}
                  {item.href && i < breadcrumb.length - 1 ? (
                    <BreadcrumbLink render={<Link href={item.href} />}>{item.label}</BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>{item.label}</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="font-heading text-[28px]/8 font-extrabold tracking-[-0.5px] md:text-[56px]/[60px] md:tracking-[-1.5px]">{title}</h1>
            {subtitle ? <p className="max-w-2xl text-base md:text-lg">{subtitle}</p> : null}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {count !== undefined ? (
              <Badge className="bg-accent-yellow px-4 py-1 text-sm text-main-foreground tabular-nums shadow-[2px_2px_0_0_var(--border)]">{count}</Badge>
            ) : null}
            {backHref ? (
              <Link href={backHref} className={cn(buttonVariants({ variant: "neutral" }))}>
                <ArrowLeft aria-hidden="true" />
                Back
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
