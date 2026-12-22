import { destinations } from '@/data/destinations';
import { destinationSlug } from '@/lib/destinationSlug';

export interface CityFilter {
  /** Free-text wish: "rooftop bar", "rainy day". */
  q?: string | null;
  category?: string | null;
}

/** `/explore/lisbon?q=rooftop+bar` — a city page showing one search or category. */
export function citySearchHref(city: string, filter: CityFilter = {}): string {
  const params = new URLSearchParams();
  if (filter.q?.trim()) params.set('q', filter.q.trim());
  else if (filter.category) params.set('category', filter.category);
  const query = params.toString();
  return `/explore/${destinationSlug(city)}${query ? `?${query}` : ''}`;
}

/** The city somebody typed into a place search ("rome", "New York"), if it is one. */
export function cityNamed(text: string): string | null {
  const wanted = destinationSlug(text);
  return destinations.find((d) => destinationSlug(d.city) === wanted)?.city ?? null;
}
