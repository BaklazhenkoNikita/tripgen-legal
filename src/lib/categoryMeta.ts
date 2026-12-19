import type { CategoryCountsResponse } from '@/hooks/useCategoryCounts';

export interface CategoryMeta {
  slug: string;
  /** Full editorial heading label, e.g. "Sights & Landmarks". */
  label: string;
  /** Compact chip label, e.g. "Landmarks". */
  shortLabel: string;
  /** Short subtitle for the interest explorer and filtered view header. */
  tagline: string;
}

/** Synthetic collection keys returned in legacy `counts` — never real thematic tags. */
export const SYNTHETIC_CATEGORY_KEYS = new Set([
  'activities',
  'attractions',
  'restaurants',
  'happening_now',
]);

export const CATEGORY_META: Record<string, CategoryMeta> = {
  landmarks: {
    slug: 'landmarks',
    label: 'Sights & Landmarks',
    shortLabel: 'Landmarks',
    tagline: 'Palaces, iconic towers, historic neighborhoods & monuments',
  },
  food: {
    slug: 'food',
    label: 'Food & Drink',
    shortLabel: 'Food & Drink',
    tagline: 'Iconic restaurants, street-food markets, cafes & culinary tours',
  },
  culture: {
    slug: 'culture',
    label: 'Museums & Culture',
    shortLabel: 'Culture',
    tagline: 'Museums, contemporary galleries, architecture & artisan workshops',
  },
  nightlife: {
    slug: 'nightlife',
    label: 'Nightlife & Bars',
    shortLabel: 'Nightlife',
    tagline: 'Hidden speakeasies, cocktail lounges, listening bars & clubs',
  },
  adventure: {
    slug: 'adventure',
    label: 'Active & Adventure',
    shortLabel: 'Adventure',
    tagline: 'Hikes, day trips, cycling, water sports & outdoor excursions',
  },
  nature: {
    slug: 'nature',
    label: 'Parks & Nature',
    shortLabel: 'Nature',
    tagline: 'Parks, riversides, botanical gardens & scenic walks',
  },
  music: {
    slug: 'music',
    label: 'Music & Shows',
    shortLabel: 'Music',
    tagline: 'Live jazz, indie clubs, theaters & traditional performances',
  },
  wellness: {
    slug: 'wellness',
    label: 'Wellness & Spas',
    shortLabel: 'Wellness',
    tagline: 'Spas, bathhouses, tea ceremonies & sensory studios',
  },
  shopping: {
    slug: 'shopping',
    label: 'Shopping & Markets',
    shortLabel: 'Shopping',
    tagline: 'Vintage arcades, pop-up districts & artisan markets',
  },
};

export function getCategoryMeta(slug: string): CategoryMeta {
  const key = slug.toLowerCase();
  if (CATEGORY_META[key]) return CATEGORY_META[key];
  const formatted = key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    slug: key,
    label: formatted,
    shortLabel: formatted,
    tagline: '',
  };
}

export function getCategoryLabel(slug: string): string {
  return getCategoryMeta(slug).label;
}

export function getCategoryShortLabel(slug: string): string {
  return getCategoryMeta(slug).shortLabel;
}

/**
 * Extract clean thematic `[slug, count]` entries sorted descending by count.
 * Prefers the backend's deduplicated `categories` map and gracefully falls back
 * to filtering synthetic/zero entries from legacy `counts`.
 */
export function extractThematicEntries(
  data: CategoryCountsResponse | null | undefined,
  hidden?: ReadonlySet<string> | null,
): Array<[string, number]> {
  const source =
    data?.categories && Object.keys(data.categories).length > 0
      ? data.categories
      : data?.counts ?? {};
  return Object.entries(source)
    .filter(([cat, count]) => {
      const low = cat.toLowerCase();
      if (count <= 0) return false;
      if (SYNTHETIC_CATEGORY_KEYS.has(low)) return false;
      if (hidden?.has(low)) return false;
      return true;
    })
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
