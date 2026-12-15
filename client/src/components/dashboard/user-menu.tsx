"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, LogOut, UserCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandAvatar } from "@/components/dashboard/brand-avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useBrand } from "@/hooks/use-brand";
import { useMe } from "@/hooks/use-me";
import { authApi } from "@/lib/admin-api";

/** Profile chip in the top bar: opens a menu with the Profile page (password change) and Sign out. */
export function UserMenu() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const brand = useBrand();
  const { data: admin } = useMe();

  const logout = useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      queryClient.clear();
      router.replace("/dashboard/login");
    },
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="flex items-center gap-2 rounded-base border-2 border-border bg-background px-2 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border"
      >
        <BrandAvatar className="size-7 shadow-none" />
        <span className="hidden text-sm font-bold lg:inline">{admin?.name ?? brand.label}</span>
        <ChevronDown aria-hidden="true" className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
          <UserCircle aria-hidden="true" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={logout.isPending} onClick={() => logout.mutate()}>
          <LogOut aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
