"use client";

import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandAvatar } from "@/components/dashboard/brand-avatar";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { buttonVariants } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useBrand } from "@/hooks/use-brand";
import { publicEnv } from "@/lib/env";
import { getPageTitle } from "@/lib/dashboard-nav";

export function Topbar() {
  const pathname = usePathname();
  const brand = useBrand();

  return (
    <header className="flex h-[72px] shrink-0 items-center justify-between gap-3 border-b-2 border-border bg-secondary-background px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger aria-label="Toggle sidebar" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden sm:inline-flex">
              <BreadcrumbLink render={<Link href="/dashboard" />}>{brand.label}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden sm:inline-flex" />
            <BreadcrumbItem>
              <BreadcrumbPage>{getPageTitle(pathname)}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        <a
          href={publicEnv.NEXT_PUBLIC_SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "default" })}
        >
          <span className="hidden sm:inline">View Live Site</span>
          <span className="sm:hidden">Live</span>
          <ExternalLink aria-hidden="true" />
        </a>
        <div className="hidden items-center gap-2 rounded-base border-2 border-border bg-background px-2 py-1 lg:flex">
          <BrandAvatar className="size-7 shadow-none" />
          <span className="text-sm font-bold">{brand.label}</span>
        </div>
      </div>
    </header>
  );
}
