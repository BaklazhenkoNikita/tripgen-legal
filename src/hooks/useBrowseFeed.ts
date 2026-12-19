'use client';

import { useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { endpoints } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/query/keys';
import { cardId } from '@/components/home/FeedCard';
import type { FeedItem } from './useHomeFeed';

export type BrowseEntityType = 'all' | 'place' | 'activity' | 'tour';

export interface BrowseCountsByType {
  all: number;
  place: number;
  activity: number;
  tour: number;
}

export interface BrowseFeedResponse {
  city: string;
  category: string | null;
  entity_type: BrowseEntityType;
  items: FeedItem[];
  total: number;
  has_more: boolean;
  counts_by_type: BrowseCountsByType;
}

const DEFAULT_PAGE_SIZE = 24;

function normalizeFeedEntry(entry: FeedItem): FeedItem {
  if (!entry?.item) return entry;
  const rawImages = entry.item.images as unknown;
  if (Array.isArray(rawImages) && rawImages.some((img) => typeof img === 'string')) {
    return {
      ...entry,
      item: {
        ...entry.item,
        images: rawImages
          .map((img) => (typeof img === 'string' ? { url: img } : img))
          .filter((img): img is { url?: string | null } => !!img && typeof img === 'object'),
      },
    };
  }
  return entry;
}

/**
 * Server-filtered, paginated city browse hook powered by `GET /api/v4/browse/{city}`.
 * Used whenever the user activates a category filter on the destination page so
 * results are complete, deduplicated, accurately paginated from offset=0, and
 * 1:1 synced with the map and chip counts.
 */
export function useBrowseFeed(
  city: string | null | undefined,
  params: {
    category: string | null;
    entityType?: BrowseEntityType;
    pageSize?: number;
    enabled?: boolean;
  },
) {
  const entityType = params.entityType ?? 'all';
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const enabled = Boolean(city) && (params.enabled ?? true);

  const query = useInfiniteQuery({
    queryKey: queryKeys.feeds.browse(city ?? '', {
      category: params.category,
      entityType,
      pageSize,
    }),
    initialPageParam: 0,
    queryFn: async ({ pageParam }): Promise<BrowseFeedResponse> => {
      const q = new URLSearchParams();
      if (params.category) q.set('category', params.category);
      q.set('entity_type', entityType);
      q.set('offset', String(pageParam));
      q.set('limit', String(pageSize));
      const url = `${endpoints.browseFeed(city!)}?${q.toString()}`;
      const res = await api.get<BrowseFeedResponse>(url);
      return {
        ...res,
        items: (res.items ?? []).map(normalizeFeedEntry),
      };
    },
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.has_more) return undefined;
      return allPages.reduce((sum, p) => sum + p.items.length, 0);
    },
    enabled,
    staleTime: 10 * 60 * 1000,
  });

  const items = useMemo<FeedItem[]>(() => {
    const pages = query.data?.pages ?? [];
    const seen = new Set<string>();
    const out: FeedItem[] = [];
    for (const page of pages) {
      for (const it of page.items) {
        if (!it?.item) continue;
        const id = cardId(it);
        if (seen.has(id)) continue;
        seen.add(id);
        out.push(it);
      }
    }
    return out;
  }, [query.data]);

  const firstPage = query.data?.pages[0];
  const lastPage = query.data?.pages[query.data.pages.length - 1];

  return {
    items,
    total: lastPage?.total ?? firstPage?.total ?? 0,
    countsByType: firstPage?.counts_by_type ?? { all: 0, place: 0, activity: 0, tour: 0 },
    hasNextPage: Boolean(query.hasNextPage),
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
  };
}
