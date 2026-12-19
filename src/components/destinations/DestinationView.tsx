'use client';

import { useCallback, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Map as MapIcon, Loader2 } from 'lucide-react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { Button } from '@/components/ui/Button';
import { tgShadow } from '@/theme/shadows';
import { useHomeFeed, type FeedItem } from '@/hooks/useHomeFeed';
import { useViatorFeed } from '@/hooks/useViatorFeed';
import { useDestinationInfo } from '@/hooks/useDestinationInfo';
import { useCategoryCounts } from '@/hooks/useCategoryCounts';
import { useBrowseFeed, type BrowseEntityType } from '@/hooks/useBrowseFeed';
import { CategoryChips } from '@/components/home/CategoryChips';
import { FeedRow } from '@/components/home/FeedRow';
import { ViatorRow } from '@/components/home/ViatorRow';
import { FloatingMapShell } from '@/components/home/FloatingMapShell';
import { MapSheet } from '@/components/home/MapSheet';
import { cardId } from '@/components/home/FeedCard';
import { getLatLng } from '@/lib/geo/coords';
import { destinationSlug } from '@/lib/destinationSlug';
import { placeSlugWithId } from '@/lib/placeSlug';
import { extractThematicEntries } from '@/lib/categoryMeta';
import type { MapPinData } from '@/components/map/Map';
import { FeedItemDrawer } from '@/components/explore/FeedItemDrawer';
import { DestinationHero } from './DestinationHero';
import { CityOverviewIntro, CityOverviewDetails } from './CityOverview';
import { WeatherForecastStrip } from './WeatherForecastStrip';
import { FilteredCategoryView } from './FilteredCategoryView';
import { InterestGrid } from './InterestGrid';

const breadcrumbLinkSx = {
  color: 'inherit',
  textDecoration: 'none',
  '&:hover': { color: 'text.primary' },
};

interface Props {
  city: string;
}

/** Live destination view with two clean modes:
 *  - Mode 1 (`All`): Editorial city overview — Must See sights, Curated
 *    Experiences, Where to Eat & Drink, Bookable Tours, Happening Now, and a
 *    visual Explore-by-Interest grid.
 *  - Mode 2 (Category selected): Server-backed, paginated FilteredCategoryView
 *    grid with type sub-tabs (All / Places / Experiences / Bookable Tours) and
 *    1:1 synced map pins. */
export function DestinationView({ city }: Props) {
  const router = useRouter();
  const { data: feed, isLoading } = useHomeFeed(city);
  const { data: viator } = useViatorFeed(city);
  const { data: info, isLoading: infoLoading } = useDestinationInfo(city);
  const { data: categoryData } = useCategoryCounts(city);

  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeEntityType, setActiveEntityType] = useState<BrowseEntityType>('all');
  const [openItem, setOpenItem] = useState<FeedItem | null>(null);
  const [mapVisible, setMapVisible] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const overviewId = useId();
  const filterBarRef = useRef<HTMLDivElement>(null);

  const handleCategoryChange = useCallback((next: string | null) => {
    setActiveCategory(next);
    setActiveEntityType('all');
    setActiveItemId(null);
  }, []);

  const handleSelectInterest = useCallback(
    (slug: string) => {
      handleCategoryChange(slug);
      filterBarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [handleCategoryChange],
  );

  // Mode 1: Editorial overview sections (cleanly separated, no duplicate Viator spam)
  const overview = useMemo(() => deriveOverviewSections(feed), [feed]);

  // Mode 2: Server-filtered, paginated browse feed when any category chip is active
  const browse = useBrowseFeed(city, {
    category: activeCategory,
    entityType: activeEntityType,
    enabled: Boolean(activeCategory),
  });

  const thematicEntries = useMemo(
    () => extractThematicEntries(categoryData),
    [categoryData],
  );

  const viatorItems = useMemo(
    () => (viator?.viator_activities ?? []) as FeedItem[],
    [viator?.viator_activities],
  );

  // Items currently represented on screen (drives both Map pins and pin-click lookup)
  const activeMapItems = useMemo<FeedItem[]>(() => {
    if (activeCategory) return browse.items;
    return [
      ...overview.mustSee,
      ...overview.experiences,
      ...overview.eat,
      ...overview.events,
      ...viatorItems,
    ];
  }, [activeCategory, browse.items, overview, viatorItems]);

  const pins = useMemo<MapPinData[]>(() => extractPins(activeMapItems), [activeMapItems]);

  const itemById = useMemo(() => {
    const map = new Map<string, FeedItem>();
    for (const item of activeMapItems) {
      map.set(cardId(item), item);
    }
    return map;
  }, [activeMapItems]);

  const handlePinClick = useCallback(
    (id: string) => {
      const item = itemById.get(id);
      if (!item) return;
      if (item.entity_type !== 'viator') {
        const title =
          (item.item.title as string | undefined) ??
          (item.item.name as string | undefined);
        const placeSlug = placeSlugWithId(title, cardId(item));
        const citySlug = destinationSlug(city);
        if (placeSlug && citySlug) {
          router.push(`/explore/${citySlug}/${placeSlug}`);
          return;
        }
      }
      setOpenItem(item);
    },
    [itemById, city, router],
  );

  const fallbackImages = useMemo(
    () =>
      ((feed?.exploration?.[0]?.item?.images ?? []) as Array<{ url?: string | null } | null>)
        .map((img) => img?.url)
        .filter((url): url is string => !!url),
    [feed?.exploration],
  );

  const interestSampleItems = useMemo(
    () => [
      ...overview.mustSee,
      ...overview.experiences,
      ...overview.eat,
      ...viatorItems,
    ],
    [overview, viatorItems],
  );

  return (
    <Box
      sx={{
        position: 'relative',
        mx: 'auto',
        maxWidth: 1440,
        px: { xs: 2, sm: 3, lg: 4 },
        pb: 6,
        pt: 3,
      }}
    >
      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box component="nav" sx={{ fontSize: 14, color: 'text.secondary' }}>
          <Box component={Link} href="/explore" sx={breadcrumbLinkSx}>
            Explore
          </Box>
          <Box component="span" sx={{ mx: 1 }}>/</Box>
          <Box component="span" sx={{ color: 'text.primary' }}>{city}</Box>
        </Box>
      </Box>

      <DestinationHero
        city={city}
        info={info}
        isLoading={infoLoading}
        fallbackImages={fallbackImages}
      />

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            md: 'minmax(0, 3fr) minmax(0, 2fr)',
          },
          alignItems: 'stretch',
          mt: 2.5,
        }}
      >
        <Box sx={{ minWidth: 0, display: 'flex', '& > *': { width: '100%' } }}>
          <CityOverviewIntro
            key={city}
            city={city}
            info={info}
            open={overviewOpen}
            onToggle={() => setOverviewOpen((v) => !v)}
            controlsId={overviewId}
            fill
          />
        </Box>

        <Box sx={{ minWidth: 0, display: 'flex', '& > *': { width: '100%' } }}>
          <WeatherForecastStrip location={city} />
        </Box>
      </Box>

      <Box sx={{ mt: 2.5 }}>
        <CityOverviewDetails
          key={`${city}-details`}
          city={city}
          info={info}
          open={overviewOpen}
          controlsId={overviewId}
        />
      </Box>

      {feed?.generating && !feed?.has_content ? (
        <Box
          sx={(t) => ({
            mt: 3,
            mb: -1,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 1.5,
            py: 1,
            borderRadius: 1.5,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: alpha(t.palette.primary.main, 0.06),
            color: 'text.secondary',
            fontSize: 13,
            '& .spin': { animation: 'destview-spin 1s linear infinite' },
            '@keyframes destview-spin': { to: { transform: 'rotate(360deg)' } },
          })}
        >
          <Box component="span" className="spin" sx={{ display: 'inline-flex' }} aria-hidden>
            <Loader2 size={14} />
          </Box>
          Building your {city} experience — this can take a few seconds.
        </Box>
      ) : null}

      <Box
        ref={filterBarRef}
        sx={{
          position: 'sticky',
          top: '4rem',
          zIndex: 10,
          scrollMarginTop: '4.5rem',
          mx: { xs: -2, sm: -3 },
          mb: 3,
          mt: 3,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: (t) =>
            alpha(t.palette.background.default, t.palette.mode === 'dark' ? 0.78 : 0.88),
          px: { xs: 2, sm: 3 },
          py: 1.5,
          backdropFilter: 'blur(12px)',
        }}
      >
        <CategoryChips
          city={city}
          active={activeCategory}
          onChange={handleCategoryChange}
        />
      </Box>

      <Box
        sx={{
          display: 'grid',
          gap: 5,
          gridTemplateColumns: '1fr',
        }}
      >
        <Stack spacing={4.5} sx={{ minWidth: 0 }}>
          {activeCategory ? (
            <FilteredCategoryView
              city={city}
              category={activeCategory}
              entityType={activeEntityType}
              onEntityTypeChange={setActiveEntityType}
              onClearCategory={() => handleCategoryChange(null)}
              items={browse.items}
              total={browse.total}
              countsByType={browse.countsByType}
              isLoading={browse.isLoading}
              isFetching={browse.isFetching}
              hasNextPage={browse.hasNextPage}
              isFetchingNextPage={browse.isFetchingNextPage}
              onLoadMore={() => void browse.fetchNextPage()}
              activeItemId={activeItemId}
              onHoverItem={setActiveItemId}
              onCardClick={setOpenItem}
            />
          ) : (
            <>
              <FeedRow
                title={`Must See in ${city}`}
                items={overview.mustSee}
                isLoading={isLoading}
                isGenerating={feed?.generating}
                activeItemId={activeItemId}
                onHoverItem={setActiveItemId}
                onCardClick={setOpenItem}
                emptyTitle={`No must-see picks in ${city} yet`}
                emptyDescription="Check back shortly while we finish curating this city."
                loadMore={
                  overview.mustSee.length >= 12
                    ? {
                        city,
                        sources: [{ contentType: 'exploration' }],
                        aiAugmentable: false,
                      }
                    : undefined
                }
              />

              <FeedRow
                title="Curated Experiences"
                items={overview.experiences}
                isLoading={isLoading}
                isGenerating={feed?.generating}
                activeItemId={activeItemId}
                onHoverItem={setActiveItemId}
                onCardClick={setOpenItem}
                emptyTitle="No curated experiences yet"
                loadMore={
                  overview.experiences.length >= 12
                    ? {
                        city,
                        sources: [{ contentType: 'activity' }],
                        aiAugmentable: false,
                      }
                    : undefined
                }
              />

              <FeedRow
                title="Where to Eat & Drink"
                items={overview.eat}
                isLoading={isLoading}
                isGenerating={feed?.generating}
                activeItemId={activeItemId}
                onHoverItem={setActiveItemId}
                onCardClick={setOpenItem}
                emptyTitle="No food picks yet"
              />

              <ViatorRow
                city={city}
                activeItemId={activeItemId}
                onHoverItem={setActiveItemId}
                onCardClick={setOpenItem}
                hideWhenEmpty={false}
                diversify
              />

              <FeedRow
                title="Happening Now"
                items={overview.events}
                isLoading={isLoading}
                isGenerating={feed?.events_generating}
                activeItemId={activeItemId}
                onHoverItem={setActiveItemId}
                onCardClick={setOpenItem}
                emptyTitle="No upcoming events"
              />

              <InterestGrid
                city={city}
                entries={thematicEntries}
                sampleItems={interestSampleItems}
                onSelectCategory={handleSelectInterest}
              />
            </>
          )}

          <Typography
            sx={{
              pt: 2,
              textAlign: 'center',
              fontSize: 12,
              color: 'text.disabled',
            }}
          >
            Want a full day-by-day plan?{' '}
            <Box
              component={Link}
              href="/trip"
              sx={{
                fontWeight: 500,
                color: 'primary.main',
                textUnderlineOffset: '2px',
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              Generate a trip
            </Box>
          </Typography>
        </Stack>

        <FloatingMapShell
          pins={pins}
          itemById={itemById}
          activePinId={activeItemId}
          onPinHover={setActiveItemId}
          onPinClick={handlePinClick}
          visible={mapVisible}
          onClose={() => setMapVisible(false)}
          clusterThreshold={Number.POSITIVE_INFINITY}
        />
      </Box>

      {!mapVisible && pins.length > 0 ? (
        <Box
          sx={{
            position: 'fixed',
            bottom: 'calc(32px + var(--tg-fab-clearance, 0px))',
            right: 32,
            zIndex: 20,
            display: { xs: 'none', lg: 'block' },
            boxShadow: (t) => tgShadow(t, 'cardHover'),
            borderRadius: 999,
          }}
        >
          <Button
            onClick={() => setMapVisible(true)}
            iconLeft={<MapIcon size={16} />}
            size="md"
          >
            Show map · {pins.length}
          </Button>
        </Box>
      ) : null}

      <MapSheet
        pins={pins}
        activePinId={activeItemId}
        onPinHover={setActiveItemId}
        onPinClick={handlePinClick}
      />

      <FeedItemDrawer item={openItem} city={city} onClose={() => setOpenItem(null)} />
    </Box>
  );
}

interface OverviewSections {
  mustSee: FeedItem[];
  experiences: FeedItem[];
  eat: FeedItem[];
  events: FeedItem[];
}

const MUST_SEE_LIMIT = 12;
const EXPERIENCES_LIMIT = 12;

function isFoodOnly(item: FeedItem): boolean {
  const prim = item.item?.primary_categories;
  return Array.isArray(prim) && prim.length === 1 && prim[0]?.toLowerCase() === 'food';
}

/** Build clean, non-overlapping sections for Mode 1 (All overview). */
function deriveOverviewSections(
  data: ReturnType<typeof useHomeFeed>['data'],
): OverviewSections {
  const empty: OverviewSections = { mustSee: [], experiences: [], eat: [], events: [] };
  if (!data) return empty;

  const isValid = (i: FeedItem | undefined | null): i is FeedItem => !!i && !!i.item;
  const rawExploration = (data.exploration ?? []).filter(isValid);
  const nonFoodExploration = rawExploration.filter((i) => !isFoodOnly(i));
  const sightPool = nonFoodExploration.length >= 4 ? nonFoodExploration : rawExploration;

  // Show must_see sights first, followed by remaining top sights so non-must_see
  // landmarks (e.g. Deoksugung Palace, Jongmyo Shrine) are never orphaned.
  const explicitMustSee = sightPool.filter((i) => i.item.must_see === true);
  const otherSights = sightPool.filter((i) => i.item.must_see !== true);
  const mustSee = [...explicitMustSee, ...otherSights].slice(0, MUST_SEE_LIMIT);

  const seenIds = new Set(mustSee.map(cardId));

  // Curated Experiences: local activities (and non-Viator, non-food For You picks)
  // kept cleanly separate from Bookable Tours and Where to Eat.
  const activityPool = [
    ...(data.for_you ?? []).filter(
      (i) => isValid(i) && i.entity_type === 'activity' && !isFoodOnly(i),
    ),
    ...(data.activities ?? []).filter((i) => isValid(i) && !isFoodOnly(i)),
  ];
  const experiences: FeedItem[] = [];
  for (const item of activityPool) {
    const id = cardId(item);
    if (seenIds.has(id)) continue;
    seenIds.add(id);
    experiences.push(item);
    if (experiences.length >= EXPERIENCES_LIMIT) break;
  }

  const eat = (data.restaurants ?? []).filter(isValid);
  const events = (data.events ?? []).filter(isValid);

  return { mustSee, experiences, eat, events };
}

function extractPins(items: FeedItem[]): MapPinData[] {
  const seen = new Set<string>();
  const pins: MapPinData[] = [];
  for (const item of items) {
    if (!item?.item) continue;
    const id = cardId(item);
    if (seen.has(id)) continue;
    const coord = getLatLng(item.item);
    if (!coord) continue;
    seen.add(id);
    pins.push({
      id,
      lat: coord.lat,
      lng: coord.lng,
      title:
        (item.item.title as string | undefined) ??
        (item.item.name as string | undefined) ??
        'Item',
      entityType: item.entity_type,
    });
  }
  return pins;
}
