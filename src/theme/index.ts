'use client';

import { alpha, extendTheme } from '@mui/material/styles';
import { fontBody, textScale } from './standards';
import { tgShadow } from './shadows';
import {
  CATEGORY_COLORS,
  CATEGORY_COLORS_DARK,
} from '@/lib/map/categoryColors';
import { ROUTE_COLORS, ROUTE_COLORS_DARK } from '@/lib/map/routeColors';

// Light palette — Option A: Warm Linen & Clay.
// Replaces cold neutral greys (#F7F7F7 / #E0E0E0) and legacy teal (#00A699)
// with warm travertine/alabaster surfaces, espresso ink, WCAG-AA terracotta,
// and Mediterranean pine secondary so Light Mode shares Dark Mode's warmth.
const lightPrimary = '#B8502C';
const lightPrimaryDark = '#923D1F';
const lightPrimaryLight = '#D67653';
const lightSecondary = '#2B5E52';
const lightSecondaryDark = '#1F473E';
const lightSecondaryLight = '#478274';
const lightInk = '#1B1714';
const lightMuted = '#665D55';
const lightTertiary = '#544C45';
const lightSurface = '#FFFFFF';
const lightBackground = '#FAF7F2';
const lightElevated = '#F2ECE3';
const lightDivider = 'rgba(27, 23, 20, 0.10)';
const lightHighlight = '#C9821E';

// Light semantic colors — balanced for warm alabaster/white surfaces.
const lightSuccess = '#1F7A4D';
const lightSuccessDark = '#165E3B';
const lightSuccessLight = '#4AA878';
const lightWarning = '#C9821E';
const lightWarningDark = '#9A5F0F';
const lightWarningLight = '#E9B15E';
const lightError = '#C5362C';
const lightErrorDark = '#9C271F';
const lightErrorLight = '#E46A61';

// Dark palette — Deep Espresso & Sunlit Clay, harmonized with mobile.
const darkPrimary = '#DC7850';
const darkPrimaryDark = '#B8502C';
const darkPrimaryLight = '#EAA080';
const darkSecondary = '#5AA897';
const darkSecondaryDark = '#2B5E52';
const darkSecondaryLight = '#80C5B6';
const darkText = '#F2E8DE';
const darkMuted = '#A89C90';
const darkTertiary = '#C7BBB0';
const darkBackground = '#12100E';
const darkSurface = '#1C1916';
const darkElevated = '#26221E';
const darkDivider = 'rgba(242, 232, 222, 0.11)';
const darkHighlight = '#E8A849';

// Dark semantic colors — brightened for legibility on dark espresso surfaces.
const darkSuccess = '#55C28B';
const darkSuccessDark = '#2A8F5E';
const darkSuccessLight = '#8EE0B6';
const darkWarning = '#E8A849';
const darkWarningDark = '#C9821E';
const darkWarningLight = '#F5C97E';
const darkError = '#EF6B6B';
const darkErrorDark = '#C5362C';
const darkErrorLight = '#FCA5A5';

export const theme = extendTheme({
  cssVarPrefix: 'tg',
  colorSchemeSelector: 'data-tg-color-scheme',
  colorSchemes: {
    light: {
      palette: {
        mode: 'light',
        primary: {
          main: lightPrimary,
          light: lightPrimaryLight,
          dark: lightPrimaryDark,
          contrastText: lightSurface,
        },
        secondary: {
          main: lightSecondary,
          light: lightSecondaryLight,
          dark: lightSecondaryDark,
          contrastText: lightSurface,
        },
        success: {
          main: lightSuccess,
          light: lightSuccessLight,
          dark: lightSuccessDark,
          contrastText: lightSurface,
        },
        warning: {
          main: lightWarning,
          light: lightWarningLight,
          dark: lightWarningDark,
          contrastText: lightSurface,
        },
        error: {
          main: lightError,
          light: lightErrorLight,
          dark: lightErrorDark,
          contrastText: lightSurface,
        },
        info: {
          main: lightHighlight,
          contrastText: lightSurface,
        },
        background: {
          default: lightBackground,
          paper: lightSurface,
          elevated: lightElevated,
        },
        text: {
          primary: lightInk,
          secondary: lightMuted,
          tertiary: lightTertiary,
          disabled: alpha(lightInk, 0.42),
        },
        divider: lightDivider,
        action: {
          hover: alpha(lightInk, 0.05),
          selected: alpha(lightPrimary, 0.12),
          focus: alpha(lightPrimary, 0.2),
          active: lightPrimaryDark,
        },
        category: {
          exploration: CATEGORY_COLORS.exploration,
          activity: CATEGORY_COLORS.activity,
          live_event: CATEGORY_COLORS.live_event,
          restaurant: CATEGORY_COLORS.restaurant,
          viator: CATEGORY_COLORS.viator,
        },
        route: {
          main: ROUTE_COLORS.main,
          muted: ROUTE_COLORS.muted,
        },
      },
    },
    dark: {
      palette: {
        mode: 'dark',
        primary: {
          main: darkPrimary,
          light: darkPrimaryLight,
          dark: darkPrimaryDark,
          contrastText: lightSurface,
        },
        secondary: {
          main: darkSecondary,
          light: darkSecondaryLight,
          dark: darkSecondaryDark,
          contrastText: darkBackground,
        },
        success: {
          main: darkSuccess,
          light: darkSuccessLight,
          dark: darkSuccessDark,
          contrastText: darkBackground,
        },
        warning: {
          main: darkWarning,
          light: darkWarningLight,
          dark: darkWarningDark,
          contrastText: darkBackground,
        },
        error: {
          main: darkError,
          light: darkErrorLight,
          dark: darkErrorDark,
          contrastText: lightSurface,
        },
        info: {
          main: darkHighlight,
          contrastText: darkBackground,
        },
        background: {
          default: darkBackground,
          paper: darkSurface,
          elevated: darkElevated,
        },
        text: {
          primary: darkText,
          secondary: darkMuted,
          tertiary: darkTertiary,
          disabled: alpha(darkText, 0.42),
        },
        divider: darkDivider,
        action: {
          hover: alpha(darkText, 0.06),
          selected: alpha(darkPrimary, 0.18),
          focus: alpha(darkPrimary, 0.24),
          active: darkPrimaryLight,
        },
        category: {
          exploration: CATEGORY_COLORS_DARK.exploration,
          activity: CATEGORY_COLORS_DARK.activity,
          live_event: CATEGORY_COLORS_DARK.live_event,
          restaurant: CATEGORY_COLORS_DARK.restaurant,
          viator: CATEGORY_COLORS_DARK.viator,
        },
        route: {
          main: ROUTE_COLORS_DARK.main,
          muted: ROUTE_COLORS_DARK.muted,
        },
      },
    },
  },
  typography: {
    fontFamily: fontBody,
    h1: { ...textScale.hero },
    h2: { ...textScale.headline },
    h3: {
      ...textScale.headline,
      fontSize: 'clamp(1.4rem, 1.9vw, 1.85rem)',
      lineHeight: 1.22,
    },
    h4: {
      fontWeight: 600,
      fontSize: 'clamp(1.1rem, 1.4vw, 1.3rem)',
      lineHeight: 1.3,
      letterSpacing: '-0.01em',
    },
    h5: { ...textScale.body, fontWeight: 600 },
    h6: textScale.body,
    subtitle1: textScale.body,
    subtitle2: { ...textScale.support, fontWeight: 500 },
    body1: textScale.body,
    body2: textScale.support,
    button: {
      ...textScale.body,
      fontWeight: 600,
      textTransform: 'none',
      letterSpacing: '0.01em',
    },
    caption: textScale.support,
    overline: {
      ...textScale.support,
      fontWeight: 600,
      letterSpacing: '0.2em',
      textTransform: 'uppercase',
    },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCssBaseline: {
      // MuiCssBaseline.styleOverrides receives the theme directly, unlike
      // component-level overrides which receive `{ theme, ownerState }`.
      styleOverrides: (t) => ({
        body: {
          backgroundColor: 'var(--tg-palette-background-default)',
          color: 'var(--tg-palette-text-primary)',
        },
        '*::selection': {
          backgroundColor: 'var(--tg-palette-primary-main)',
          color: 'var(--tg-palette-primary-contrastText)',
        },
        // Emit shadow tokens as CSS vars so:
        // - non-React surfaces (Leaflet div-icons, popups, transit labels in
        //   globals.css) auto-switch with the color scheme without per-mode rules
        // - server components can reference shadows as plain strings
        //   (`var(--tg-shadow-card)`) instead of sx callbacks, which can't be
        //   serialised across the RSC boundary
        ':root': {
          '--tg-shadow-card': tgShadow(t, 'card'),
          '--tg-shadow-card-hover': tgShadow(t, 'cardHover'),
          '--tg-shadow-app-bar': tgShadow(t, 'appBar'),
          '--tg-shadow-dropdown': tgShadow(t, 'dropdown'),
          '--tg-shadow-sheet': tgShadow(t, 'sheet'),
          '--tg-shadow-toast': tgShadow(t, 'toast'),
          '--tg-shadow-tooltip': tgShadow(t, 'tooltip'),
          '--tg-shadow-primary-button': tgShadow(t, 'primaryButton'),
          '--tg-shadow-primary-button-hover': tgShadow(t, 'primaryButtonHover'),
          '--tg-shadow-map-overlay': tgShadow(t, 'mapOverlay'),
          '--tg-shadow-map-overlay-small': tgShadow(t, 'mapOverlaySmall'),
          '--tg-shadow-popup': tgShadow(t, 'popup'),
          '--tg-shadow-cluster': tgShadow(t, 'cluster'),
          '--tg-shadow-transit-label': tgShadow(t, 'transitLabel'),
          '--tg-shadow-marker-label': tgShadow(t, 'markerLabel'),
          // Category pin colors — exposed for divIcon HTML and SVG strokes
          // that don't inherit MUI's CSS vars by default.
          '--tg-cat-exploration': t.palette.category.exploration,
          '--tg-cat-activity': t.palette.category.activity,
          '--tg-cat-live-event': t.palette.category.live_event,
          '--tg-cat-restaurant': t.palette.category.restaurant,
          '--tg-cat-viator': t.palette.category.viator,
          // Route/transit blue — for map polylines, transit labels and
          // travel-time chips rendered outside the React tree.
          '--tg-route-main': t.palette.route.main,
          '--tg-route-muted': t.palette.route.muted,
        },
      }),
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingInline: '1.5rem',
          paddingBlock: '0.65rem',
          fontWeight: 600,
        },
        containedPrimary: ({ theme: t }) => ({
          boxShadow: tgShadow(t, 'primaryButton'),
          '&:hover': {
            backgroundColor: t.palette.primary.dark,
            boxShadow: tgShadow(t, 'primaryButtonHover'),
          },
        }),
        outlinedPrimary: ({ theme: t }) => ({
          borderColor: alpha(t.palette.primary.main, 0.32),
          color: t.palette.primary.main,
          '&:hover': {
            borderColor: t.palette.primary.main,
            backgroundColor: alpha(t.palette.primary.main, 0.08),
          },
        }),
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundImage: 'none',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderRadius: 8,
          boxShadow: tgShadow(t, 'cardHover'),
        }),
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderRadius: 12,
          backgroundColor: t.palette.background.paper,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: t.palette.divider,
            transition: 'border-color 150ms ease',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: alpha(t.palette.text.primary, 0.28),
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: t.palette.primary.main,
            borderWidth: 1.5,
          },
        }),
      },
    },
    MuiAppBar: {
      defaultProps: { color: 'default' },
      styleOverrides: {
        // Crisp warm translucent glass with hairline border (no muddy 32px drop fog).
        root: ({ theme: t }) => ({
          backgroundColor: alpha(
            t.palette.background.default,
            t.palette.mode === 'dark' ? 0.82 : 0.88,
          ),
          color: t.palette.text.primary,
          boxShadow: tgShadow(t, 'appBar'),
          backdropFilter: 'blur(18px) saturate(140%)',
        }),
        colorPrimary: ({ theme: t }) => ({
          backgroundColor: alpha(
            t.palette.background.default,
            t.palette.mode === 'dark' ? 0.82 : 0.88,
          ),
          color: t.palette.text.primary,
        }),
        colorDefault: ({ theme: t }) => ({
          backgroundColor: alpha(
            t.palette.background.default,
            t.palette.mode === 'dark' ? 0.82 : 0.88,
          ),
          color: t.palette.text.primary,
        }),
        colorTransparent: {
          backgroundColor: 'transparent',
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderColor: t.palette.divider,
        }),
      },
    },
    MuiChip: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          fontWeight: 500,
          color: t.palette.text.primary,
          backgroundColor: alpha(
            t.palette.background.paper,
            t.palette.mode === 'dark' ? 0.85 : 0.9,
          ),
          borderRadius: 999,
        }),
      },
    },
    MuiTooltip: {
      defaultProps: { arrow: true },
    },
  },
});

// ---------------------------------------------------------------------------
// Module augmentation — exposes our custom `category` palette group to MUI's
// type system so `theme.palette.category.restaurant` is type-checked in sx
// callbacks and string-sx (e.g. `bgcolor: 'category.food.main'` is NOT valid;
// these are flat hex strings, not PaletteColor objects).
// ---------------------------------------------------------------------------
declare module '@mui/material/styles' {
  interface CategoryPalette {
    exploration: string;
    activity: string;
    live_event: string;
    restaurant: string;
    viator: string;
  }
  // Transit blue for routes / travel-time / directions. A flat {main, muted}
  // group (not a full PaletteColor) — reach via `theme.palette.route.main`.
  interface RoutePalette {
    main: string;
    muted: string;
  }
  interface Palette {
    category: CategoryPalette;
    route: RoutePalette;
  }
  interface PaletteOptions {
    category?: CategoryPalette;
    route?: RoutePalette;
  }
  // Custom slots beyond MUI's defaults — `text.tertiary` for card meta and
  // `background.elevated` for the third surface tier (modals, expanded
  // sections, nested cards on top of paper).
  interface TypeText {
    tertiary: string;
  }
  interface TypeBackground {
    elevated: string;
  }
}
