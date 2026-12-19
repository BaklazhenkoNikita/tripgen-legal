'use client';

import { useMemo } from 'react';
import type { FeedItem } from '@/hooks/useHomeFeed';
import { useViatorFeed } from '@/hooks/useViatorFeed';
import { FeedRow } from './FeedRow';
import { cardId } from './FeedCard';

interface Props {
  city: string | null | undefined;
  activeItemId: string | null;
  onHoverItem: (id: string | null) => void;
  onCardClick?: (item: FeedItem) => void;
  /** Forwarded to FeedRow. Defaults to true so the home feed keeps its quiet
   *  layout when Viator has no items; the destination view passes false to
   *  always render the row + empty state. */
  hideWhenEmpty?: boolean;
  /** Optional set of card ids to drop before rendering. */
  excludeIds?: Set<string>;
  headingLevel?: 'h2' | 'h3';
  /** Cap consecutive same-category tours in the lead slots so one popular
   *  tour type (e.g. DMZ trips) doesn't crowd out food, culture & landmark tours. */
  diversify?: boolean;
}

function primaryTourCategory(item: FeedItem): string {
  const prim = item.item?.primary_categories;
  if (Array.isArray(prim) && prim.length > 0 && typeof prim[0] === 'string') {
    return prim[0].toLowerCase();
  }
  const cat = item.item?.category;
  return typeof cat === 'string' && cat ? cat.toLowerCase() : 'landmarks';
}

/** Round-robin diversify tours by primary category while preserving rating order within each bucket. */
function diversifyTours(items: FeedItem[]): FeedItem[] {
  if (items.length <= 3) return items;
  const buckets = new Map<string, FeedItem[]>();
  const order: string[] = [];
  for (const it of items) {
    const key = primaryTourCategory(it);
    let list = buckets.get(key);
    if (!list) {
      list = [];
      buckets.set(key, list);
      order.push(key);
    }
    list.push(it);
  }
  const out: FeedItem[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const key of order) {
      const list = buckets.get(key)!;
      if (list.length > 0) {
        out.push(list.shift()!);
        added = true;
      }
    }
  }
  return out;
}

/** Viator bookable-tours row. Separate from the main home feed because the
 *  data source is its own endpoint (and much slower to warm), so we scope
 *  the loading state to this row only. */
export function ViatorRow({
  city,
  activeItemId,
  onHoverItem,
  onCardClick,
  hideWhenEmpty,
  excludeIds,
  headingLevel,
  diversify = true,
}: Props) {
  const { data, isLoading, isError } = useViatorFeed(city);

  const items = useMemo(() => {
    const all = (data?.viator_activities ?? []) as FeedItem[];
    const filtered =
      excludeIds && excludeIds.size > 0
        ? all.filter((it) => !excludeIds.has(cardId(it)))
        : all;
    return diversify ? diversifyTours(filtered) : filtered;
  }, [data?.viator_activities, excludeIds, diversify]);

  return (
    <FeedRow
      title="Bookable tours & tickets"
      headingLevel={headingLevel}
      items={items}
      isLoading={isLoading}
      activeItemId={activeItemId}
      onHoverItem={onHoverItem}
      emptyTitle={isError ? "Couldn't load tours" : 'No bookable tours yet'}
      emptyDescription={
        isError
          ? 'Viator is unavailable right now — please try again in a moment.'
          : 'Check back in a few minutes — we surface these as Viator results arrive.'
      }
      onCardClick={onCardClick}
      hideWhenEmpty={hideWhenEmpty}
    />
  );
}
