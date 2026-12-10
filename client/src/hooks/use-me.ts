"use client";

import { useQuery } from "@tanstack/react-query";
import { authApi } from "@/lib/admin-api";

export const ME_QUERY_KEY = ["me"] as const;

export function useMe() {
  return useQuery({ queryKey: ME_QUERY_KEY, queryFn: authApi.me });
}
