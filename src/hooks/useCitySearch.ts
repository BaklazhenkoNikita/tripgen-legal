'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query/keys';
import type { FeedItem } from '@/hooks/useHomeFeed';
import type { SearchResponse, SearchResultItem } from '@/types/search';

const LIMIT = 40;

/** Search hits have the same envelope as feed cards; only the score is named differently. */
export function searchHitToFeedItem(hit: SearchResultItem): FeedItem {
  return { item: hit.item, score: hit.relevance, entity_type: hit.entity_type };
}

/** Everything in one city that fits a free-text wish (GET /api/search):
 *  places, food, tours and upcoming events in one ranked list. */
export function useCitySearch(city: string, query: string | null) {
  const wanted = query?.trim() ?? '';
  return useQuery({
    queryKey: queryKeys.search.city(city, wanted),
    queryFn: async () => {
      const params = new URLSearchParams({
        q: wanted,
        city,
        include_events: 'true',
        include_restaurants: 'true',
        include_viator: 'true',
        limit: String(LIMIT),
      });
      const found = await api.get<SearchResponse>(`${endpoints.globalSearch}?${params.toString()}`);
      const results = (found?.results ?? []).map(searchHitToFeedItem);
      return {
        results,
        instead: (found?.instead ?? []).map(searchHitToFeedItem),
        notice: found?.notice ?? null,
        total: found?.total_matches ?? results.length,
      };
    },
    enabled: wanted.length >= 2 && Boolean(city),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
