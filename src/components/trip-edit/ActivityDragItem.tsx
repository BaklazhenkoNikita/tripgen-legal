'use client';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { alpha, type Theme } from '@mui/material/styles';
import { CalendarX2, Clock, Footprints, GripVertical, Sparkles, Star, X } from 'lucide-react';
import { Draggable, type DraggableProvided } from '@hello-pangea/dnd';
import type { TravelActivity } from '@/types';
import { getActivityImageUrl } from '@/hooks/useActivityPhotos';
import { Photo } from '@/components/ui/Photo';
import { Badge } from '@/components/ui/Badge';
import { tgShadow } from '@/theme/shadows';
import { radii, textScale } from '@/theme/standards';

interface Props {
  activity: TravelActivity;
  index: number;
  photoMap?: Record<string, string>;
  onDelete?: () => void;
  onClick?: () => void;
  /** Render as a plain, non-draggable card (used on read-only trip surfaces). */
  readOnly?: boolean;
  /** 1-based stop order within the day — shown on the timeline rail and
   *  matched to the numbered map marker. */
  stopNumber?: number;
  /** Estimated travel to the next stop, e.g. "5 min walk". Rendered as a
   *  timeline connector below the card instead of trapped inside it. */
  travelToNext?: string | null;
  /** True when another stop follows in the same day (draws the timeline line). */
  hasNext?: boolean;
  /** The weekday's name when the stop is closed on the day it is planned for. */
  closedOn?: string | null;
  /** Highlighted because its map pin is hovered (bidirectional sync). */
  highlighted?: boolean;
  /** Fires this card's activity id on hover (null on leave) to highlight its pin. */
  onHoverChange?: (activityId: string | null) => void;
}

export function ActivityDragItem({
  activity,
  index,
  photoMap,
  onDelete,
  onClick,
  readOnly = false,
  stopNumber,
  travelToNext,
  hasNext = false,
  closedOn = null,
  highlighted = false,
  onHoverChange,
}: Props) {
  const imageUrl = getActivityImageUrl(activity, photoMap);
  const primaryCategory = activity.category?.[0];
  const categoryLabel = primaryCategory ? humanizeCategory(primaryCategory) : null;
  const extraCategories = (activity.category ?? []).slice(1, 2).map(humanizeCategory);
  const metaParts = [
    categoryLabel,
    activity.duration ?? null,
    ...(extraCategories.length > 0
      ? extraCategories
      : activity.time_of_visit
        ? [humanizeCategory(activity.time_of_visit)]
        : []),
  ].filter((x): x is string => Boolean(x));

  const renderCard = (provided?: DraggableProvided, isDragging = false) => (
    <Box
      ref={provided?.innerRef}
      {...(provided?.draggableProps ?? {})}
      sx={{
        display: 'grid',
        gridTemplateColumns: stopNumber != null ? '28px minmax(0, 1fr)' : 'minmax(0, 1fr)',
        columnGap: { xs: 1.25, sm: 1.75 },
        alignItems: 'stretch',
      }}
    >
      {/* Chronological timeline gutter: numbered stop pin + vertical route rail */}
      {stopNumber != null ? (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pt: 1.5,
          }}
        >
          <Box
            component="span"
            aria-hidden
            sx={{
              ...textScale.meta,
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 26,
              height: 26,
              borderRadius: '50%',
              flexShrink: 0,
              color: 'primary.contrastText',
              bgcolor: highlighted ? 'primary.dark' : 'primary.main',
              boxShadow: (t: Theme) =>
                highlighted
                  ? `0 0 0 4px ${alpha(t.palette.primary.main, 0.22)}`
                  : tgShadow(t, 'markerLabel'),
              transition: 'transform 160ms ease, box-shadow 160ms ease, background-color 160ms ease',
              transform: highlighted ? 'scale(1.08)' : 'none',
            }}
          >
            {stopNumber}
          </Box>
          {hasNext ? (
            <Box
              aria-hidden
              sx={{
                flex: 1,
                width: '1.5px',
                mt: 0.75,
                backgroundImage: (t: Theme) =>
                  `repeating-linear-gradient(to bottom, ${alpha(t.palette.text.primary, 0.22)} 0px, ${alpha(t.palette.text.primary, 0.22)} 4px, transparent 4px, transparent 8px)`,
              }}
            />
          ) : null}
        </Box>
      ) : null}

      {/* Card + inter-stop transit connector */}
      <Box sx={{ minWidth: 0, pb: hasNext ? 0.5 : 0 }}>
        <Box
          {...(provided?.dragHandleProps ?? {})}
          onClick={onClick}
          onMouseEnter={onHoverChange ? () => onHoverChange(activity.id) : undefined}
          onMouseLeave={onHoverChange ? () => onHoverChange(null) : undefined}
          role="button"
          tabIndex={0}
          sx={{
            position: 'relative',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'stretch',
            overflow: 'hidden',
            borderRadius: radii.card,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            cursor: readOnly ? 'pointer' : 'grab',
            userSelect: 'none',
            textAlign: 'left',
            boxShadow: (t: Theme) => tgShadow(t, 'card'),
            transition: 'border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease',
            ...(readOnly ? null : { '&:active': { cursor: 'grabbing' } }),
            '&:hover': {
              borderColor: (t: Theme) => alpha(t.palette.primary.main, 0.36),
              boxShadow: (t: Theme) => tgShadow(t, 'cardHover'),
              transform: 'translateY(-1px)',
            },
            '&:hover .activity-delete': { opacity: 1 },
            '&:hover .drag-grip': { opacity: 0.75 },
            ...(highlighted
              ? {
                  borderColor: (t: Theme) => alpha(t.palette.primary.main, 0.55),
                  boxShadow: (t: Theme) =>
                    `0 0 0 1px ${alpha(t.palette.primary.main, 0.3)}, ${tgShadow(t, 'cardHover')}`,
                }
              : null),
            ...(isDragging
              ? {
                  boxShadow: (t: Theme) => tgShadow(t, 'sheet'),
                  borderColor: (t: Theme) => alpha(t.palette.primary.main, 0.55),
                  outline: (t: Theme) => `2px solid ${alpha(t.palette.primary.main, 0.24)}`,
                  outlineOffset: 0,
                }
              : null),
          }}
        >
          {/* Left media thumbnail (compact landscape on sm+, full-bleed 16:9 on xs) */}
          <Box
            sx={{
              position: 'relative',
              width: { xs: '100%', sm: 148 },
              minHeight: { sm: 112 },
              flexShrink: 0,
              overflow: 'hidden',
              bgcolor: 'background.elevated',
              '& > div': {
                height: '100%',
                aspectRatio: { xs: '16 / 9', sm: 'auto' },
              },
            }}
          >
            <Photo
              src={imageUrl ?? null}
              alt={activity.name}
              aspect="4/3"
              zoomOnHover
              sizes="(max-width: 600px) 100vw, 148px"
            />
          </Box>

          {/* Right structured content */}
          <Box
            sx={{
              display: 'flex',
              flex: 1,
              minWidth: 0,
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 0.5,
              px: { xs: 2, sm: 2 },
              py: { xs: 1.5, sm: 1.5 },
              pr: onDelete ? { xs: 2, sm: 5 } : 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
              {!readOnly ? (
                <Box
                  component="span"
                  className="drag-grip"
                  aria-hidden
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    color: 'text.disabled',
                    opacity: 0.35,
                    ml: -0.75,
                    flexShrink: 0,
                    transition: 'opacity 150ms',
                  }}
                >
                  <GripVertical size={14} />
                </Box>
              ) : null}
              <Typography
                component="h4"
                sx={{
                  flex: 1,
                  minWidth: 0,
                  fontSize: '0.975rem',
                  fontWeight: 600,
                  lineHeight: 1.3,
                  color: 'text.primary',
                  m: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: { xs: 'normal', sm: 'nowrap' },
                }}
              >
                {activity.name}
              </Typography>
              <Box sx={{ display: 'flex', flexShrink: 0, alignItems: 'center', gap: 0.75 }}>
                {closedOn ? (
                  <Badge tone="warning" size="sm" iconLeft={<CalendarX2 size={11} aria-hidden />}>
                    Closed {closedOn}s
                  </Badge>
                ) : null}
                {activity.must_see ? (
                  <Badge tone="warning" size="sm" iconLeft={<Sparkles size={11} />}>
                    Must
                  </Badge>
                ) : null}
                {typeof activity.rating === 'number' ? (
                  <Box
                    component="span"
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.25,
                      fontSize: 12,
                      fontWeight: 600,
                      fontVariantNumeric: 'tabular-nums',
                      color: 'text.primary',
                    }}
                  >
                    <Box component="span" sx={{ color: 'warning.main', display: 'inline-flex' }}>
                      <Star size={12} fill="currentColor" aria-hidden />
                    </Box>
                    {activity.rating.toFixed(1)}
                  </Box>
                ) : null}
              </Box>
            </Box>

            {metaParts.length > 0 ? (
              <Typography
                component="div"
                sx={{
                  ...textScale.meta,
                  fontWeight: 500,
                  fontVariantNumeric: 'tabular-nums',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.625,
                  color: 'text.secondary',
                  overflow: 'hidden',
                  whiteSpace: 'nowrap',
                }}
              >
                {activity.duration ? (
                  <Clock size={12} aria-hidden style={{ flexShrink: 0, opacity: 0.8 }} />
                ) : null}
                <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {metaParts.join(' · ')}
                </Box>
              </Typography>
            ) : null}

            {activity.description ? (
              <Typography
                sx={{
                  fontSize: '0.835rem',
                  lineHeight: 1.48,
                  fontWeight: 400,
                  mt: 0.25,
                  color: 'text.secondary',
                  display: '-webkit-box',
                  WebkitBoxOrient: 'vertical',
                  WebkitLineClamp: 2,
                  overflow: 'hidden',
                }}
              >
                {activity.description}
              </Typography>
            ) : null}
          </Box>

          {onDelete && (
            <IconButton
              className="activity-delete"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              onMouseDown={(e) => e.stopPropagation()}
              title="Remove activity"
              aria-label={`Remove ${activity.name}`}
              size="small"
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                width: 28,
                height: 28,
                '&::after': { content: '""', position: 'absolute', inset: -6 },
                opacity: { xs: 0.9, md: 0 },
                transition: 'opacity 0.15s ease, background-color 0.15s ease, color 0.15s ease',
                bgcolor: {
                  xs: 'rgba(27, 23, 20, 0.68)',
                  sm: 'transparent',
                },
                color: {
                  xs: 'common.white',
                  sm: 'text.disabled',
                },
                '&:hover': {
                  bgcolor: (t: Theme) => alpha(t.palette.error.main, 0.12),
                  color: 'error.main',
                },
              }}
            >
              <X size={14} />
            </IconButton>
          )}
        </Box>

        {/* Inter-stop transit connector sitting cleanly between cards */}
        {travelToNext ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              py: 1,
              pl: 0.5,
              ...textScale.meta,
              fontWeight: 600,
              fontVariantNumeric: 'tabular-nums',
              color: (t: Theme) => t.palette.route.main,
            }}
          >
            <Box
              component="span"
              sx={(t: Theme) => ({
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.625,
                px: 1.25,
                py: 0.375,
                borderRadius: 999,
                bgcolor: alpha(t.palette.route.main, t.palette.mode === 'dark' ? 0.14 : 0.08),
                color: t.palette.route.main,
              })}
            >
              <Footprints size={12} aria-hidden />
              {travelToNext}
            </Box>
          </Box>
        ) : hasNext ? (
          <Box sx={{ height: 12 }} />
        ) : null}
      </Box>
    </Box>
  );

  if (readOnly) {
    return renderCard();
  }

  return (
    <Draggable draggableId={activity.id} index={index}>
      {(provided, snapshot) => renderCard(provided, snapshot.isDragging)}
    </Draggable>
  );
}

/** "street_food" / "hiking" → "Street food" / "Hiking". */
function humanizeCategory(raw: string): string {
  const text = raw.replace(/[_-]+/g, ' ').trim();
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}
