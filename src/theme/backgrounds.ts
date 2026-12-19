const heroSurfaceBackgroundCss = `
    radial-gradient(62% 58% at 12% 8%, rgba(var(--tg-palette-primary-mainChannel) / 0.10) 0%, transparent 62%),
    radial-gradient(50% 52% at 88% 12%, rgba(var(--tg-palette-secondary-mainChannel) / 0.07) 0%, transparent 58%),
    linear-gradient(180deg, rgba(var(--tg-palette-background-paperChannel) / 0.65) 0%, var(--tg-palette-background-default) 55%, var(--tg-palette-background-default) 100%)
  `;

export const heroSurfaceBackground = heroSurfaceBackgroundCss;

export const surfaceBackgroundSx = {
  backgroundColor: 'var(--tg-palette-background-default)',
  backgroundImage: heroSurfaceBackgroundCss,
  backgroundRepeat: 'no-repeat',
  backgroundSize: 'cover',
  backgroundPosition: 'center',
} as const;
