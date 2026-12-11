'use client';

import { memo, useMemo, useState } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import MuiMenu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { ChevronDown, MapPin, Plus, Map as MapIcon, Check } from 'lucide-react';
import { useActiveTripOptional } from '@/contexts/ActiveTripContext';
import { useSearchHistory, type SearchHistoryItem } from '@/hooks/useSearchHistory';
import { minTap, radii, textScale } from '@/theme/standards';
import { dropdownItemSx, dropdownPaperSx } from './navStyles';

/** Short date range for a trip pill, e.g. "Jul 8–10" or "Jul 8 – Aug 2". */
function formatDateRange(item: SearchHistoryItem): string | null {
  const preset = item.result_summary?.date_range;
  if (preset) return preset;
  const start = item.start_date ? new Date(item.start_date) : null;
  const end = item.end_date ? new Date(item.end_date) : null;
  if (!start || Number.isNaN(start.getTime())) return null;
  const mon = (d: Date) => d.toLocaleDateString(undefined, { month: 'short' });
  if (!end || Number.isNaN(end.getTime())) {
    return `${mon(start)} ${start.getDate()}`;
  }
  if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
    return `${mon(start)} ${start.getDate()}–${end.getDate()}`;
  }
  return `${mon(start)} ${start.getDate()} – ${mon(end)} ${end.getDate()}`;
}

function tripLabel(item: SearchHistoryItem): string {
  return (
    item.user_title ||
    item.result_summary?.destination_display ||
    item.destination ||
    item.parameters?.destination ||
    'Trip'
  );
}

/**
 * Active-trip context switcher for the nav. Shows the current trip
 * ("Tokyo · Jul 8–10") and lets the user jump between recent trips, so the
 * whole product — and the contextual AI — stays anchored to one trip. Renders
 * nothing until there's an active trip the user has actually opened.
 *
 * `toolbar` sizing follows the desktop width tiers in Navigation.tsx:
 * icon-only below lg, name (≤200px) from lg, name + dates (≤280px) from xl.
 * `menu` (mobile menu) always shows name + dates.
 */
export const TripSwitcher = memo(function TripSwitcher({
  placement,
  onNavigate,
}: {
  placement: 'toolbar' | 'menu';
  onNavigate?: (href: string) => void;
}) {
  const active = useActiveTripOptional();
  const activeTripId = active?.activeTripId ?? null;
  const { data: trips } = useSearchHistory({ limit: 8 });
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const open = Boolean(anchor);

  const current = useMemo(
    () => trips?.find((t) => t.search_id === activeTripId) ?? null,
    [trips, activeTripId],
  );

  // No active trip (or its summary hasn't loaded) → the plain "Plan a trip"
  // nav item covers the entry point; don't show an empty switcher.
  if (!activeTripId) return null;

  const toolbar = placement === 'toolbar';
  const label = current ? tripLabel(current) : 'Current trip';
  const dateRange = current ? formatDateRange(current) : null;

  const go = (href: string, tripId?: string) => {
    if (tripId) active?.setActiveTripId(tripId);
    onNavigate?.(href);
    setAnchor(null);
  };

  return (
    <>
      <Box
        component="button"
        type="button"
        onClick={(e) => setAnchor(e.currentTarget as HTMLElement)}
        aria-label={`Current trip: ${label}. Switch trip`}
        aria-haspopup="menu"
        aria-expanded={open}
        sx={(t) => ({
          display: 'inline-flex',
          alignItems: 'center',
          gap: 1,
          minHeight: minTap,
          minWidth: minTap,
          maxWidth: toolbar ? { lg: 200, xl: 280 } : '100%',
          borderRadius: radii.pill,
          border: `1px solid ${t.palette.divider}`,
          bgcolor: 'background.paper',
          // Compact chip while icon-only (toolbar below lg); roomier when named.
          px: toolbar ? { xs: 1, lg: 2 } : 2,
          fontFamily: 'inherit',
          cursor: 'pointer',
          transition: 'border-color 0.15s, background-color 0.15s',
          '&:hover': {
            borderColor: alpha(t.palette.primary.main, 0.4),
            bgcolor: alpha(t.palette.primary.main, 0.04),
          },
        })}
      >
        <Box component="span" sx={{ display: 'inline-flex', color: 'primary.main', flexShrink: 0 }}>
          <MapPin size={16} aria-hidden />
        </Box>
        <Box
          sx={{
            minWidth: 0,
            alignItems: 'baseline',
            gap: 0.5,
            display: toolbar ? { xs: 'none', lg: 'flex' } : 'flex',
          }}
        >
          <Box
            component="span"
            sx={{
              ...textScale.label,
              color: 'text.primary',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {label}
          </Box>
          {dateRange ? (
            <Box
              component="span"
              sx={{
                ...textScale.meta,
                color: 'text.secondary',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                display: toolbar ? { xs: 'none', xl: 'inline' } : 'inline',
              }}
            >
              · {dateRange}
            </Box>
          ) : null}
        </Box>
        <Box component="span" sx={{ display: 'inline-flex', color: 'text.secondary', flexShrink: 0 }}>
          <ChevronDown size={14} aria-hidden />
        </Box>
      </Box>

      <MuiMenu
        anchorEl={anchor}
        open={open}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: { sx: [dropdownPaperSx, { minWidth: 264, maxWidth: 320 }] },
        }}
      >
        <Typography
          sx={{
            ...textScale.meta,
            px: 1,
            py: 1,
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'text.secondary',
          }}
        >
          Your trips
        </Typography>
        {(trips ?? []).map((t) => {
          const isCurrent = t.search_id === activeTripId;
          const range = formatDateRange(t);
          return (
            <MenuItem
              key={t.search_id}
              component={Link}
              href={`/trip/${t.search_id}`}
              prefetch
              onClick={() => go(`/trip/${t.search_id}`, t.search_id)}
              sx={[dropdownItemSx, { alignItems: 'flex-start' }]}
            >
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                  sx={{
                    ...textScale.label,
                    fontWeight: isCurrent ? 600 : 500,
                    color: 'text.primary',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {tripLabel(t)}
                </Typography>
                {range ? (
                  <Typography sx={{ ...textScale.meta, fontWeight: 400, color: 'text.secondary' }}>
                    {range}
                  </Typography>
                ) : null}
              </Box>
              {isCurrent ? (
                <Box component="span" sx={{ color: 'primary.main', flexShrink: 0 }}>
                  <Check size={16} aria-hidden />
                </Box>
              ) : null}
            </MenuItem>
          );
        })}
        <Divider sx={{ my: 0.5 }} />
        <MenuItem
          component={Link}
          href="/trip?new=1"
          prefetch
          onClick={() => go('/trip?new=1')}
          sx={[dropdownItemSx, { ...textScale.label, fontWeight: 500 }]}
        >
          <Plus size={16} aria-hidden />
          New trip
        </MenuItem>
        <MenuItem
          component={Link}
          href="/history"
          prefetch
          onClick={() => go('/history')}
          sx={[dropdownItemSx, { ...textScale.label, fontWeight: 500 }]}
        >
          <MapIcon size={16} aria-hidden />
          All trips
        </MenuItem>
      </MuiMenu>
    </>
  );
});
