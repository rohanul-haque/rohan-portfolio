import { QueryClient } from "@tanstack/react-query";
import { AdminApiError } from "@/lib/admin-api";

export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // Don't retry client errors (401/403/404/400); retry network/5xx once.
        retry: (failureCount, error) =>
          !(error instanceof AdminApiError && error.status < 500) && failureCount < 1,
      },
    },
  });
}
