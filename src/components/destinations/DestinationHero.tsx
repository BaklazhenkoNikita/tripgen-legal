'use client';

import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCity } from '@/contexts';
import { useRecentDestinations } from '@/hooks/useRecentDestinations';
import { destinationSlug } from '@/lib/destinationSlug';
import { displayDestination } from '@/lib/cities/normalizeCity';
import { isPreOptimizedImage } from '@/lib/imageSource';
import { markImageBroken, useOrderedImages } from '@/lib/brokenImages';
import { CityPickerPopover } from './CityPickerPopover';
import { destinations } from '@/data/destinations';
import { fontDisplay } from '@/theme/standards';
import type { DestinationInfo } from '@/types';
import { Eyebrow } from '@/components/layout/Eyebrow';

interface Props {
  city: string;
  info?: DestinationInfo | null;
  isLoading?: boolean;
  /** Photos to use when the destination info has none of its own. */
  fallbackImages?: readonly string[];
  /**
   * `compact` — trip workspace banner: 224/248px min-height, static title (no
   * city picker), city-only title with the country as eyebrow. `default` — the
   * full explore hero with the city picker.
   */
  variant?: 'default' | 'compact';
  /** Bottom-right slot (compact), e.g. the trip's dates/budget band. */
  trailing?: ReactNode;
}

const SWIPE_THRESHOLD = 40;
// Warm-espresso 3-stop scrim for crisp WCAG AA+ contrast over bright photography.
const HERO_GRADIENT_LIGHT =
  'linear-gradient(180deg, rgba(18,15,12,0.06) 0%, rgba(18,15,12,0.28) 42%, rgba(18,15,12,0.68) 76%, rgba(18,15,12,0.88) 100%)';
const HERO_GRADIENT_DARK =
  'linear-gradient(180deg, rgba(14,12,10,0.12) 0%, rgba(14,12,10,0.38) 42%, rgba(14,12,10,0.78) 76%, rgba(14,12,10,0.92) 100%)';

function findCuratedHeroImage(cityName: string): string | null {
  const normalized = cityName.trim().toLowerCase();
  if (!normalized) return null;
  const match =
    destinations.find((d) => d.city.toLowerCase() === normalized) ??
    destinations.find((d) => normalized.startsWith(`${d.city.toLowerCase()},`)) ??
    destinations.find((d) => normalized.startsWith(d.city.toLowerCase()));
  return match?.heroImage ?? null;
}

/** Shared overlay-style hero used on both the destination explore page and the
 *  trip detail page. Uses flex flow so content never clips vertically on narrow
 *  screens even with wrapped metadata or trailing chips. */
export function DestinationHero({
  city,
  info,
  fallbackImages,
  variant = 'default',
  trailing,
}: Props) {
  const compact = variant === 'compact';
  const place = displayDestination(city);
  const country = info?.country ?? (compact ? place.country : undefined);
  const titleText = compact ? place.city : city;
  const altText = `${titleText}${country ? `, ${country}` : ''}`;

  const candidatePhotos = useMemo(() => {
    const curated = findCuratedHeroImage(place.city || city);
    const fromInfo = (info?.images ?? [])
      .map((img) => img?.url ?? '')
      .filter((url) => url.length > 0);
    const combined: string[] = [];
    if (curated) combined.push(curated);
    for (const url of fromInfo.length > 0 ? fromInfo : (fallbackImages ?? [])) {
      if (url && !combined.includes(url)) combined.push(url);
    }
    return combined;
  }, [city, place.city, info?.images, fallbackImages]);
  // Photos that fail to load move to the end, so the hero opens on a working
  // photo instead of an empty slide when the first one is broken.
  const { ordered: photos, isBroken } = useOrderedImages(candidatePhotos);

  const [index, setIndex] = useState(0);
  const startX = useRef<number | null>(null);
  const total = photos.length;
  const hasMany = total > 1;

  const router = useRouter();
  const { city: activeCity, setCity } = useCity();
  const { add: recordRecent } = useRecentDestinations();
  const [pickerOpen, setPickerOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const onPickCity = useCallback(
    (next: string) => {
      if (!next) return;
      setCity(next);
      recordRecent(next);
      setPickerOpen(false);
      if (next.toLowerCase() !== city.toLowerCase()) {
        router.push(`/explore/${destinationSlug(next)}`);
      }
    },
    [city, router, setCity, recordRecent],
  );

  const goTo = useCallback(
    (i: number) => {
      if (total === 0) return;
      setIndex(((i % total) + total) % total);
    },
    [total],
  );
  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  const onTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (startX.current == null) return;
    const delta = (e.changedTouches[0]?.clientX ?? startX.current) - startX.current;
    startX.current = null;
    if (!hasMany) return;
    if (delta > SWIPE_THRESHOLD) prev();
    else if (delta < -SWIPE_THRESHOLD) next();
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!hasMany) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  };
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();

  const facts = useMemo(() => buildFacts(info), [info]);

  return (
    <Box
      component="section"
      role="region"
      aria-label={`About ${altText}`}
      tabIndex={hasMany ? 0 : -1}
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 3,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        minHeight: compact ? { xs: 224, sm: 240, md: 256 } : { xs: 300, md: 420 },
        bgcolor: '#2B2622',
        outline: 'none',
        // Warm fallback when there is no image at all.
        ...(total === 0
          ? {
              background:
                'linear-gradient(135deg, #2D2622 0%, #4A3931 100%)',
            }
          : null),
      }}
    >
      {photos.map((url, i) => (
        <Box
          key={url}
          sx={{
            position: 'absolute',
            inset: 0,
            opacity: i === index ? 1 : 0,
            transition: 'opacity 0.4s ease',
          }}
          aria-hidden={i !== index}
        >
          {isBroken(url) ? null : (
            <Image
              src={url}
              alt={i === 0 ? altText : ''}
              fill
              priority={i === 0}
              sizes="(max-width: 1024px) 100vw, 1400px"
              unoptimized={isPreOptimizedImage(url)}
              onError={() => markImageBroken(url)}
              style={{ objectFit: 'cover' }}
            />
          )}
        </Box>
      ))}

      {/* Overlay gradient for text legibility. */}
      <Box
        aria-hidden
        sx={(t) => ({
          pointerEvents: 'none',
          position: 'absolute',
          inset: 0,
          background: t.palette.mode === 'dark' ? HERO_GRADIENT_DARK : HERO_GRADIENT_LIGHT,
        })}
      />

      {hasMany ? (
        <>
          <Box
            component="button"
            type="button"
            onClick={(e) => { stop(e); prev(); }}
            aria-label="Previous photo"
            sx={navZoneSx('left')}
          >
            <ChevronLeft size={28} aria-hidden />
          </Box>
          <Box
            component="button"
            type="button"
            onClick={(e) => { stop(e); next(); }}
            aria-label="Next photo"
            sx={navZoneSx('right')}
          >
            <ChevronRight size={28} aria-hidden />
          </Box>
          <Box
            sx={{
              position: 'absolute',
              left: '50%',
              bottom: 12,
              transform: 'translateX(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              zIndex: 2,
            }}
          >
            {photos.map((_, i) => (
              <Box
                key={i}
                component="button"
                type="button"
                onClick={(e) => { stop(e); goTo(i); }}
                aria-label={`Go to photo ${i + 1}`}
                aria-current={i === index ? 'true' : undefined}
                sx={{
                  height: 6,
                  width: i === index ? 20 : 6,
                  borderRadius: 999,
                  border: 0,
                  bgcolor: (t) =>
                    i === index ? t.palette.common.white : alpha(t.palette.common.white, 0.55),
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                  p: 0,
                  '&:hover': { bgcolor: (t) => alpha(t.palette.common.white, 0.85) },
                }}
              />
            ))}
          </Box>
        </>
      ) : null}

      {/* Bottom content: sits in normal flex flow so text never clips at the top edge. */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'flex-end' },
          justifyContent: 'space-between',
          gap: { xs: 1.5, sm: 2 },
          px: { xs: 2.5, sm: 3.5 },
          pt: compact ? { xs: 5, sm: 6 } : { xs: 8, sm: 10 },
          // Reserve room for the dot strip.
          pb: hasMany ? { xs: 4.5, sm: 5 } : { xs: 2.5, sm: 3.5 },
        }}
      >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 0.75,
          minWidth: 0,
          maxWidth: 720,
        }}
      >
        {country ? (
          <Eyebrow tone="inverse">{country}</Eyebrow>
        ) : null}
        {compact ? (
          <Typography
            component="h1"
            sx={{
              fontFamily: fontDisplay,
              fontSize: { xs: 34, sm: 44 },
              fontWeight: 500,
              color: 'common.white',
              lineHeight: 1.08,
              letterSpacing: '-0.025em',
              textShadow: '0 2px 14px rgba(0,0,0,0.45)',
              m: 0,
            }}
          >
            {titleText}
          </Typography>
        ) : (
        <Box
          component="button"
          ref={triggerRef}
          type="button"
          onClick={(e) => { stop(e); setPickerOpen((v) => !v); }}
          aria-haspopup="listbox"
          aria-expanded={pickerOpen}
          aria-label={`Change city (currently ${city})`}
          sx={{
            display: 'inline-flex',
            alignItems: 'baseline',
            gap: { xs: 0.75, sm: 1 },
            border: 0,
            background: 'transparent',
            p: 0,
            m: 0,
            cursor: 'pointer',
            color: 'common.white',
            textAlign: 'left',
            '&:focus-visible': {
              outline: (t) => `2px solid ${t.palette.primary.main}`,
              outlineOffset: 4,
              borderRadius: 4,
            },
            '& .city-name': {
              transition: 'opacity 0.15s ease',
            },
            '&:hover .city-name': {
              textDecoration: 'underline',
              textDecorationThickness: '2px',
              textUnderlineOffset: '6px',
            },
            '&:hover .city-chev': {
              opacity: 1,
              transform: 'translateY(2px)',
            },
          }}
        >
          <Typography
            component="h1"
            className="city-name"
            sx={{
              fontFamily: fontDisplay,
              fontSize: { xs: 36, sm: 52 },
              fontWeight: 500,
              color: 'common.white',
              lineHeight: 1.08,
              letterSpacing: '-0.025em',
              textShadow: '0 2px 14px rgba(0,0,0,0.45)',
              m: 0,
            }}
          >
            {city}
          </Typography>
          <Box
            component="span"
            className="city-chev"
            aria-hidden
            sx={{
              display: 'inline-flex',
              opacity: 0.85,
              transition: 'opacity 0.15s ease, transform 0.15s ease',
              filter: 'drop-shadow(0 1px 6px rgba(0,0,0,0.55))',
            }}
          >
            <ChevronDown size={22} />
          </Box>
        </Box>
        )}

        {compact ? null : (
        <CityPickerPopover
          open={pickerOpen}
          anchorEl={triggerRef.current}
          onClose={() => setPickerOpen(false)}
          onPick={onPickCity}
          selectedCity={activeCity ?? city}
        />
        )}

        {facts.length > 0 ? (
          <Box
            sx={{
              mt: 1,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 0,
              fontSize: 14,
              fontWeight: 500,
              color: 'common.white',
              textShadow: '0 2px 12px rgba(0,0,0,0.85)',
            }}
          >
            {facts.map((f, i) => (
              <Box
                key={f}
                component="span"
                sx={{ display: 'inline-flex', alignItems: 'center' }}
              >
                {i > 0 ? (
                  <Box
                    aria-hidden
                    component="span"
                    sx={{ mx: 1, color: (t) => alpha(t.palette.common.white, 0.65) }}
                  >
                    ·
                  </Box>
                ) : null}
                {f}
              </Box>
            ))}
          </Box>
        ) : null}

      </Box>
      {trailing ? <Box sx={{ flexShrink: 0, maxWidth: '100%' }}>{trailing}</Box> : null}
      </Box>
    </Box>
  );
}

function buildFacts(info?: DestinationInfo | null): string[] {
  if (!info) return [];
  const out: string[] = [];
  if (info.currency) out.push(info.currency);
  if (info.language) out.push(info.language);
  if (info.timezone) out.push(clampTimezone(info.timezone));
  if (info.climate) out.push(clampClimate(info.climate));
  return out;
}

// Collapse verbose server timezone strings like
// "Central European Time (CET), UTC+1 (or CEST, UTC+2 during summer)" → "CET · UTC+1".
function clampTimezone(tz: string): string {
  const clean = tz.trim();
  const abbr = clean.match(/\(([A-Z]{2,5})\)/)?.[1];
  const offset = clean.match(/UTC[+-]\d+(?::\d+)?/i)?.[0]?.toUpperCase();
  if (abbr && offset) return `${abbr} (${offset})`;
  if (offset) return offset;
  const firstClause = clean.split(/[;(,]/)[0]?.trim() ?? clean;
  return firstClause.length > 26 ? `${firstClause.slice(0, 25)}…` : firstClause;
}

// Climate names are single words ("Mediterranean", "Tropical"). If the server
// sends a sentence ("Mediterranean with mild winters…") we'd otherwise show a
// partial fragment like "Mediterranean with" — so just take the first word.
function clampClimate(climate: string): string {
  const first = climate.trim().split(/\s+/)[0] ?? '';
  return first.replace(/[,.;:]+$/, '');
}

function navZoneSx(side: 'left' | 'right') {
  const gradient =
    side === 'left'
      ? 'linear-gradient(90deg, rgba(0,0,0,0.45), rgba(0,0,0,0))'
      : 'linear-gradient(270deg, rgba(0,0,0,0.45), rgba(0,0,0,0))';
  return {
    position: 'absolute' as const,
    top: 0,
    bottom: 0,
    [side]: 0,
    width: '30%',
    border: 0,
    p: 0,
    m: 0,
    background: 'transparent',
    cursor: 'pointer',
    color: 'common.white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: side === 'left' ? 'flex-start' : 'flex-end',
    pl: side === 'left' ? 1.5 : 0,
    pr: side === 'right' ? 1.5 : 0,
    zIndex: 1,
    outline: 'none',
    '& > svg': {
      opacity: 0,
      transition: 'opacity 0.2s ease',
      filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.55))',
    },
    '&:hover, &:focus-visible': {
      background: gradient,
    },
    '&:hover > svg, &:focus-visible > svg': { opacity: 1 },
  };
}
