"use client";

import { useQuery } from "@tanstack/react-query";
import { SETTINGS_QUERY_KEY } from "@/components/dashboard/section-visibility-switch";
import { adminApi } from "@/lib/admin-api";

type BrandSettings = { brandLabel: string; brandLogo: { url: string; alt?: string } | null };

/** Same logo + label as the public navbar. The query is shared with the settings pages, so it is fetched once. */
export function useBrand(): { label: string; logoUrl: string } {
  const { data } = useQuery({
    queryKey: SETTINGS_QUERY_KEY,
    queryFn: () => adminApi<BrandSettings>("/settings"),
    staleTime: 60_000,
  });
  return { label: data?.brandLabel || "Rohan", logoUrl: data?.brandLogo?.url ?? "/logo.jpg" };
}
