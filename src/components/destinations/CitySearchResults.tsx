'use client';

import { ArrowLeft, Search } from 'lucide-react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { FeedCard, cardId } from '@/components/home/FeedCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import type { useCitySearch } from '@/hooks/useCitySearch';
import type { FeedItem } from '@/hooks/useHomeFeed';
import { radii, textScale } from '@/theme/standards';

interface Props {
  city: string;
  query: string;
  search: ReturnType<typeof useCitySearch>;
  onClear: () => void;
  activeItemId: string | null;
  onHoverItem: (id: string | null) => void;
  onCardClick: (item: FeedItem) => void;
}

const gridSx = {
  display: 'grid',
  gap: 2,
  gridTemplateColumns: {
    xs: '1fr',
    sm: 'repeat(2, minmax(0, 1fr))',
    md: 'repeat(3, minmax(0, 1fr))',
    xl: 'repeat(4, minmax(0, 1fr))',
  },
} as const;

/** What a free-text search found. When nothing fits, it says so and shows the
 *  closest places as a suggestion, never as results. */
export function CitySearchResults({
  city,
  query,
  search,
  onClear,
  activeItemId,
  onHoverItem,
  onCardClick,
}: Props) {
  const { data, isLoading, isError, refetch } = search;
  const results = data?.results ?? [];
  const shown = results.length > 0 ? results : (data?.instead ?? []);
  const total = Math.max(data?.total ?? 0, results.length);

  return (
    <Stack component="section" spacing={2.5} aria-label={`Search results for ${query} in ${city}`} aria-busy={isLoading}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Typography component="h2" sx={{ ...textScale.title, fontSize: { xs: '1.25rem', sm: '1.5rem' }, m: 0 }}>
          “{query}” in {city}
          {results.length > 0 ? (
            <Box
              component="span"
              sx={{ ...textScale.support, ml: 1.25, fontVariantNumeric: 'tabular-nums', color: 'text.secondary' }}
            >
              {total > results.length ? `best ${results.length} of ${total}` : `${total} ${total === 1 ? 'place' : 'places'}`}
            </Box>
          ) : null}
        </Typography>
        <Button variant="ghost" size="sm" iconLeft={<ArrowLeft size={14} />} onClick={onClear}>
          All {city}
        </Button>
      </Box>

      {data?.notice ? (
        <Box
          role="status"
          sx={{
            ...textScale.support,
            px: 2,
            py: 1.5,
            borderRadius: radii.card,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            color: 'text.primary',
          }}
        >
          {data.notice}
        </Box>
      ) : null}

      {isLoading ? (
        <Box sx={gridSx}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} height={210} style={{ borderRadius: 16 }} />
          ))}
        </Box>
      ) : isError ? (
        <EmptyState
          title="The search didn’t go through"
          description="Check your connection and try again."
          variant="subtle"
          action={<Button variant="secondary" size="sm" onClick={() => void refetch()}>Try again</Button>}
        />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={<Search size={20} />}
          title={`Nothing for “${query}” in ${city} yet`}
          description="Try fewer words, or a neighbourhood or kind of place."
          variant="subtle"
          action={<Button variant="secondary" size="sm" onClick={onClear}>Back to all {city}</Button>}
        />
      ) : (
        <Box sx={gridSx}>
          {shown.map((it) => {
            const id = cardId(it);
            return (
              <FeedCard
                key={id}
                item={it}
                variant="grid"
                isActive={activeItemId === id}
                onHover={onHoverItem}
                onClick={() => onCardClick(it)}
              />
            );
          })}
        </Box>
      )}
    </Stack>
  );
}
