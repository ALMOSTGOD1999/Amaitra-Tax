import { useQuery, useQueryClient } from "@tanstack/react-query";

import { listClientsFn } from "@/lib/clients";

export const CLIENTS_QUERY_KEY = ["clients"] as const;

export function useClients() {
  return useQuery({
    queryKey: CLIENTS_QUERY_KEY,
    queryFn: () => listClientsFn(),
    refetchInterval: 60 * 60 * 1000,
  });
}

export function useInvalidateClients() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: CLIENTS_QUERY_KEY });
}
