/** Pure path helpers behind the nav's active-state logic (desktop nav,
 *  mobile menu, dock). Kept framework-free so they're unit-testable. */

/** Path part of an href (drops `?query` / `#hash`). */
export function hrefPath(href: string): string {
  return href.split(/[?#]/)[0];
}

/** True when `path` is `prefix` itself or a page underneath it
 *  (`/blog` matches `/blog` and `/blog/x`, never `/blogroll`). */
export function matchesPath(path: string, prefix: string): boolean {
  return path === prefix || path.startsWith(prefix + '/');
}

/** The single section owning `path` (first match in key order), or null. */
export function sectionOf<K extends string>(
  path: string,
  prefixes: Record<K, readonly string[]>,
): K | null {
  const keys = Object.keys(prefixes) as K[];
  return keys.find((k) => prefixes[k].some((p) => matchesPath(path, p))) ?? null;
}

/** `aria-current` for a nav link: `page` when it points at exactly the page
 *  shown, `true` when it only owns the section (e.g. "Plan a trip" on
 *  /trip/{id}), nothing when inactive. */
export function ariaCurrentFor(
  activePath: string,
  href: string,
  active: boolean,
): 'page' | 'true' | undefined {
  if (!active) return undefined;
  return hrefPath(href) === activePath ? 'page' : 'true';
}
