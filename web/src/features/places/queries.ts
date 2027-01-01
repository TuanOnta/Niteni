import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getJson } from "../../api/client";

/** Names that were written down before, to suggest them while someone types. */
export function usePlaces(search: string) {
  return useQuery({
    queryKey: ["places", search],
    queryFn: () => getJson<string[]>(`/places?${new URLSearchParams({ search })}`),
    placeholderData: keepPreviousData,
  });
}
