'use client';

import { ArrowLeft, Loader2 } from 'lucide-react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import type { FeedItem } from '@/hooks/useHomeFeed';
import type { BrowseCountsByType, BrowseEntityType } from '@/hooks/useBrowseFeed';
import { FeedCard, cardId } from '@/components/home/FeedCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { getCategoryIcon } from '@/lib/categoryIcons';
import { getCategoryMeta } from '@/lib/categoryMeta';
import { radii, textScale } from '@/theme/standards';

interface Props {
  city: string;
  category: string;
  entityType: BrowseEntityType;
  onEntityTypeChange: (next: BrowseEntityType) => void;
  onClearCategory: () => void;
  items: FeedItem[];
  total: number;
  countsByType: BrowseCountsByType;
  isLoading: boolean;
  isFetching: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  activeItemId: string | null;
  onHoverItem: (id: string | null) => void;
  onCardClick: (item: FeedItem) => void;
}

/** Focused Mode 2 view when a thematic category chip is selected.
 *  Replaces the multi-rail editorial overview with a server-backed, cleanly
 *  sub-filterable responsive grid that stays 1:1 synced with the map. */
export function FilteredCategoryView({
  city,
  category,
  entityType,
  onEntityTypeChange,
  onClearCategory,
  items,
  total,
  countsByType,
  isLoading,
  isFetching,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  activeItemId,
  onHoverItem,
  onCardClick,
}: Props) {
  const meta = getCategoryMeta(category);
  const Icon = getCategoryIcon(category);
  const isFood = category.toLowerCase() === 'food';

  const typeTabs: Array<{ key: BrowseEntityType; label: string; count: number }> = [
    { key: 'all', label: 'All', count: countsByType.all },
    { key: 'place', label: isFood ? 'Restaurants & Spots' : 'Places', count: countsByType.place },
    { key: 'activity', label: 'Experiences', count: countsByType.activity },
    { key: 'tour', label: 'Bookable Tours', count: countsByType.tour },
  ];

  const nonZeroBuckets = typeTabs.filter((t) => t.key !== 'all' && t.count > 0);
  const showTypeTabs = nonZeroBuckets.length > 1;
  const remaining = Math.max(0, total - items.length);

  return (
    <Stack component="section" spacing={2.5} aria-label={`${meta.label} in ${city}`}>
      {/* Header row */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              sx={(t) => ({
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: alpha(t.palette.primary.main, 0.1),
                color: 'primary.main',
                flexShrink: 0,
              })}
            >
              <Icon size={18} aria-hidden />
            </Box>
            <Typography
              component="h2"
              sx={{ ...textScale.title, fontSize: { xs: '1.25rem', sm: '1.5rem' }, m: 0 }}
            >
              {meta.label} in {city}
            </Typography>
            {!isLoading ? (
              <Box
                component="span"
                sx={(t) => ({
                  display: 'inline-flex',
                  alignItems: 'center',
                  borderRadius: 999,
                  px: 1.25,
                  py: 0.25,
                  fontSize: 12,
                  fontWeight: 600,
                  fontVariantNumeric: 'tabular-nums',
                  bgcolor: alpha(t.palette.text.primary, 0.06),
                  color: 'text.secondary',
                })}
              >
                {total}
              </Box>
            ) : null}
          </Box>
          {meta.tagline ? (
            <Typography sx={{ mt: 0.75, fontSize: 14, color: 'text.secondary' }}>
              {meta.tagline}
            </Typography>
          ) : null}
        </Box>

        <Button
          variant="ghost"
          size="sm"
          iconLeft={<ArrowLeft size={14} />}
          onClick={onClearCategory}
        >
          All {city}
        </Button>
      </Box>

      {/* Sub-filter type tabs (All / Places / Experiences / Bookable Tours) */}
      {showTypeTabs ? (
        <Box
          role="tablist"
          aria-label="Filter by content type"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          {typeTabs
            .filter((t) => t.key === 'all' || t.count > 0)
            .map((tab) => {
              const selected = entityType === tab.key;
              return (
                <ButtonBase
                  key={tab.key}
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onEntityTypeChange(tab.key)}
                  sx={(t) => ({
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    minHeight: 36,
                    borderRadius: 999,
                    px: 1.75,
                    fontSize: 13,
                    fontWeight: selected ? 600 : 500,
                    transition: 'background-color 150ms, color 150ms, border-color 150ms',
                    ...(selected
                      ? {
                          bgcolor: 'text.primary',
                          color: 'background.paper',
                        }
                      : {
                          border: '1px solid',
                          borderColor: 'divider',
                          bgcolor: 'background.paper',
                          color: 'text.secondary',
                          '&:hover': {
                            borderColor: 'text.disabled',
                            color: 'text.primary',
                          },
                        }),
                  })}
                >
                  <span>{tab.label}</span>
                  <Box
                    component="span"
                    sx={(t) => ({
                      fontSize: 11,
                      fontVariantNumeric: 'tabular-nums',
                      opacity: selected ? 0.8 : 0.7,
                      color: selected ? 'inherit' : t.palette.text.secondary,
                    })}
                  >
                    {tab.count}
                  </Box>
                </ButtonBase>
              );
            })}
        </Box>
      ) : null}

      {/* Grid results */}
      {isLoading ? (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              md: 'repeat(3, minmax(0, 1fr))',
              xl: 'repeat(4, minmax(0, 1fr))',
            },
          }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} height={210} style={{ borderRadius: 16 }} />
          ))}
        </Box>
      ) : items.length === 0 ? (
        <EmptyState
          title={`No ${meta.shortLabel.toLowerCase()} picks in ${city} yet`}
          description="Try another category or explore the full city overview."
          variant="subtle"
          action={
            <Button variant="secondary" size="sm" onClick={onClearCategory}>
              Back to all {city}
            </Button>
          }
        />
      ) : (
        <>
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
                md: 'repeat(3, minmax(0, 1fr))',
                xl: 'repeat(4, minmax(0, 1fr))',
              },
              opacity: isFetching && !isFetchingNextPage ? 0.72 : 1,
              transition: 'opacity 150ms ease',
            }}
          >
            {items.map((it) => {
              const id = cardId(it);
              return (
                <Box key={id} sx={{ minWidth: 0 }}>
                  <FeedCard
                    item={it}
                    variant="grid"
                    showTypeBadge
                    onHover={onHoverItem}
                    isActive={activeItemId === id}
                    onClick={() => onCardClick(it)}
                  />
                </Box>
              );
            })}
          </Box>

          {hasNextPage ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1 }}>
              <Button
                variant="secondary"
                size="md"
                onClick={onLoadMore}
                disabled={isFetchingNextPage}
                iconLeft={
                  isFetchingNextPage ? (
                    <Box
                      component="span"
                      sx={{
                        display: 'inline-flex',
                        animation: 'browse-spin 1s linear infinite',
                        '@keyframes browse-spin': { to: { transform: 'rotate(360deg)' } },
                      }}
                    >
                      <Loader2 size={14} />
                    </Box>
                  ) : undefined
                }
              >
                {isFetchingNextPage
                  ? 'Loading more...'
                  : remaining > 0
                    ? `Show more (${remaining} remaining)`
                    : 'Show more'}
              </Button>
            </Box>
          ) : (
            <Typography
              sx={{
                pt: 0.5,
                textAlign: 'center',
                fontSize: 12,
                color: 'text.disabled',
                borderRadius: radii.card,
              }}
            >
              Showing all {items.length} {meta.shortLabel.toLowerCase()} picks in {city}
            </Typography>
          )}
        </>
      )}
    </Stack>
  );
}
