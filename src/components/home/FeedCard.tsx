'use client';

import { forwardRef, type KeyboardEvent, type MouseEvent } from 'react';
import { Compass, Heart, Landmark, Sparkles, Star, Ticket, Utensils, type LucideIcon } from 'lucide-react';
import type { FeedItem } from '@/hooks/useHomeFeed';
import { entityLabel } from '@/lib/map/categoryColors';
import { useShortlistAdd, useShortlistRemove, useShortlistIds } from '@/hooks/useShortlist';
import { emitSignal } from '@/hooks/useSignals';
import type { EntityType } from '@/types';
import { Photo } from '@/components/ui/Photo';
import { Badge } from '@/components/ui/Badge';
import { Tooltip } from '@/components/ui/Tooltip';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { tgShadow } from '@/theme/shadows';
import { radii, textScale } from '@/theme/standards';

interface Props {
  item: FeedItem;
  onHover?: (id: string | null) => void;
  isActive?: boolean;
  onClick?: () => void;
  /** 'rail' = fixed 288px (legacy flex rails). 'grid' = fluid 100% (grids, fitted rails). */
  variant?: 'rail' | 'grid';
  /** Show the "Sight / Food / Tour" chip. Off in category rows whose title already says it. */
  showTypeBadge?: boolean;
}

const ENTITY_ICONS: Record<string, LucideIcon> = {
  exploration: Landmark,
  activity: Sparkles,
  restaurant: Utensils,
  live_event: Ticket,
  viator: Compass,
};

function mapEntityType(t: FeedItem['entity_type']): EntityType | null {
  if (t === 'activity') return 'activity';
  if (t === 'exploration') return 'exploration';
  if (t === 'restaurant') return 'restaurant';
  if (t === 'live_event') return 'live_event';
  return null;
}

export const FeedCard = forwardRef<HTMLDivElement, Props>(function FeedCard(
  { item, onHover, isActive, onClick, variant = 'rail', showTypeBadge = true },
  ref,
) {
  const title = cardTitle(item);
  const imageUrl = firstImage(item);
  const meta = cardMetaParts(item);
  const id = cardId(item);
  const tone = entityTone(item.entity_type);

  const shortlistIds = useShortlistIds();
  const isSaved = shortlistIds.has(id);
  const addShortlist = useShortlistAdd();
  const removeShortlist = useShortlistRemove();
  const shortlistEntity = mapEntityType(item.entity_type);

  const toggleShortlist = (e: MouseEvent) => {
    e.stopPropagation();
    if (!shortlistEntity) return;
    if (isSaved) {
      removeShortlist.mutate(id);
      void emitSignal({ signal_type: 'dislike', entity_id: id, entity_type: shortlistEntity, screen: 'home' });
    } else {
      addShortlist.mutate({ entity_id: id, entity_type: shortlistEntity, city: item.item.city });
      void emitSignal({ signal_type: 'like', entity_id: id, entity_type: shortlistEntity, screen: 'home' });
    }
  };

  const eventDate = item.entity_type === 'live_event' && item.item.event_datetime
    ? formatEventDate(item.item.event_datetime as string)
    : null;

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };

  const overlaySubtitle = composeOverlaySubtitle(item, eventDate, meta);

  return (
    <Box
      ref={ref}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : -1}
      onClick={onClick}
      onKeyDown={onKey}
      onMouseEnter={() => onHover?.(id)}
      onMouseLeave={() => onHover?.(null)}
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        width: variant === 'grid' ? '100%' : 288,
        flexShrink: variant === 'grid' ? 1 : 0,
        cursor: 'pointer',
        overflow: 'hidden',
        borderRadius: radii.card,
        border: '1px solid',
        borderColor: isActive ? 'primary.main' : 'divider',
        bgcolor: 'background.paper',
        textAlign: 'left',
        boxShadow: (t) =>
          isActive
            ? `0 0 0 1px ${t.palette.primary.main}, ${tgShadow(t, 'cardHover')}`
            : tgShadow(t, 'card'),
        transform: isActive ? 'translateY(-2px)' : 'none',
        transition: 'transform 200ms, box-shadow 200ms, border-color 200ms',
        '&:hover': {
          borderColor: (t) => alpha(t.palette.text.primary, 0.22),
          boxShadow: (t) => tgShadow(t, 'cardHover'),
          transform: 'translateY(-2px)',
        },
        '&:hover .feed-card-title': {
          color: 'primary.main',
        },
        '&:focus-visible': {
          outline: '2px solid',
          outlineColor: 'primary.main',
          outlineOffset: 2,
        },
      }}
    >
      <Box sx={{ position: 'relative', width: '100%' }}>
        <Photo
          src={imageUrl}
          alt={title}
          aspect="3/2"
          zoomOnHover
          fallbackIcon={ENTITY_ICONS[item.entity_type ?? '']}
          sizes={variant === 'grid' ? '(max-width: 600px) 100vw, 320px' : '288px'}
        />
        <Box
          sx={{
            pointerEvents: 'none',
            position: 'absolute',
            insetInline: 12,
            top: 12,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          {tone && showTypeBadge ? (
            <Box
              component="span"
              sx={{
                pointerEvents: 'auto',
                display: 'inline-flex',
                bgcolor: (t) => alpha(t.palette.background.paper, 0.94),
                borderRadius: 999,
                backdropFilter: 'blur(8px)',
              }}
            >
              <Badge tone={tone} size="sm">
                {entityLabel(item.entity_type)}
              </Badge>
            </Box>
          ) : (
            <Box component="span" />
          )}
          {shortlistEntity ? (
            <Tooltip content={isSaved ? 'Remove from saved' : 'Save'}>
              <IconButton
                aria-pressed={isSaved}
                aria-label={isSaved ? 'Remove from saved' : 'Save'}
                onClick={toggleShortlist}
                size="small"
                sx={{
                  pointerEvents: 'auto',
                  height: 36,
                  width: 36,
                  // 44px hit area around the 36px visual.
                  '&::after': { content: '""', position: 'absolute', inset: -4 },
                  borderRadius: '50%',
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: (t) => alpha(t.palette.background.paper, 0.92),
                  backdropFilter: 'blur(8px)',
                  boxShadow: (t) => tgShadow(t, 'card'),
                  color: isSaved ? 'primary.main' : 'text.secondary',
                  '&:hover': {
                    bgcolor: 'background.paper',
                    color: 'primary.main',
                  },
                }}
              >
                <Heart
                  size={16}
                  aria-hidden
                  fill={isSaved ? 'currentColor' : 'none'}
                />
              </IconButton>
            </Tooltip>
          ) : null}
        </Box>
      </Box>

      {/* Editorial below-photo metadata — guarantees WCAG AAA contrast regardless
          of photo brightness or loading state, matching /community cards. */}
      <Box
        sx={{
          px: 2,
          py: 1.5,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 1.25,
          flex: 1,
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            component="h4"
            className="feed-card-title"
            sx={{
              fontSize: '0.975rem',
              fontWeight: 600,
              lineHeight: 1.32,
              color: 'text.primary',
              display: '-webkit-box',
              WebkitLineClamp: 1,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              transition: 'color 150ms',
              m: 0,
            }}
          >
            {title}
          </Typography>
          {overlaySubtitle ? (
            <Typography
              sx={{
                ...textScale.meta,
                fontWeight: 400,
                mt: 0.375,
                color: 'text.secondary',
                fontVariantNumeric: 'tabular-nums',
                display: '-webkit-box',
                WebkitLineClamp: 1,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {overlaySubtitle}
            </Typography>
          ) : null}
        </Box>
        {typeof meta?.rating === 'number' ? (
          <Box
            component="span"
            sx={{
              flexShrink: 0,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.375,
              mt: 0.15,
              fontSize: 12,
              fontWeight: 600,
              fontVariantNumeric: 'tabular-nums',
              color: 'text.primary',
            }}
          >
            <Box sx={{ color: 'warning.main', display: 'inline-flex' }}>
              <Star size={12} fill="currentColor" stroke="currentColor" aria-hidden />
            </Box>
            {meta.rating.toFixed(1)}
          </Box>
        ) : null}
      </Box>
    </Box>
  );
});

function composeOverlaySubtitle(
  item: FeedItem,
  eventDate: string | null,
  meta: MetaParts | null,
): string | null {
  if (item.entity_type === 'restaurant') {
    const cuisines = item.item.cuisine_type as string[] | undefined;
    if (cuisines?.length) return cuisines.slice(0, 3).join(' · ');
  }
  if (item.entity_type === 'live_event') {
    const venue = item.item.venue as { name?: string } | undefined;
    const parts: string[] = [];
    if (eventDate) parts.push(eventDate);
    if (venue?.name) parts.push(venue.name);
    if (parts.length) return parts.join(' · ');
  }
  const parts: string[] = [];
  if (meta?.duration) parts.push(meta.duration);
  if (meta?.cost) parts.push(meta.cost);
  return parts.length ? parts.join(' · ') : null;
}

export function cardId(item: FeedItem): string {
  const inner = item?.item;
  if (!inner) return `feed-item-${Math.random().toString(36).slice(2, 10)}`;
  return (
    (inner._id as string | undefined) ??
    (inner.name as string | undefined) ??
    JSON.stringify(inner).slice(0, 32)
  );
}

function cardTitle(item: FeedItem): string {
  return (
    (item.item.title as string | undefined) ??
    (item.item.name as string | undefined) ??
    'Untitled'
  );
}

interface MetaParts {
  duration?: string;
  cost?: string;
  rating?: number;
}

function cardMetaParts(item: FeedItem): MetaParts | null {
  const parts: MetaParts = {};
  if (item.item.duration) parts.duration = item.item.duration as string;
  if (item.item.cost) parts.cost = item.item.cost as string;
  else if (item.item.price_range) parts.cost = item.item.price_range as string;
  if (typeof item.item.rating === 'number') parts.rating = item.item.rating as number;
  return parts.duration || parts.cost || parts.rating !== undefined ? parts : null;
}

function firstImage(item: FeedItem): string[] {
  const images = item.item.images as Array<{ url?: string | null }> | undefined;
  if (!images?.length) return [];
  // Every photo, so Photo can fall back to the next one if the first is broken.
  return images.map((img) => img?.url).filter((u): u is string => !!u);
}

function entityTone(t: FeedItem['entity_type']) {
  switch (t) {
    case 'activity': return 'activity' as const;
    case 'restaurant': return 'restaurant' as const;
    case 'live_event': return 'event' as const;
    case 'exploration': return 'exploration' as const;
    case 'viator': return 'viator' as const;
    default: return null;
  }
}


function formatEventDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}
