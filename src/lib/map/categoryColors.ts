/**
 * Pin colours for the map. These are the source of truth for the
 * `--tg-cat-*` CSS variables emitted from `src/theme/index.ts`
 * (MuiCssBaseline) so badges and pins share one palette. The map renders
 * SVG outside the React tree where CSS vars don't cascade onto
 * strokes/fills, so we keep an explicit hex map here too.
 */

export const CATEGORY_COLORS: Record<string, string> = {
  exploration: '#6E5E96',
  activity: '#2B5E52',
  live_event: '#B8502C',
  restaurant: '#C9821E',
  viator: '#3E7A8C',
};

export const CATEGORY_COLORS_DARK: Record<string, string> = {
  exploration: '#ADA3D1',
  activity: '#5AA897',
  live_event: '#DC7850',
  restaurant: '#E8A849',
  viator: '#7BBBD0',
};

export const DEFAULT_PIN_COLOR = '#6B7280';
export const DEFAULT_PIN_COLOR_DARK = '#9aa1ad';

export function colorForEntity(entityType: string | undefined, theme: 'light' | 'dark' = 'light'): string {
  const palette = theme === 'dark' ? CATEGORY_COLORS_DARK : CATEGORY_COLORS;
  const fallback = theme === 'dark' ? DEFAULT_PIN_COLOR_DARK : DEFAULT_PIN_COLOR;
  if (!entityType) return fallback;
  return palette[entityType] ?? fallback;
}

/** Plural labels for legends and filters. */
export const CATEGORY_LABELS: Record<string, string> = {
  exploration: 'Sights',
  activity: 'Activities',
  live_event: 'Events',
  restaurant: 'Food',
  viator: 'Tours',
};

/** Singular labels for a single item's type chip ("Sight", "Tour"). */
const ENTITY_LABELS: Record<string, string> = {
  exploration: 'Sight',
  activity: 'Activity',
  live_event: 'Event',
  restaurant: 'Food',
  viator: 'Tour',
};

export function entityLabel(entityType: string | null | undefined): string {
  return (entityType && ENTITY_LABELS[entityType]) || 'Place';
}
