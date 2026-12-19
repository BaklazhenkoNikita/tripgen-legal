'use client';

import Image, { type ImageProps } from 'next/image';
import { Image as ImageIcon, type LucideIcon } from 'lucide-react';
import Box from '@mui/material/Box';
import { isPreOptimizedImage } from '@/lib/imageSource';
import { markImageBroken, useOrderedImages } from '@/lib/brokenImages';

type Aspect = '16/9' | '16/10' | '4/3' | '3/2' | '1/1' | '5/4' | '21/9';

export interface PhotoProps extends Omit<ImageProps, 'src' | 'alt' | 'width' | 'height' | 'fill'> {
  /** One URL, or a place's photo list: if a photo fails to load the next one
   *  is shown, and the placeholder only appears once every photo has failed. */
  src: string | readonly string[] | null | undefined;
  alt: string;
  aspect?: Aspect;
  rounded?: 'none' | 'sm' | 'md' | 'lg';
  /** Apply a soft bottom gradient over the image (good when overlaying text). */
  gradient?: boolean;
  /** Gradient intensity. 'strong' is a taller, darker scrim for white text sat
   *  directly on the image (e.g. map cards); default 'soft'. */
  gradientStrength?: 'soft' | 'strong';
  className?: string;
  /** Hover-zoom (used inside cards). */
  zoomOnHover?: boolean;
  /** Sizing hint for next/image (defaults are reasonable for cards). */
  sizes?: string;
  /** Icon on the no-photo placeholder (e.g. the item's category icon). */
  fallbackIcon?: LucideIcon;
}

const radiusMap = { none: 0, sm: 1, md: 1.5, lg: 2 } as const;

export function Photo({
  src,
  alt,
  aspect = '3/2',
  rounded = 'none',
  gradient,
  gradientStrength = 'soft',
  className,
  zoomOnHover,
  sizes = '(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw',
  priority,
  onError,
  fallbackIcon: FallbackIcon = ImageIcon,
  ...rest
}: PhotoProps) {
  const { current } = useOrderedImages(typeof src === 'string' || src == null ? [src] : src);
  const radius = radiusMap[rounded];

  return (
    <Box
      className={className}
      sx={(t) => ({
        position: 'relative',
        width: '100%',
        overflow: 'hidden',
        // Warm deep stone when overlaid with text so loading states never drop
        // white copy onto pale grey.
        bgcolor: gradient
          ? t.palette.mode === 'dark'
            ? '#241F1C'
            : '#3D3631'
          : 'background.elevated',
        borderRadius: radius,
        aspectRatio: aspect,
        '&:hover img.zoomable': zoomOnHover
          ? { transform: 'scale(1.04)' }
          : undefined,
      })}
    >
      {current ? (
        <Image
          key={current}
          src={current}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          unoptimized={isPreOptimizedImage(current)}
          onError={(e) => {
            markImageBroken(current);
            onError?.(e);
          }}
          className={zoomOnHover ? 'zoomable' : undefined}
          style={{
            objectFit: 'cover',
            transition: zoomOnHover ? 'transform 0.5s ease' : undefined,
          }}
          {...rest}
        />
      ) : (
        <Box
          aria-hidden
          sx={(t) => ({
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            // Deep warm neutral, not brand terracotta: reads as "no photo"
            // rather than an error, and keeps white overlay text legible.
            background: 'linear-gradient(135deg, #4A403A 0%, #6B5D54 100%)',
            ...t.applyStyles('dark', {
              background: 'linear-gradient(135deg, #2A2522 0%, #3A3330 100%)',
            }),
          })}
        >
          <Box sx={{ color: 'common.white', opacity: 0.5, display: 'inline-flex' }}>
            <FallbackIcon size={28} strokeWidth={1.5} aria-hidden />
          </Box>
        </Box>
      )}
      {gradient ? (
        <Box
          sx={(t) => {
            const strong = gradientStrength === 'strong';
            const dark = t.palette.mode === 'dark';
            const base = strong ? (dark ? 0.88 : 0.82) : dark ? 0.78 : 0.68;
            const mid = strong ? 0.42 : 0.26;
            return {
              pointerEvents: 'none',
              position: 'absolute',
              insetInline: 0,
              bottom: 0,
              height: strong ? '72%' : '62%',
              background: `linear-gradient(to top, rgba(18,15,12,${base}) 0%, rgba(18,15,12,${mid}) 48%, rgba(18,15,12,0) 100%)`,
            };
          }}
        />
      ) : null}
    </Box>
  );
}
