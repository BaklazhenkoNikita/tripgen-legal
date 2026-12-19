import type { SxProps, Theme } from '@mui/material/styles';

export const fontBody =
  'var(--font-body), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export const fontDisplay =
  'var(--font-display), Georgia, "Times New Roman", serif';

export const appleFontStack =
  "'SF Pro Display', 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif";

export const textScale = {
  hero: {
    fontFamily: fontDisplay,
    fontWeight: 500,
    fontSize: 'clamp(2.85rem, 4.4vw, 4.25rem)',
    lineHeight: 1.05,
    letterSpacing: '-0.028em',
  },
  headline: {
    fontFamily: fontDisplay,
    fontWeight: 500,
    fontSize: 'clamp(1.95rem, 2.7vw, 2.6rem)',
    lineHeight: 1.14,
    letterSpacing: '-0.022em',
  },
  body: {
    fontWeight: 400,
    fontSize: 'clamp(0.98rem, 0.45vw + 0.85rem, 1.08rem)',
    lineHeight: 1.62,
    letterSpacing: '0em',
  },
  support: {
    fontWeight: 400,
    fontSize: 'clamp(0.875rem, 0.35vw + 0.72rem, 0.95rem)',
    lineHeight: 1.52,
    letterSpacing: '0.005em',
  },
  // Small UI steps — tokens for the sizes components were hand-setting as
  // raw numbers (18/14/12px). Use these instead of numeric fontSize in sx.
  title: {
    fontWeight: 600,
    fontSize: '1.125rem',
    lineHeight: 1.35,
    letterSpacing: '-0.005em',
  },
  label: {
    fontWeight: 600,
    fontSize: '0.875rem',
    lineHeight: 1.4,
    letterSpacing: '0em',
  },
  /** Primary navigation items — desktop nav track, mobile menu rows (15px). */
  nav: {
    fontWeight: 500,
    fontSize: '0.9375rem',
    lineHeight: 1.2,
    letterSpacing: '0em',
  },
  meta: {
    fontWeight: 500,
    fontSize: '0.75rem',
    lineHeight: 1.4,
    letterSpacing: '0.01em',
  },
} as const;

/**
 * Corner radii (in theme spacing units) for hand-built Box cards, which
 * bypass the global MuiCard override. Use these instead of ad-hoc values.
 */
export const radii = {
  /** Standard card / list tile (16px). */
  card: 2,
  /** Prominent surface: day plan cards, sheets (24px). */
  cardLarge: 3,
  /** Pills, chips, fully rounded buttons. */
  pill: 999,
} as const;

/** Text shadow for light text rendered over photos. */
export const photoTextShadow = '0 1px 2px rgba(0,0,0,0.45)';

/**
 * Minimum interactive target size (px). WCAG 2.5.5 / Apple HIG guidance is
 * 44×44. Any tappable control on a touch surface (icon buttons, chips, dock
 * items, small `Button` sizes) should meet this — use `minHeight`/`minWidth`
 * of `minTap`, padding the visual hit-area even when the glyph is smaller.
 */
export const minTap = 44;

/** Height of the sticky top AppBar (Navigation.tsx Toolbar). Sticky page
 * chrome (trip tab row, map panel) offsets from this. */
export const NAV_HEIGHT = 64;

/**
 * Button hierarchy — one primary action per surface.
 * - `primary`   filled terracotta. Exactly ONE per screen/section (the main CTA).
 * - `secondary` filled-neutral / teal. Supporting actions.
 * - `outline`   bordered. Lower-emphasis alternatives sitting next to a primary.
 * - `ghost`     text-only. Tertiary / dismissive actions (Cancel, Back).
 * - `destructive` reserved for irreversible actions; never the default.
 * Do not place two `primary` buttons in the same visual group — demote the
 * lesser one to `secondary`/`outline`.
 */
export const buttonHierarchy = [
  'primary',
  'secondary',
  'outline',
  'ghost',
  'destructive',
] as const;

export const sectionPadding = {
  px: { xs: 2, sm: 3, md: 5 },
  py: { xs: 5, sm: 7, md: 9 },
};

export const blockPadding = {
  px: { xs: 2.5, md: 4 },
  py: { xs: 3, md: 4 },
};

export const sectionContainerSx: SxProps<Theme> = {
  ...sectionPadding,
  width: '100%',
  mx: 'auto',
  maxWidth: 'min(1400px, 100%)',
};

export const sectionStackGap = { xs: 4, md: 5 };
