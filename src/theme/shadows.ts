/* Theme-aware shadow tokens — Warm Linen & Clay (Option A).
 *
 * Light mode uses warm espresso-tinted shadows (rgba(27, 23, 20, *)) with
 * crisp hairline separation instead of heavy grey drop blurs. Dark mode uses
 * deeper ambient shadows plus a subtle warm-cream inset hairline so surfaces
 * never melt into the espresso floor.
 */

export type TgShadowKey =
  | 'card'
  | 'cardHover'
  | 'appBar'
  | 'dropdown'
  | 'sheet'
  | 'toast'
  | 'tooltip'
  | 'primaryButton'
  | 'primaryButtonHover'
  | 'mapOverlay'
  | 'mapOverlaySmall'
  | 'popup'
  | 'cluster'
  | 'transitLabel'
  | 'markerLabel'
  | 'segmentThumb';

const lightShadows: Record<TgShadowKey, string> = {
  card:               '0 1px 2px rgba(27, 23, 20, 0.04), 0 4px 12px rgba(27, 23, 20, 0.03)',
  cardHover:          '0 4px 10px rgba(27, 23, 20, 0.06), 0 12px 28px rgba(27, 23, 20, 0.08)',
  appBar:             '0 1px 2px rgba(27, 23, 20, 0.03)',
  dropdown:           '0 4px 12px rgba(27, 23, 20, 0.07), 0 16px 32px rgba(27, 23, 20, 0.09)',
  sheet:              '0 16px 40px rgba(27, 23, 20, 0.14), 0 2px 8px rgba(27, 23, 20, 0.06)',
  toast:              '0 8px 24px rgba(27, 23, 20, 0.10)',
  tooltip:            '0 2px 6px rgba(27, 23, 20, 0.18)',
  primaryButton:      '0 1px 3px rgba(184, 80, 44, 0.20), 0 4px 12px rgba(184, 80, 44, 0.14)',
  primaryButtonHover: '0 4px 12px rgba(146, 61, 31, 0.24), 0 8px 20px rgba(146, 61, 31, 0.16)',
  mapOverlay:         'inset 0 0 0 1px rgba(27, 23, 20, 0.07), 0 4px 12px rgba(27, 23, 20, 0.10)',
  mapOverlaySmall:    'inset 0 0 0 1px rgba(27, 23, 20, 0.07), 0 2px 6px rgba(27, 23, 20, 0.06)',
  popup:              '0 8px 24px rgba(27, 23, 20, 0.14)',
  cluster:            '0 0 0 1px rgba(27, 23, 20, 0.07), 0 4px 12px rgba(27, 23, 20, 0.12)',
  transitLabel:       '0 1px 2px rgba(27, 23, 20, 0.10)',
  markerLabel:        '0 1px 3px rgba(0, 0, 0, 0.45)',
  segmentThumb:       '0 0 0 1px rgba(27, 23, 20, 0.06), 0 1px 3px rgba(27, 23, 20, 0.08)',
};

const darkShadows: Record<TgShadowKey, string> = {
  card:               '0 0 0 1px rgba(242, 232, 222, 0.05), 0 2px 6px rgba(0, 0, 0, 0.42)',
  cardHover:          '0 0 0 1px rgba(242, 232, 222, 0.08), 0 10px 26px rgba(0, 0, 0, 0.52)',
  appBar:             'none',
  dropdown:           '0 0 0 1px rgba(242, 232, 222, 0.08), 0 12px 28px rgba(0, 0, 0, 0.6)',
  sheet:              '0 0 0 1px rgba(242, 232, 222, 0.08), 0 24px 48px rgba(0, 0, 0, 0.7)',
  toast:              '0 0 0 1px rgba(242, 232, 222, 0.08), 0 12px 28px rgba(0, 0, 0, 0.6)',
  tooltip:            '0 2px 6px rgba(0, 0, 0, 0.6)',
  primaryButton:      '0 2px 8px rgba(220, 120, 80, 0.24)',
  primaryButtonHover: '0 6px 16px rgba(220, 120, 80, 0.34)',
  mapOverlay:         'inset 0 0 0 1px rgba(242, 232, 222, 0.10), 0 4px 12px rgba(0, 0, 0, 0.5)',
  mapOverlaySmall:    'inset 0 0 0 1px rgba(242, 232, 222, 0.10), 0 2px 6px rgba(0, 0, 0, 0.5)',
  popup:              '0 8px 24px rgba(0, 0, 0, 0.6)',
  cluster:            '0 0 0 1px rgba(242, 232, 222, 0.06), 0 4px 12px rgba(0, 0, 0, 0.5)',
  transitLabel:       '0 1px 2px rgba(0, 0, 0, 0.5)',
  markerLabel:        '0 1px 3px rgba(0, 0, 0, 0.7)',
  segmentThumb:       '0 0 0 1px rgba(242, 232, 222, 0.08), 0 1px 3px rgba(0, 0, 0, 0.45)',
};

type ThemeWithMode = { palette: { mode?: 'light' | 'dark' } };

export function tgShadow(theme: ThemeWithMode, key: TgShadowKey): string {
  const mode = theme.palette.mode === 'dark' ? 'dark' : 'light';
  return (mode === 'dark' ? darkShadows : lightShadows)[key];
}
