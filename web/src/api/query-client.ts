import { QueryClient } from "@tanstack/react-query";

/** The server is on this computer, so there is no reason to retry or to wait for a network. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, networkMode: "always", staleTime: 30_000 },
      mutations: { networkMode: "always" },
    },
  });
}
