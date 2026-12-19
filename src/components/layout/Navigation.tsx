'use client';

import Link, { useLinkStatus } from 'next/link';
import { useOptimisticNav } from '@/hooks/useOptimisticNav';
import { ariaCurrentFor, matchesPath, sectionOf } from '@/lib/nav/paths';
import { SignedIn, SignedOut, UserButton, useClerk } from '@clerk/nextjs';
import { memo, useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  ChevronDown,
  CircleHelp,
  Compass,
  Landmark,
  Luggage,
  Menu as MenuIcon,
  Newspaper,
  Route,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import MuiMenu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { alpha, type Theme } from '@mui/material/styles';
import { CreditBadge } from '@/components/credits/CreditBadge';
import { ProBadge } from '@/components/credits/ProBadge';
import { ThemeToggle, ThemeTogglePopover } from '@/components/ui/ThemeToggle';
import { minTap, radii, textScale } from '@/theme/standards';
import { useSubscriptionOptional } from '@/contexts/SubscriptionContext';
import { useLastChatId } from '@/components/chat/lastChatStorage';
import { AskPeriploIcon } from '@/components/chat/AskPeriploIcon';
import { TripSwitcher } from './TripSwitcher';
import {
  MOBILE_ROW_ICON,
  MOBILE_ROW_PX,
  askButtonSx,
  dropdownItemSx,
  dropdownPaperSx,
  mobileRowSx,
  type SxStyle,
} from './navStyles';

/*
 * Desktop width tiers. The nav has to fit between the logo + trip switcher
 * and the widest right-hand cluster (free user: credits + Upgrade + avatar,
 * ~250px). Each tier was measured against that worst case with an active
 * trip:
 *   900  (md)  short labels ("Plan", "Trips", "Ask"), icon-only trip switcher
 *   1024       full section labels
 *   1200 (lg)  "Ask Periplo", named trip switcher (TripSwitcher caps it)
 *   1280       section icons
 *   1536 (xl)  roomier item padding, trip dates
 */
const FULL_LABELS_MIN_WIDTH = 1024;
const TRACK_ICONS_MIN_WIDTH = 1280;

// Track geometry: 36px items inside a padded track that is minTap (44px)
// tall; each item's hit area stretches to the full track height.
const TRACK_ITEM_HEIGHT = 36;
const TRACK_PAD = (minTap - TRACK_ITEM_HEIGHT) / 2;

// "Guides" groups the editorial / marketing surfaces. Renamed from the old
// "Discover" dropdown to resolve the naming collision with the /discover AI
// page (which now lives under "Ask Periplo").
const guidesLinks: readonly {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    href: '/community',
    label: 'City guides',
    description: 'Curated itineraries by city',
    icon: Landmark,
  },
  { href: '/blog', label: 'Blog', description: 'Travel guides & tips', icon: Newspaper },
  { href: '/faq', label: 'FAQ', description: 'How Periplo works', icon: CircleHelp },
];

type SectionKey = 'explore' | 'plan' | 'trips' | 'guides' | 'ask';

// Which URL prefixes each nav section owns. Exactly one section (or none)
// is active at a time — `sectionOf` picks it.
const SECTION_PREFIXES: Record<SectionKey, readonly string[]> = {
  // The URL stays /explore — the /explore/[slug] SEO pages and sitemap
  // depend on it.
  explore: ['/explore'],
  // "Plan a trip" owns /trip*; "My Trips" owns /history*.
  plan: ['/trip'],
  trips: ['/history'],
  guides: guidesLinks.map((l) => l.href),
  ask: ['/chat'],
};

const sectionLinks: readonly {
  key: SectionKey;
  href: string;
  label: string;
  /** Label below FULL_LABELS_MIN_WIDTH — matches the mobile dock. */
  shortLabel?: string;
  icon: LucideIcon;
}[] = [
  { key: 'explore', href: '/explore', label: 'Explore', icon: Compass },
  { key: 'plan', href: '/trip?new=1', label: 'Plan a trip', shortLabel: 'Plan', icon: Route },
  { key: 'trips', href: '/history', label: 'My Trips', shortLabel: 'Trips', icon: Luggage },
];

const MOBILE_MENU_ID = 'nav-mobile-menu';
const GUIDES_MENU_ID = 'nav-guides-menu';
const GUIDES_TRIGGER_ID = 'nav-guides-trigger';

type AriaCurrent = 'page' | 'true' | undefined;

export function Navigation() {
  const { openSignIn } = useClerk();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGuidesOpen, setMobileGuidesOpen] = useState(false);

  const isPro = useSubscriptionOptional()?.credits?.isPro ?? false;
  const lastChatId = useLastChatId();

  // "Ask Periplo" — the AI concierge. Deep-links to the last chat so the
  // button resumes the conversation rather than hopping through the /chat
  // redirector.
  const askHref = lastChatId ? `/chat/${lastChatId}` : '/chat';

  const allHrefs = useMemo(
    () => [...sectionLinks.map((l) => l.href), askHref, ...guidesLinks.map((l) => l.href)],
    [askHref],
  );
  const { pathname, activePath, setPendingHref } = useOptimisticNav(allHrefs);
  const onChat = matchesPath(pathname, '/chat');

  const activeSection = sectionOf(activePath, SECTION_PREFIXES);
  const activeGuideHref =
    guidesLinks.find((l) => matchesPath(activePath, l.href))?.href ?? null;
  const currentOf = (key: SectionKey, href: string): AriaCurrent =>
    ariaCurrentFor(activePath, href, activeSection === key);
  const guideCurrent = (href: string): AriaCurrent =>
    ariaCurrentFor(activePath, href, href === activeGuideHref);

  // Stable so the memoized mobile rows don't re-render on every nav render.
  const navigateMobile = useCallback(
    (href: string) => {
      setPendingHref(href);
      setMobileOpen(false);
      setMobileGuidesOpen(false);
    },
    [setPendingHref],
  );

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        zIndex: (t) => t.zIndex.appBar,
        borderBottom: (t) => `1px solid ${t.palette.divider}`,
      }}
    >
      <Toolbar
        sx={{
          width: '100%',
          height: 64,
          minHeight: 64,
          // minmax(0, 1fr) prevents side clusters from pushing the center nav
          // off-screen at intermediate tablet/laptop widths (900–1180px).
          display: 'grid',
          gridTemplateColumns: { xs: '1fr auto', md: 'minmax(0, 1fr) auto minmax(0, 1fr)' },
          alignItems: 'center',
          columnGap: { xs: 1.5, md: 2 },
          px: { xs: 2, sm: 3 },
        }}
      >
        <Box
          sx={{
            justifySelf: 'start',
            display: 'flex',
            alignItems: 'center',
            gap: { md: 1.25, lg: 2 },
            minWidth: 0,
            maxWidth: '100%',
          }}
        >
          <Box
            component={Link}
            href="/"
            aria-label="Periplo home"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              flexShrink: 0,
              fontWeight: 700,
              fontSize: '1.175rem',
              letterSpacing: '-0.025em',
              color: 'text.primary',
              textDecoration: 'none',
            }}
          >
            <Box
              component="img"
              src="/apple-touch-icon.png"
              alt=""
              aria-hidden
              sx={{
                width: 28,
                height: 28,
                borderRadius: 1.25,
                display: 'block',
              }}
            />
            <span>Periplo</span>
          </Box>
          {/* Active-trip context switcher — keeps the product anchored to one
              trip and makes the AI contextual. Renders nothing when idle. */}
          <Box sx={{ display: { xs: 'none', lg: 'block' }, minWidth: 0, overflow: 'hidden' }}>
            <TripSwitcher placement="toolbar" onNavigate={setPendingHref} />
          </Box>
        </Box>

        {/* Desktop nav: a segmented track for the browse/plan sections, with
            the AI concierge set apart as its own chat button. */}
        <Box
          component="nav"
          aria-label="Primary"
          sx={{
            display: { xs: 'none', md: 'flex' },
            alignItems: 'center',
            gap: { md: 1, lg: 2 },
          }}
        >
          <Box sx={trackSx}>
            {sectionLinks.map((link) => (
              <NavLink
                key={link.key}
                href={link.href}
                icon={link.icon}
                label={link.label}
                shortLabel={link.shortLabel}
                current={currentOf(link.key, link.href)}
                onNavigate={setPendingHref}
              />
            ))}
            <GuidesDropdown
              active={activeSection === 'guides'}
              activeHref={activeGuideHref}
              activePath={activePath}
              onNavigate={setPendingHref}
            />
          </Box>
          <AskPeriploLink
            href={askHref}
            current={currentOf('ask', askHref)}
            layout="toolbar"
            onNavigate={setPendingHref}
          />
        </Box>

        {/* Right cluster. nowrap: the `1fr` column sizes from min-content,
            so a wrappable label ("Sign In") would fold before the nav moves. */}
        <Box
          sx={{
            justifySelf: 'end',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            whiteSpace: 'nowrap',
          }}
        >
          <SignedIn>
            <CreditBadge />
          </SignedIn>

          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <ThemeTogglePopover />
          </Box>

          <SignedOut>
            <Button
              variant="contained"
              size="small"
              onClick={() => openSignIn()}
              sx={(t) => ({
                px: 2.25,
                py: 0.75,
                fontSize: '0.875rem',
                fontWeight: 600,
                boxShadow: 'none',
                ...(t.palette.mode === 'dark'
                  ? {
                      bgcolor: 'rgba(242, 232, 222, 0.10)',
                      color: 'text.primary',
                      border: `1px solid ${t.palette.divider}`,
                      '&:hover': {
                        bgcolor: 'rgba(242, 232, 222, 0.16)',
                        boxShadow: 'none',
                      },
                    }
                  : {
                      bgcolor: 'text.primary',
                      color: 'background.paper',
                      '&:hover': {
                        bgcolor: alpha(t.palette.text.primary, 0.86),
                        boxShadow: 'none',
                      },
                    }),
              })}
            >
              Sign In
            </Button>
          </SignedOut>
          <SignedIn>
            {!isPro ? (
              <Button
                component={Link}
                href="/pricing"
                variant="contained"
                color="primary"
                size="small"
                startIcon={<Sparkles size={14} />}
                sx={{ display: { xs: 'none', md: 'inline-flex' }, fontWeight: 600 }}
              >
                Upgrade
              </Button>
            ) : (
              <Box
                component={Link}
                href="/profile"
                aria-label="You're on Pro — manage subscription"
                sx={{
                  display: { xs: 'none', md: 'inline-flex' },
                  textDecoration: 'none',
                  transition: 'transform 150ms',
                  '&:hover': { transform: 'translateY(-1px)' },
                }}
              >
                <ProBadge size="md" />
              </Box>
            )}
            {!onChat ? (
              <UserButton afterSignOutUrl="/">
                <UserButton.MenuItems>
                  {!isPro ? (
                    <UserButton.Link
                      label="Upgrade"
                      labelIcon={<Sparkles size={14} />}
                      href="/pricing"
                    />
                  ) : (
                    <UserButton.Link
                      label="Manage subscription"
                      labelIcon={<Sparkles size={14} />}
                      href="/profile"
                    />
                  )}
                </UserButton.MenuItems>
              </UserButton>
            ) : null}
          </SignedIn>

          <IconButton
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls={mobileOpen ? MOBILE_MENU_ID : undefined}
            onClick={() => setMobileOpen((v) => !v)}
            sx={{
              display: { xs: 'inline-flex', md: 'none' },
              width: minTap,
              height: minTap,
              color: 'text.primary',
            }}
          >
            {mobileOpen ? <X size={20} /> : <MenuIcon size={20} />}
          </IconButton>
        </Box>
      </Toolbar>

      {mobileOpen ? (
        <Box
          id={MOBILE_MENU_ID}
          component={motion.nav}
          // Not "Primary": signed-in phones also render the dock, which owns
          // that landmark name.
          aria-label="Menu"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          sx={{
            display: { xs: 'block', md: 'none' },
            borderTop: (t) => `1px solid ${t.palette.divider}`,
            bgcolor: 'background.paper',
            px: 2,
            pt: 1,
            pb: 2,
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <SignedIn>
              {!isPro ? (
                <Button
                  component={Link}
                  href="/pricing"
                  onClick={() => navigateMobile('/pricing')}
                  variant="contained"
                  color="primary"
                  startIcon={<Sparkles size={16} />}
                  sx={{ alignSelf: 'flex-start', minHeight: minTap, mb: 1, fontWeight: 600 }}
                >
                  Upgrade
                </Button>
              ) : (
                <Box
                  component={Link}
                  href="/profile"
                  onClick={() => navigateMobile('/profile')}
                  aria-label="You're on Pro — manage subscription"
                  sx={{
                    alignSelf: 'flex-start',
                    mb: 0.5,
                    textDecoration: 'none',
                  }}
                >
                  <ProBadge size="md" />
                </Box>
              )}
            </SignedIn>
            <Box sx={{ mb: 0.5 }}>
              <TripSwitcher placement="menu" onNavigate={navigateMobile} />
            </Box>
            {sectionLinks.map((link) => (
              <MobileLink
                key={link.key}
                href={link.href}
                icon={link.icon}
                current={currentOf(link.key, link.href)}
                onNavigate={navigateMobile}
              >
                {link.label}
              </MobileLink>
            ))}
            <Box
              component="button"
              type="button"
              onClick={() => setMobileGuidesOpen((v) => !v)}
              aria-expanded={mobileGuidesOpen}
              sx={mobileRowSx(activeSection === 'guides')}
            >
              <BookOpen size={MOBILE_ROW_ICON} aria-hidden style={{ flexShrink: 0 }} />
              Guides
              <ChevronDown
                size={16}
                aria-hidden
                style={{
                  marginLeft: 'auto',
                  transition: 'transform 0.2s',
                  transform: mobileGuidesOpen ? 'rotate(180deg)' : undefined,
                }}
              />
            </Box>
            {mobileGuidesOpen ? (
              <Box
                component={motion.div}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                sx={{
                  // The guide line sits under the centre of the parent icon.
                  ml: `${MOBILE_ROW_PX + MOBILE_ROW_ICON / 2}px`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.5,
                  borderLeft: (t) => `1px solid ${t.palette.divider}`,
                  pl: 1,
                }}
              >
                {guidesLinks.map((link) => (
                  <MobileLink
                    key={link.href}
                    href={link.href}
                    icon={link.icon}
                    description={link.description}
                    current={guideCurrent(link.href)}
                    onNavigate={navigateMobile}
                  >
                    {link.label}
                  </MobileLink>
                ))}
              </Box>
            ) : null}
            <Box sx={{ mt: 1 }}>
              <AskPeriploLink
                href={askHref}
                current={currentOf('ask', askHref)}
                layout="menu"
                onNavigate={navigateMobile}
              />
            </Box>
            <Box
              sx={{
                mt: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderTop: (t) => `1px solid ${t.palette.divider}`,
                pt: 2,
              }}
            >
              <Typography
                sx={{
                  ...textScale.meta,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'text.secondary',
                }}
              >
                Theme
              </Typography>
              <ThemeToggle />
            </Box>
          </Box>
        </Box>
      ) : null}
    </AppBar>
  );
}

/** Tiny spinner that appears alongside a Link's label while the click-driven
 *  navigation is in flight. Combined with App Router's `loading.tsx`
 *  boundaries, this is the user's confirmation that the click registered. */
function LinkPendingDot({ size = 12 }: { size?: number }) {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <Box
      component="span"
      aria-hidden
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
      }}
    >
      <CircularProgress size={size} thickness={5} sx={{ color: 'inherit' }} />
    </Box>
  );
}

/** Label that reserves its semibold width up front, so the active item
 *  switching 500 → 600 weight never nudges its neighbours sideways. */
function NavLabel({ text, bold, sx }: { text: string; bold: boolean; sx?: SxStyle }) {
  return (
    <Box
      component="span"
      data-text={text}
      sx={[
        {
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          fontWeight: bold ? 600 : 500,
          '&::after': {
            content: 'attr(data-text)',
            fontWeight: 600,
            height: 0,
            overflow: 'hidden',
            visibility: 'hidden',
            userSelect: 'none',
            pointerEvents: 'none',
          },
        },
        sx ?? false,
      ]}
    >
      {text}
    </Box>
  );
}

const showFromSx = (minWidth: number): SxStyle => (t: Theme) => ({
  display: 'none',
  [t.breakpoints.up(minWidth)]: { display: 'inline-flex' },
});
const hideFromSx = (minWidth: number): SxStyle => (t: Theme) => ({
  [t.breakpoints.up(minWidth)]: { display: 'none' },
});

const trackSx: SxStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 0.5,
};

/** Clean flat nav item — avoids "pills inside pills" clutter. Active item gets
 *  a soft terracotta-tinted pill surface; idle items stay calm text until hover. */
function trackItemSx(active: boolean, open = false): SxStyle {
  return (t: Theme) => {
    const dark = t.palette.mode === 'dark';
    const hoverBg = alpha(t.palette.text.primary, dark ? 0.07 : 0.05);
    const activeBg = alpha(t.palette.primary.main, dark ? 0.16 : 0.10);
    return {
      ...textScale.nav,
      position: 'relative',
      display: 'inline-flex',
      alignItems: 'center',
      gap: 0.875,
      height: TRACK_ITEM_HEIGHT,
      px: { md: 1.25, xl: 1.75 },
      borderRadius: radii.pill,
      border: 0,
      fontFamily: 'inherit',
      whiteSpace: 'nowrap',
      textDecoration: 'none',
      cursor: 'pointer',
      color: active
        ? dark
          ? t.palette.primary.light
          : t.palette.primary.dark
        : open
          ? 'text.primary'
          : 'text.secondary',
      bgcolor: active ? activeBg : open ? hoverBg : 'transparent',
      boxShadow: 'none',
      transition: 'color 0.15s, background-color 0.15s',
      '&::before': { content: '""', position: 'absolute', inset: `-${TRACK_PAD}px 0` },
      '& .nav-icon': {
        display: 'none',
        flexShrink: 0,
        [t.breakpoints.up(TRACK_ICONS_MIN_WIDTH)]: { display: 'block' },
      },
      ...(active ? {} : { '&:hover': { color: 'text.primary', bgcolor: hoverBg } }),
    };
  };
}

const NavLink = memo(function NavLink({
  href,
  label,
  shortLabel,
  icon: Icon,
  current,
  onNavigate,
}: {
  href: string;
  label: string;
  shortLabel?: string;
  icon: LucideIcon;
  current: AriaCurrent;
  onNavigate: (href: string) => void;
}) {
  const active = current !== undefined;
  return (
    <Box
      component={Link}
      href={href}
      prefetch
      onClick={() => onNavigate(href)}
      aria-current={current}
      sx={trackItemSx(active)}
    >
      <Icon size={16} aria-hidden className="nav-icon" />
      {shortLabel ? (
        <>
          <NavLabel text={label} bold={active} sx={showFromSx(FULL_LABELS_MIN_WIDTH)} />
          <NavLabel text={shortLabel} bold={active} sx={hideFromSx(FULL_LABELS_MIN_WIDTH)} />
        </>
      ) : (
        <NavLabel text={label} bold={active} />
      )}
      <LinkPendingDot />
    </Box>
  );
});

/** The AI concierge as a tonal chat button. `toolbar`: desktop, shortened
 *  to "Ask" below lg. `menu`: full-width in the mobile menu, aligned with
 *  the rows above it. */
const AskPeriploLink = memo(function AskPeriploLink({
  href,
  current,
  layout,
  onNavigate,
}: {
  href: string;
  current: AriaCurrent;
  layout: 'toolbar' | 'menu';
  onNavigate: (href: string) => void;
}) {
  const toolbar = layout === 'toolbar';
  return (
    <Box
      component={Link}
      href={href}
      prefetch
      onClick={() => onNavigate(href)}
      aria-label={toolbar ? 'Ask Periplo' : undefined}
      aria-current={current}
      sx={[
        askButtonSx(current !== undefined),
        !toolbar && {
          width: '100%',
          px: `${MOBILE_ROW_PX}px`,
          gap: 2,
          borderRadius: 1,
        },
      ]}
    >
      <AskPeriploIcon size={20} aria-hidden style={{ flexShrink: 0 }} />
      <span>
        Ask
        <Box
          component="span"
          sx={toolbar ? { display: { md: 'none', lg: 'inline' } } : undefined}
        >
          {' Periplo'}
        </Box>
      </span>
      <LinkPendingDot />
    </Box>
  );
});

const GuidesDropdown = memo(function GuidesDropdown({
  active,
  activeHref,
  activePath,
  onNavigate,
}: {
  active: boolean;
  /** The guide page currently open (or being navigated to), if any. */
  activeHref: string | null;
  activePath: string;
  onNavigate: (href: string) => void;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const open = Boolean(anchor);
  return (
    <>
      <Box
        component="button"
        type="button"
        id={GUIDES_TRIGGER_ID}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? GUIDES_MENU_ID : undefined}
        onClick={(e) => setAnchor(e.currentTarget as HTMLElement)}
        sx={trackItemSx(active, open)}
      >
        <BookOpen size={16} aria-hidden className="nav-icon" />
        <NavLabel text="Guides" bold={active} />
        <ChevronDown
          size={14}
          aria-hidden
          style={{
            flexShrink: 0,
            transition: 'transform 0.2s',
            transform: open ? 'rotate(180deg)' : undefined,
          }}
        />
      </Box>
      <MuiMenu
        id={GUIDES_MENU_ID}
        anchorEl={anchor}
        open={open}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{
          list: { 'aria-labelledby': GUIDES_TRIGGER_ID },
          paper: { sx: [dropdownPaperSx, { minWidth: 264 }] },
        }}
      >
        {guidesLinks.map(({ href, label, description, icon: Icon }) => {
          const isActive = href === activeHref;
          return (
            <MenuItem
              key={href}
              component={Link}
              href={href}
              prefetch
              selected={isActive}
              aria-current={ariaCurrentFor(activePath, href, isActive)}
              onClick={() => {
                onNavigate(href);
                setAnchor(null);
              }}
              sx={dropdownItemSx}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  flexShrink: 0,
                  borderRadius: 1,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'primary.main',
                  bgcolor: (t) => alpha(t.palette.primary.main, 0.1),
                }}
              >
                <Icon size={20} aria-hidden />
              </Box>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ ...textScale.label }}>{label}</Typography>
                <Typography
                  sx={{ ...textScale.meta, fontWeight: 400, color: 'text.secondary' }}
                >
                  {description}
                </Typography>
              </Box>
              <LinkPendingDot />
            </MenuItem>
          );
        })}
      </MuiMenu>
    </>
  );
});

const MobileLink = memo(function MobileLink({
  href,
  icon: Icon,
  current,
  description,
  onNavigate,
  children,
}: {
  href: string;
  icon: LucideIcon;
  current: AriaCurrent;
  /** Optional second line (used by the Guides sub-items). */
  description?: string;
  onNavigate: (href: string) => void;
  children: string;
}) {
  return (
    <Box
      component={Link}
      href={href}
      prefetch
      onClick={() => onNavigate(href)}
      aria-current={current}
      sx={mobileRowSx(current !== undefined)}
    >
      <Icon size={MOBILE_ROW_ICON} aria-hidden style={{ flexShrink: 0 }} />
      {description ? (
        <Box component="span" sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <span>{children}</span>
          <Box
            component="span"
            sx={{ ...textScale.meta, fontWeight: 400, color: 'text.secondary' }}
          >
            {description}
          </Box>
        </Box>
      ) : (
        children
      )}
      <LinkPendingDot />
    </Box>
  );
});
