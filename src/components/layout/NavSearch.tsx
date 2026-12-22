'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import { useCityOptional } from '@/contexts';
import { PlaceSearchBox } from '@/components/explore/PlaceSearchBox';
import { citySearchHref, cityNamed } from '@/lib/nav/citySearch';
import { destinationSlug } from '@/lib/destinationSlug';

/** The compact search in the chat bar: opens the city page on its results. */
export function NavSearch() {
  const router = useRouter();
  const city = useCityOptional()?.city ?? null;
  const [, startTransition] = useTransition();
  const go = (href: string) => startTransition(() => router.push(href));

  return (
    <Box sx={{ display: { xs: 'none', md: 'block' } }}>
      <PlaceSearchBox
        city={city}
        placeholder={city ? undefined : 'Where to?'}
        onSearch={(q) => {
          const other = cityNamed(q);
          if (other) go(`/explore/${destinationSlug(other)}`);
          else if (city) go(citySearchHref(city, { q }));
          else go(`/trip?destination=${encodeURIComponent(q)}`);
        }}
        onCategory={city ? (category) => go(citySearchHref(city, { category })) : undefined}
      />
    </Box>
  );
}
