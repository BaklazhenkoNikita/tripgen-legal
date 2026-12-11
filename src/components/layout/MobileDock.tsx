'use client';

import Link, { useLinkStatus } from 'next/link';
import { useOptimisticNav } from '@/hooks/useOptimisticNav';
import { ariaCurrentFor, matchesPath } from '@/lib/nav/paths';
import { SignedIn } from '@clerk/nextjs';
import { BookOpen, Compass, Luggage, Route, type LucideIcon } from 'lucide-react';
import { memo, useMemo } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { alpha } from '@mui/material/styles';
import { useActiveTripOptional } from '@/contexts';
import { useLastChatId } from '@/components/chat/lastChatStorage';
import { AskPeriploIcon } from '@/components/chat/AskPeriploIcon';
import { textScale } from '@/theme/standards';
import { primaryText } from './navStyles';

interface DockItem {
  href: string;
  match: string;
  label: string;
  icon: LucideIcon;
  suppressHydration?: boolean;
}

/** Bottom dock — visible on mobile only when signed in. */
export function MobileDock() {
  const activeTripId = useActiveTripOptional()?.activeTripId ?? null;
  const lastChatId = useLastChatId();

  // Mirrors the desktop IA (Explore / Plan / Trips / Guides / Ask Periplo).
  // Plan and Ask deep-link to the canonical destination (/trip/{id},
  // /chat/{lastChatId}) to skip the index-page redirect hop. Chat now has a
  // home on mobile; the old "/discover" folds under Ask Periplo. Icons match
  // the desktop nav.
  const items = useMemo<readonly DockItem[]>(
    () => [
      { href: '/explore', match: '/explore', label: 'Explore', icon: Compass },
      {
        href: activeTripId ? `/trip/${activeTripId}` : '/trip',
        match: '/trip',
        label: 'Plan',
        icon: Route,
        suppressHydration: true,
      },
      { href: '/history', match: '/history', label: 'Trips', icon: Luggage },
      { href: '/community', match: '/community', label: 'Guides', icon: BookOpen },
      {
        href: lastChatId ? `/chat/${lastChatId}` : '/chat',
        match: '/chat',
        label: 'Ask',
        icon: AskPeriploIcon,
        suppressHydration: true,
      },
    ],
    [activeTripId, lastChatId],
  );

  const hrefs = useMemo(() => items.map((i) => i.href), [items]);
  const { activePath, setPendingHref } = useOptimisticNav(hrefs);

  return (
    <SignedIn>
      <Box
        component="nav"
        aria-label="Primary"
        sx={{
          position: 'fixed',
          insetInline: 0,
          bottom: 0,
          zIndex: (t) => t.zIndex.appBar,
          borderTop: (t) => `1px solid ${t.palette.divider}`,
          bgcolor: (t) =>
            alpha(t.palette.background.paper, t.palette.mode === 'dark' ? 0.82 : 0.95),
          backdropFilter: 'blur(12px)',
          pb: 'env(safe-area-inset-bottom)',
          display: { xs: 'block', md: 'none' },
        }}
      >
        <Box
          component="ul"
          sx={{
            mx: 'auto',
            display: 'flex',
            maxWidth: 480,
            alignItems: 'stretch',
            justifyContent: 'space-between',
            px: 1,
            m: 0,
            p: 0,
            listStyle: 'none',
          }}
        >
          {items.map(({ href, match, label, icon: Icon, suppressHydration }) => {
            const active = matchesPath(activePath, match);
            return (
              <Box component="li" key={match} sx={{ flex: 1 }}>
                <Box
                  component={Link}
                  href={href}
                  prefetch
                  onClick={() => setPendingHref(href)}
                  aria-current={ariaCurrentFor(activePath, href, active)}
                  suppressHydrationWarning={suppressHydration}
                  sx={(t) => ({
                    ...textScale.meta,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 0.5,
                    py: 1,
                    textDecoration: 'none',
                    // Idle = secondary, not disabled grey; active terracotta
                    // uses the AA-safe shade for 12px text.
                    color: active ? primaryText(t) : 'text.secondary',
                    transition: 'color 0.15s',
                    '&:hover': { color: 'text.primary' },
                  })}
                >
                  <DockIcon Icon={Icon} />
                  {label}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
    </SignedIn>
  );
}

/** Icon slot that overlays a small spinner while the parent Link's
 *  navigation is in flight. `useLinkStatus` must run inside a descendant of
 *  `<Link>` — that's why it lives in this child component. */
const DockIcon = memo(function DockIcon({ Icon }: { Icon: LucideIcon }) {
  const { pending } = useLinkStatus();
  return (
    <Box
      sx={{
        position: 'relative',
        width: 20,
        height: 20,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon
        size={20}
        aria-hidden
        style={{
          opacity: pending ? 0 : 1,
          transition: 'opacity 0.12s',
        }}
      />
      {pending ? (
        <CircularProgress
          size={16}
          thickness={5}
          sx={{ position: 'absolute', color: 'inherit' }}
        />
      ) : null}
    </Box>
  );
});
