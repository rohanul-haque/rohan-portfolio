"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BrandAvatar } from "@/components/dashboard/brand-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useBrand } from "@/hooks/use-brand";
import { useMe } from "@/hooks/use-me";
import { adminApi, authApi } from "@/lib/admin-api";
import { DASHBOARD_NAV, isNavActive } from "@/lib/dashboard-nav";

function useUnreadCount(): number {
  const { data } = useQuery({
    queryKey: ["messages", "unread-count"],
    queryFn: () => adminApi<{ count: number }>("/messages/unread-count"),
    refetchInterval: 60_000,
    // The endpoint ships with BE-17; until then a failed call simply hides the badge.
    retry: false,
  });
  return data?.count ?? 0;
}

export function initials(name: string | undefined): string {
  return (name ?? "RHR")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setOpenMobile } = useSidebar();
  const { data: admin } = useMe();
  const brand = useBrand();
  const unread = useUnreadCount();

  const logout = useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      queryClient.clear();
      router.replace("/dashboard/login");
    },
  });

  return (
    <Sidebar>
      <SidebarHeader className="gap-0 border-b-2 border-border p-4">
        <Link href="/dashboard" aria-label={`${brand.label} — dashboard`} className="flex w-fit items-center gap-3 rounded-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border">
          <BrandAvatar />
          <span className="font-heading text-[22px]/7 font-black tracking-tight">{brand.label}</span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <nav aria-label="Dashboard navigation">
            <SidebarMenu>
              {DASHBOARD_NAV.map((item) => {
                const active = isNavActive(pathname, item.href);
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      size="lg"
                      isActive={active}
                      render={<Link href={item.href} aria-current={active ? "page" : undefined} />}
                      onClick={() => setOpenMobile(false)}
                      className="h-10 gap-2.5 px-3 data-active:shadow-shadow data-active:hover:bg-main data-active:hover:text-main-foreground data-active:hover:outline-border"
                    >
                      <item.icon aria-hidden="true" />
                      <span>{item.title}</span>
                      {item.unreadBadge && unread > 0 ? (
                        <Badge className="ml-auto bg-accent-yellow text-main-foreground tabular-nums">{unread}</Badge>
                      ) : null}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t-2 border-border p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <BrandAvatar className="size-10" />
            <div className="min-w-0">
              <div className="truncate text-sm leading-tight font-heading">{admin?.name ?? "Admin"}</div>
              <div className="text-xs text-muted-foreground">Admin</div>
            </div>
          </div>
          <Button
            variant="neutral"
            size="icon"
            aria-label="Sign out"
            title="Sign out"
            disabled={logout.isPending}
            onClick={() => logout.mutate()}
          >
            <LogOut aria-hidden="true" />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
