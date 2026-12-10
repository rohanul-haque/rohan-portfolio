"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
        <div className="flex items-center gap-3">
          <Avatar className="size-11">
            <AvatarFallback className="bg-main font-heading text-main-foreground">RHR</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-base font-heading leading-none">RHR Admin</span>
            <span className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">Portfolio CMS</span>
          </div>
        </div>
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
                      className="data-active:shadow-shadow"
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
            <Avatar className="size-10">
              {admin?.avatar?.url ? <AvatarImage src={admin.avatar.url} alt={admin.avatar.alt ?? admin.name} /> : null}
              <AvatarFallback>{initials(admin?.name)}</AvatarFallback>
            </Avatar>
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
