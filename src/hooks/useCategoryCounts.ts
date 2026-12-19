'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query/keys';

export interface CategoryCountsResponse {
  city: string;
  /** Legacy counts including synthetic source totals (kept for mobile compat). */
  counts: Record<string, number>;
  /** Deduplicated thematic category counts matching `/api/v4/browse/{city}` 1:1. */
  categories?: Record<string, number>;
  /** Total unique browsable items across the city. */
  total?: number;
}

/** Category-chip counts for a city's activities feed. */
export function useCategoryCounts(city: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.feeds.categoryCounts(city ?? ''),
    queryFn: async (): Promise<CategoryCountsResponse | null> => {
      if (!city) return null;
      return api.get<CategoryCountsResponse>(endpoints.categoryCounts(city));
    },
    enabled: !!city,
    staleTime: 15 * 60 * 1000,
  });
}
