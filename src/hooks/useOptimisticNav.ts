'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { hrefPath } from '@/lib/nav/paths';

/**
 * Shared optimistic-active + eager-prefetch behavior for the primary nav
 * surfaces (desktop Navigation, MobileDock tabs).
 *
 * - `activePath` is what the nav should highlight: the tapped destination
 *   from the click frame until the route catches up, else the current
 *   pathname. Using ONE path (not "pending OR pathname") keeps exactly one
 *   item active while a navigation is in flight.
 * - Every destination is prefetched on mount: `<Link prefetch>` only fires
 *   on viewport intersection, which is too late for a cold first tap — the
 *   user would pay the full RSC + bundle fetch on the first hop.
 */
export function useOptimisticNav(hrefs: readonly string[]) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  // Any committed route change ends the optimistic phase — including a
  // redirect somewhere other than the tapped href, which would otherwise
  // leave the highlight stuck on the wrong item.
  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  useEffect(() => {
    for (const href of hrefs) router.prefetch(href);
  }, [router, hrefs]);

  const activePath = pendingHref ? hrefPath(pendingHref) : pathname;

  return { pathname, activePath, setPendingHref };
}
