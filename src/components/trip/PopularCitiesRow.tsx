'use client';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { alpha, type Theme } from '@mui/material/styles';
import { destinations } from '@/data/destinations';
import { formatDateRange, isoDateOffset } from '@/lib/date';
import { Photo } from '@/components/ui/Photo';
import { tgShadow } from '@/theme/shadows';
import { fontDisplay, radii, textScale } from '@/theme/standards';

const FEATURED_SLUGS = [
  'paris-5-days',
  'new-york-5-days',
  'tokyo-7-days',
  'rome-4-days',
  'london-4-days',
  'barcelona-4-days',
];

const TAGLINES: Record<string, string> = {
  'paris-5-days': 'Romance, art, and iconic landmarks',
  'new-york-5-days': 'The city that never sleeps',
  'tokyo-7-days': 'Modern meets traditional',
  'rome-4-days': 'Ancient history and timeless beauty',
  'london-4-days': 'History, culture, and royalty',
  'barcelona-4-days': 'Sunshine, Gaudí, and tapas',
};

const FEATURED_DESTINATIONS = FEATURED_SLUGS
  .map((slug) => destinations.find((d) => d.slug === slug))
  .filter((d): d is NonNullable<typeof d> => Boolean(d));

function endDateFor(startIso: string, days: number): string {
  const [y, m, d] = startIso.split('-').map(Number);
  const end = new Date(y, m - 1, d + Math.max(days - 1, 0));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${end.getFullYear()}-${pad(end.getMonth() + 1)}-${pad(end.getDate())}`;
}

export interface PopularDestinationSelection {
  destination: string;
  days: number;
  startDate: string;
}

interface Props {
  onSelect: (dest: PopularDestinationSelection) => void;
  /** Desktop column count (defaults to 3; pass 2 when placed in a sidebar rail). */
  columns?: 2 | 3;
}

/**
 * Editorial photo cards for one-click trip presets. Uses crisp below-photo
 * captions so titles, taglines, and dates stay effortlessly scannable.
 */
export function PopularCitiesRow({ onSelect, columns = 3 }: Props) {
  if (FEATURED_DESTINATIONS.length === 0) return null;
  const startDate = isoDateOffset(7);

  return (
    <Box
      component="ul"
      aria-label="Popular trips"
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        display: { xs: 'flex', md: 'grid' },
        gridTemplateColumns: {
          md: columns === 2 ? 'repeat(2, minmax(0, 1fr))' : 'repeat(3, minmax(0, 1fr))',
        },
        gap: columns === 2 ? 1.5 : 2,
        overflowX: { xs: 'auto', md: 'visible' },
        scrollSnapType: { xs: 'x mandatory', md: 'none' },
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': { display: 'none' },
        mx: { xs: -2, sm: -3, md: 0 },
        px: { xs: 2, sm: 3, md: 0 },
        pb: { xs: 1, md: 0 },
      }}
    >
      {FEATURED_DESTINATIONS.map((dest) => {
        const range = formatDateRange(startDate, endDateFor(startDate, dest.days));
        const tagline = TAGLINES[dest.slug];
        return (
          <Box
            component="li"
            key={dest.slug}
            sx={{ flex: { xs: '0 0 72%', sm: '0 0 44%', md: 'initial' }, minWidth: 0, scrollSnapAlign: 'start' }}
          >
            <ButtonBase
              onClick={() =>
                onSelect({
                  destination: `${dest.city}, ${dest.country}`,
                  days: dest.days,
                  startDate,
                })
              }
              aria-label={`Start a ${dest.days}-day trip to ${dest.city}`}
              sx={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'stretch',
                width: '100%',
                height: '100%',
                textAlign: 'left',
                borderRadius: radii.card,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                overflow: 'hidden',
                boxShadow: (t: Theme) => tgShadow(t, 'card'),
                transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  borderColor: (t: Theme) => alpha(t.palette.text.primary, 0.22),
                  boxShadow: (t: Theme) => tgShadow(t, 'cardHover'),
                },
                '&:hover .popular-city-title': {
                  color: 'primary.main',
                },
                '&:focus-visible': {
                  outline: 'none',
                  boxShadow: (t: Theme) => `0 0 0 3px ${alpha(t.palette.primary.main, 0.45)}`,
                },
              }}
            >
              <Box sx={{ position: 'relative', width: '100%' }}>
                <Photo
                  src={dest.heroImage}
                  alt=""
                  aspect="16/10"
                  zoomOnHover
                  sizes="(max-width: 900px) 72vw, 360px"
                />
                <Box
                  component="span"
                  sx={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    px: 1.25,
                    py: 0.375,
                    borderRadius: 999,
                    bgcolor: 'rgba(27, 23, 20, 0.72)',
                    backdropFilter: 'blur(8px)',
                    color: 'common.white',
                    fontSize: 11,
                    fontWeight: 600,
                    fontVariantNumeric: 'tabular-nums',
                    letterSpacing: '0.02em',
                  }}
                >
                  {dest.days} days
                </Box>
              </Box>
              <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 0.375, flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1 }}>
                  <Typography
                    component="span"
                    className="popular-city-title"
                    sx={{
                      fontFamily: fontDisplay,
                      fontSize: '1.25rem',
                      fontWeight: 500,
                      lineHeight: 1.2,
                      letterSpacing: '-0.015em',
                      color: 'text.primary',
                      transition: 'color 150ms',
                    }}
                  >
                    {dest.city}
                  </Typography>
                  {range ? (
                    <Typography
                      component="span"
                      sx={{
                        ...textScale.meta,
                        color: 'text.secondary',
                        fontVariantNumeric: 'tabular-nums',
                        flexShrink: 0,
                      }}
                    >
                      {range}
                    </Typography>
                  ) : null}
                </Box>
                {tagline ? (
                  <Typography
                    component="span"
                    sx={{
                      ...textScale.meta,
                      fontWeight: 400,
                      color: 'text.secondary',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {tagline}
                  </Typography>
                ) : null}
              </Box>
            </ButtonBase>
          </Box>
        );
      })}
    </Box>
  );
}
