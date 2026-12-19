'use client';

import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import type { FeedItem } from '@/hooks/useHomeFeed';
import { getCategoryIcon } from '@/lib/categoryIcons';
import { getCategoryMeta } from '@/lib/categoryMeta';
import { tgShadow } from '@/theme/shadows';
import { photoTextShadow, radii, textScale } from '@/theme/standards';

interface Props {
  city: string;
  entries: Array<[string, number]>;
  /** Already-loaded items used purely to pick a representative background photo per tile. */
  sampleItems: FeedItem[];
  onSelectCategory: (slug: string) => void;
}

function firstPhotoUrl(item: FeedItem): string | null {
  const imgs = item.item?.images;
  if (!Array.isArray(imgs)) return null;
  for (const img of imgs) {
    if (typeof img === 'string' && img) return img;
    if (img && typeof img === 'object' && typeof img.url === 'string' && img.url) {
      return img.url;
    }
  }
  return null;
}

function itemCategories(item: FeedItem): string[] {
  const cats: string[] = [];
  const prim = item.item?.primary_categories;
  if (Array.isArray(prim)) {
    for (const c of prim) {
      if (typeof c === 'string') cats.push(c.toLowerCase());
    }
  }
  if (typeof item.item?.category === 'string') {
    cats.push(item.item.category.toLowerCase());
  }
  if (item.entity_type === 'restaurant') cats.push('food');
  return cats;
}

/** Compact visual category explorer rendered at the bottom of the All overview.
 *  Replaces 10-12 slow, repetitive horizontal rails with a zero-network-cost
 *  entry grid that jumps directly into the focused FilteredCategoryView. */
export function InterestGrid({ city, entries, sampleItems, onSelectCategory }: Props) {
  const coverByCategory = useMemo(() => {
    const map = new Map<string, string>();
    const usedUrls = new Set<string>();
    for (const [slug] of entries) {
      const target = slug.toLowerCase();
      for (const it of sampleItems) {
        if (!itemCategories(it).includes(target)) continue;
        const url = firstPhotoUrl(it);
        if (!url || usedUrls.has(url)) continue;
        map.set(target, url);
        usedUrls.add(url);
        break;
      }
    }
    return map;
  }, [entries, sampleItems]);

  if (entries.length === 0) return null;

  return (
    <Stack component="section" spacing={1.75} aria-label={`Explore ${city} by interest`}>
      <Box>
        <Typography
          component="h2"
          sx={{ ...textScale.title, fontSize: '1.25rem', color: 'text.primary', m: 0 }}
        >
          Explore {city} by interest
        </Typography>
        <Typography sx={{ mt: 0.25, fontSize: 13, color: 'text.secondary' }}>
          Jump straight into any category for places, local experiences & bookable tours.
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gap: 1.5,
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            sm: 'repeat(3, minmax(0, 1fr))',
            lg: 'repeat(4, minmax(0, 1fr))',
            xl: 'repeat(5, minmax(0, 1fr))',
          },
        }}
      >
        {entries.map(([slug, count]) => {
          const meta = getCategoryMeta(slug);
          const Icon = getCategoryIcon(slug);
          const cover = coverByCategory.get(slug.toLowerCase());

          return (
            <ButtonBase
              key={slug}
              onClick={() => onSelectCategory(slug)}
              sx={(t) => ({
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                width: '100%',
                minHeight: 112,
                p: 1.75,
                borderRadius: radii.card,
                overflow: 'hidden',
                textAlign: 'left',
                border: '1px solid',
                borderColor: cover ? 'transparent' : 'divider',
                bgcolor: cover ? 'grey.900' : 'background.paper',
                boxShadow: tgShadow(t, 'card'),
                transition: 'transform 180ms ease, box-shadow 180ms ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: tgShadow(t, 'cardHover'),
                  '& .interest-bg': { transform: 'scale(1.05)' },
                  '& .interest-arrow': { transform: 'translateX(2px)', opacity: 1 },
                },
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: 'primary.main',
                  outlineOffset: 2,
                },
              })}
            >
              {cover ? (
                <>
                  <Box
                    className="interest-bg"
                    component="img"
                    src={cover}
                    alt=""
                    loading="lazy"
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transition: 'transform 260ms ease',
                    }}
                  />
                  <Box
                    aria-hidden
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(180deg, rgba(16,14,12,0.32) 0%, rgba(16,14,12,0.78) 100%)',
                    }}
                  />
                </>
              ) : null}

              <Box
                sx={{
                  position: 'relative',
                  zIndex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                }}
              >
                <Box
                  sx={(t) => ({
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 32,
                    height: 32,
                    borderRadius: 1.5,
                    bgcolor: cover
                      ? alpha(t.palette.common.white, 0.18)
                      : alpha(t.palette.primary.main, 0.1),
                    color: cover ? 'common.white' : 'primary.main',
                    backdropFilter: cover ? 'blur(6px)' : undefined,
                  })}
                >
                  <Icon size={16} aria-hidden />
                </Box>
                <Box
                  className="interest-arrow"
                  sx={{
                    color: cover ? 'common.white' : 'text.secondary',
                    opacity: 0.75,
                    transition: 'transform 160ms ease, opacity 160ms ease',
                  }}
                >
                  <ArrowRight size={15} aria-hidden />
                </Box>
              </Box>

              <Box sx={{ position: 'relative', zIndex: 1, mt: 2 }}>
                <Typography
                  sx={{
                    fontSize: 15,
                    fontWeight: 600,
                    lineHeight: 1.25,
                    color: cover ? 'common.white' : 'text.primary',
                    textShadow: cover ? photoTextShadow : undefined,
                  }}
                >
                  {meta.label}
                </Typography>
                <Typography
                  sx={{
                    mt: 0.25,
                    fontSize: 12,
                    fontWeight: 500,
                    fontVariantNumeric: 'tabular-nums',
                    color: cover ? 'rgba(255,255,255,0.85)' : 'text.secondary',
                    textShadow: cover ? photoTextShadow : undefined,
                  }}
                >
                  {count} {count === 1 ? 'pick' : 'picks'}
                </Typography>
              </Box>
            </ButtonBase>
          );
        })}
      </Box>
    </Stack>
  );
}
