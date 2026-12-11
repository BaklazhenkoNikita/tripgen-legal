import { alpha, type SxProps, type Theme } from '@mui/material/styles';
import { minTap, radii, textScale } from '@/theme/standards';
import { tgShadow } from '@/theme/shadows';

/** One sx entry — a style object or theme callback (what sx arrays take). */
export type SxStyle = Exclude<SxProps<Theme>, ReadonlyArray<unknown>>;

/** Terracotta for text on a terracotta tint. Light mode uses primary.dark:
 *  primary.main on its own tint is under 4.5:1. */
export function primaryText(t: Theme): string {
  return t.palette.mode === 'dark' ? t.palette.primary.main : t.palette.primary.dark;
}

/** Paper for the nav's dropdown menus (Guides, trip switcher). */
export const dropdownPaperSx: SxStyle = (t: Theme) => ({
  mt: 1,
  p: 0.5,
  borderRadius: radii.card,
  border: `1px solid ${t.palette.divider}`,
  boxShadow: tgShadow(t, 'dropdown'),
});

/** Row inside a nav dropdown. */
export const dropdownItemSx: SxStyle = { borderRadius: 1, gap: 2, py: 1, px: 1 };

/** "Ask Periplo" — the AI concierge, styled as a tonal chat button (not a
 *  list row) on both desktop and the mobile menu, so it never reads as the
 *  selected section. Active (on /chat) = deeper tint + firmer ring. */
export function askButtonSx(active: boolean): SxStyle {
  return (t: Theme) => {
    const primary = t.palette.primary.main;
    return {
      ...textScale.nav,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 1,
      minHeight: minTap,
      px: 2,
      borderRadius: radii.pill,
      fontWeight: 600,
      whiteSpace: 'nowrap',
      textDecoration: 'none',
      color: primaryText(t),
      bgcolor: alpha(primary, active ? 0.18 : 0.1),
      boxShadow: `inset 0 0 0 1px ${alpha(primary, active ? 0.5 : 0.24)}`,
      transition: 'background-color 0.15s, box-shadow 0.15s',
      '&:hover': {
        bgcolor: alpha(primary, active ? 0.18 : 0.15),
        boxShadow: `inset 0 0 0 1px ${alpha(primary, 0.5)}`,
      },
    };
  };
}

/** Mobile menu row metrics, shared so nested rows can line up with them. */
export const MOBILE_ROW_PX = 8;
export const MOBILE_ROW_ICON = 20;
export const MOBILE_ROW_GAP = 16;

/** Full-width row in the mobile menu (links and the Guides toggle). */
export function mobileRowSx(active: boolean): SxStyle {
  return (t: Theme) => ({
    ...textScale.nav,
    display: 'flex',
    alignItems: 'center',
    gap: `${MOBILE_ROW_GAP}px`,
    width: '100%',
    minHeight: minTap,
    px: `${MOBILE_ROW_PX}px`,
    py: 0.5,
    borderRadius: 1,
    border: 0,
    fontFamily: 'inherit',
    textAlign: 'left',
    textDecoration: 'none',
    cursor: 'pointer',
    ...(active
      ? {
          fontWeight: 600,
          color: primaryText(t),
          bgcolor: alpha(t.palette.primary.main, 0.16),
        }
      : {
          color: 'text.secondary',
          bgcolor: 'transparent',
          '&:hover': { bgcolor: 'action.hover', color: 'text.primary' },
        }),
  });
}
