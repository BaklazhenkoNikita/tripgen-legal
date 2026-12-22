'use client';

import { useEffect, useMemo } from 'react';
import { notFound, useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ChevronLeft } from 'lucide-react';
import { useChatDock, useCity, useReportAIFocus } from '@/contexts';
import { destinationSlug } from '@/lib/destinationSlug';
import { extractPlaceId } from '@/lib/placeSlug';
import { useActivity } from '@/hooks/useActivity';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  normalizeFeedItem,
  type NormalizedFeedDetail,
} from '@/lib/feed/itemAdapter';
import type { FeedItem } from '@/hooks/useHomeFeed';
import type { TravelActivity } from '@/types';
import { PlaceDetailContent } from '@/components/places/PlaceDetailContent';

interface Props {
  city: string;
  place: string;
}

/** Client interactivity for the place page. The route file is a server
 *  component (for metadata + JSON-LD); this child handles city-context
 *  sync, the back button, and the live activity fetch. */
export function PlaceFullPageClient({ city, place }: Props) {
  const placeId = useMemo(() => extractPlaceId(place), [place]);
  const router = useRouter();
  const { city: activeCity, setCity } = useCity();

  useEffect(() => {
    if (city && activeCity !== city) setCity(city);
  }, [city, activeCity, setCity]);

  if (!placeId) notFound();

  const { data: activity, isLoading, isError } = useActivity(placeId);

  const detail = useMemo<NormalizedFeedDetail | null>(
    () => (activity ? normalizeFeedItem(activityToFeedItem(activity)) : null),
    [activity],
  );

  // Tell the floating chat which place is on screen (attached as a chip),
  // and let "Ask Periplo" open it scoped to this place.
  const focus = useMemo(
    () =>
      detail && !detail.isViator
        ? {
            id: detail.id,
            type: detail.saveEntityType === 'restaurant' ? ('restaurant' as const) : ('activity' as const),
            name: detail.title,
          }
        : null,
    [detail],
  );
  useReportAIFocus(focus);
  const dock = useChatDock();

  const cityHref = `/explore/${destinationSlug(city)}`;

  return (
    <Box
      sx={{
        position: 'relative',
        mx: 'auto',
        maxWidth: 1200,
        px: { xs: 2, sm: 3, lg: 4 },
        py: 3,
      }}
    >
      <Box sx={{ mb: 2 }}>
        <Button
          variant="ghost"
          size="sm"
          iconLeft={<ChevronLeft size={16} />}
          onClick={() => router.push(cityHref)}
        >
          {city ? `Back to ${city}` : 'Back'}
        </Button>
      </Box>

      {isLoading ? (
        <PlaceDetailSkeleton />
      ) : isError || !detail ? (
        <NotFoundLite city={city} cityHref={cityHref} />
      ) : (
        <PlaceDetailContent
          detail={detail}
          city={city}
          layout="page"
          onAsk={
            focus
              ? () =>
                  dock.open({
                    context: { entity_id: focus.id, entity_type: focus.type, entity_name: focus.name },
                  })
              : undefined
          }
        />
      )}
    </Box>
  );
}

/** Convert a TravelActivity (from `/api/activity/{id}`) into the loose
 *  FeedItem envelope expected by `normalizeFeedItem`. The normalizer
 *  reads scalar fields from `item.*`, so we just stuff matching keys in. */
function activityToFeedItem(activity: TravelActivity): FeedItem {
  const coords =
    activity.coordinates ??
    (activity.latitude != null && activity.longitude != null
      ? { lat: activity.latitude, lng: activity.longitude }
      : undefined);

  return {
    item: {
      _id: activity.id,
      name: activity.name,
      title: activity.name,
      description: activity.description,
      address: activity.address,
      images: activity.images,
      coordinates: coords,
      primary_categories: activity.primary_categories,
      category: activity.category?.[0],
      duration: activity.duration,
      cost: activity.cost,
      working_hours: activity.working_hours,
      closed_weekdays: activity.closed_weekdays,
      rating: activity.rating,
      vibe_tags: activity.vibe_tags,
      secondary_tags: activity.secondary_tags,
      website_url: activity.website_url,
      insider_tips: activity.insider_tips,
      interesting_facts: activity.interesting_facts,
    },
    score: 0,
    entity_type: 'activity',
  };
}

function PlaceDetailSkeleton() {
  return (
    <Stack spacing={3}>
      <Skeleton
        variant="block"
        width="100%"
        style={{ aspectRatio: '2 / 1', height: 'auto' }}
      />
      <Stack spacing={1.5} sx={{ maxWidth: 720 }}>
        <Skeleton variant="line" height={16} width="20%" />
        <Skeleton variant="line" height={36} width="70%" />
        <Skeleton variant="line" height={14} width="40%" />
        <Skeleton variant="line" height={14} width="100%" />
        <Skeleton variant="line" height={14} width="92%" />
        <Skeleton variant="line" height={14} width="85%" />
      </Stack>
    </Stack>
  );
}

function NotFoundLite({
  city,
  cityHref,
}: {
  city: string;
  cityHref: string;
}) {
  const router = useRouter();
  return (
    <Box sx={{ py: 8, textAlign: 'center' }}>
      <Typography
        component="h1"
        sx={{ fontSize: 24, fontWeight: 600, color: 'text.primary' }}
      >
        Place not found
      </Typography>
      <Typography sx={{ mt: 1, fontSize: 14, color: 'text.secondary' }}>
        We couldn&apos;t find this place. It may have been removed, or the link
        is incorrect.
      </Typography>
      <Box sx={{ mt: 3 }}>
        <Button variant="primary" size="md" onClick={() => router.push(cityHref)}>
          Back to {city || 'Explore'}
        </Button>
      </Box>
    </Box>
  );
}
