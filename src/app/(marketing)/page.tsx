import type { Metadata } from 'next';
import Link from 'next/link';
import { Sparkles, Users, Search, ArrowRight } from 'lucide-react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { destinations } from '@/data/destinations';
import { blogPosts } from '@/data/blogPosts';
import { Photo } from '@/components/ui/Photo';
import { Badge } from '@/components/ui/Badge';
import { HorizontalScrollRow } from '@/components/ui/HorizontalScrollRow';
import { Hero } from '@/components/marketing/Hero';
import { Section } from '@/components/layout/Section';
import { textScale } from '@/theme/standards';
import { Eyebrow } from '@/components/layout/Eyebrow';

export const metadata: Metadata = {
  title: 'Periplo — AI Travel Planner',
  description:
    'Plan your perfect trip with AI. Get personalized day-by-day itineraries, activity recommendations, and real-time collaboration.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Periplo — AI Travel Planner',
    description:
      'Plan your perfect trip with AI. Get personalized day-by-day itineraries, activity recommendations, and real-time collaboration.',
    url: 'https://periploapp.com/',
    type: 'website',
    siteName: 'Periplo',
  },
};

const featuredDestinations = destinations.slice(0, 12);
const featuredPosts = blogPosts.slice(0, 3);

const highlights = [
  { metric: `${destinations.length}+`, label: 'Curated city guides' },
  { metric: '1–14 days', label: 'Paced day-by-day plans' },
  { metric: 'Live maps', label: 'Walk & transit estimates' },
  { metric: 'Web · iOS · MCP', label: 'Synced everywhere' },
];

const features = [
  {
    step: '01',
    title: 'Name a city & set the pace',
    description:
      'Choose dates, budget, and what you love — food, architecture, nature, or hidden gems. No blank-page research.',
    Icon: Search,
  },
  {
    step: '02',
    title: 'Get a mapped day-by-day plan',
    description:
      'Every stop is ordered geographically with real walking and transit times, neighborhood grouping, and curated dining picks.',
    Icon: Sparkles,
  },
  {
    step: '03',
    title: 'Refine with AI or travel partners',
    description:
      'Drag stops across days, ask Periplo to rebalance a packed schedule, and share one live itinerary with friends.',
    Icon: Users,
  },
];

export default function LandingPage() {
  return (
    <>
      <Hero />

      {/* Editorial credibility & capability strip */}
      <Box
        component="section"
        aria-label="Platform highlights"
        sx={{
          borderBottom: '1px solid var(--tg-palette-divider)',
          bgcolor: 'background.paper',
        }}
      >
        <Box
          sx={{
            mx: 'auto',
            maxWidth: 1280,
            px: { xs: 2, sm: 3 },
            py: { xs: 2.5, md: 3 },
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
            gap: { xs: 2, md: 3 },
          }}
        >
          {highlights.map((item) => (
            <Box
              key={item.label}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 0.25,
                pl: { md: 2.5 },
                borderLeft: { md: '1px solid var(--tg-palette-divider)' },
                '&:first-of-type': { borderLeft: 'none', pl: 0 },
              }}
            >
              <Typography
                sx={{
                  fontSize: { xs: '1.05rem', sm: '1.15rem' },
                  fontWeight: 700,
                  letterSpacing: '-0.015em',
                  fontVariantNumeric: 'tabular-nums',
                  color: 'text.primary',
                }}
              >
                {item.metric}
              </Typography>
              <Typography sx={{ ...textScale.meta, fontWeight: 400, color: 'text.secondary' }}>
                {item.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* How Periplo works — numbered 3-step workflow progression */}
      <Section width="content">
        <Box>
          <Box sx={{ textAlign: 'center' }}>
            <Eyebrow>How it works</Eyebrow>
            <Typography variant="h2" sx={{ mt: 1, color: 'text.primary' }}>
              From idea to walkable itinerary in minutes
            </Typography>
            <Typography
              sx={{ mx: 'auto', mt: 1.5, maxWidth: 520, color: 'text.secondary' }}
            >
              Built so you spend less time juggling browser tabs and spreadsheets, and more time experiencing the city.
            </Typography>
          </Box>
          <Box
            sx={{
              mt: 4.5,
              display: 'grid',
              gap: 2.5,
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            }}
          >
            {features.map(({ step, title, description, Icon }) => (
              <Box
                key={title}
                component="article"
                sx={{
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: 2.5,
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  p: 3.5,
                  boxShadow: 'var(--tg-shadow-card)',
                  transition: 'all 0.2s',
                  '&:hover': {
                    borderColor: 'text.disabled',
                    boxShadow: 'var(--tg-shadow-card-hover)',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      height: 44,
                      width: 44,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 2,
                      bgcolor: 'rgba(var(--tg-palette-primary-mainChannel) / 0.10)',
                      color: 'primary.main',
                    }}
                  >
                    <Icon size={20} aria-hidden strokeWidth={1.75} />
                  </Box>
                  <Typography
                    component="span"
                    sx={{
                      ...textScale.meta,
                      fontWeight: 700,
                      fontVariantNumeric: 'tabular-nums',
                      letterSpacing: '0.08em',
                      color: 'text.disabled',
                    }}
                  >
                    {step}
                  </Typography>
                </Box>
                <Typography
                  component="h3"
                  sx={{ mt: 2.5, ...textScale.title, color: 'text.primary' }}
                >
                  {title}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                  {description}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Section>

      {/* Featured destinations */}
      <Section
        sx={{
          borderBlock: '1px solid var(--tg-palette-divider)',
          bgcolor: 'background.paper',
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 1.5 }}>
            <Box>
              <Typography variant="h2" component="h2" sx={{ color: 'text.primary' }}>
                Popular destinations
              </Typography>
              <Typography sx={{ mt: 1, color: 'text.secondary' }}>
                Hand-picked starting points for your next trip.
              </Typography>
            </Box>
            <Box
              component={Link}
              href="/explore"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                ...textScale.label,
                color: 'primary.main',
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              View all
              <ArrowRight size={14} aria-hidden />
            </Box>
          </Box>
          <Box sx={{ mt: 4 }}>
            <HorizontalScrollRow ariaLabel="Popular destinations">
              {featuredDestinations.map((dest) => (
                <Box
                  key={dest.slug}
                  component={Link}
                  href={`/explore/${dest.slug}`}
                  sx={{
                    flex: {
                      xs: '0 0 70%',
                      sm: '0 0 240px',
                      md: '0 0 280px',
                    },
                    scrollSnapAlign: 'start',
                    display: 'block',
                    overflow: 'hidden',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    textDecoration: 'none',
                    color: 'inherit',
                    boxShadow: 'var(--tg-shadow-card)',
                    transition: 'all 0.2s',
                    outline: 'none',
                    '&:focus-visible': {
                      outline: '2px solid',
                      outlineColor: 'primary.main',
                      outlineOffset: 2,
                    },
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      borderColor: 'text.disabled',
                      boxShadow: 'var(--tg-shadow-card-hover)',
                      '& h3': { color: 'primary.main' },
                    },
                  }}
                >
                  <Photo
                    src={dest.heroImage}
                    alt={`${dest.city}, ${dest.country}`}
                    aspect="16/9"
                    zoomOnHover
                    sizes="(max-width: 640px) 70vw, (max-width: 1024px) 240px, 280px"
                  />
                  <Box sx={{ p: 2 }}>
                    <Typography
                      component="h3"
                      sx={{ ...textScale.label, fontSize: '1rem', color: 'text.primary', transition: 'color 0.2s' }}
                    >
                      {dest.city}
                      <Box component="span" sx={{ color: 'text.disabled', fontWeight: 400 }}>, {dest.country}</Box>
                    </Typography>
                  </Box>
                </Box>
              ))}
            </HorizontalScrollRow>
          </Box>
        </Box>
      </Section>

      {/* Blog preview */}
      <Section>
        <Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 1.5 }}>
            <Box>
              <Typography variant="h2" component="h2" sx={{ color: 'text.primary' }}>
                Travel guides
              </Typography>
              <Typography sx={{ mt: 1, color: 'text.secondary' }}>
                Curated reads to plan smarter.
              </Typography>
            </Box>
            <Box
              component={Link}
              href="/blog"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                ...textScale.label,
                color: 'primary.main',
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              View all
              <ArrowRight size={14} aria-hidden />
            </Box>
          </Box>
          <Box
            sx={{
              mt: 4,
              display: 'grid',
              gap: 4,
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            }}
          >
            {featuredPosts.map((post) => (
              <Box
                key={post.slug}
                component={Link}
                href={`/blog/${post.slug}`}
                sx={{
                  display: 'block',
                  textDecoration: 'none',
                  color: 'inherit',
                  '&:hover h3': { color: 'primary.main' },
                }}
              >
                <Box
                  sx={{
                    overflow: 'hidden',
                    borderRadius: 'var(--radius-lg, 12px)',
                    '& img': {
                      filter: 'saturate(0.94) contrast(1.02)',
                      transition: 'filter 0.3s',
                    },
                  }}
                >
                  <Photo
                    src={post.heroImage}
                    alt={post.title}
                    aspect="16/9"
                    rounded="lg"
                    zoomOnHover
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <Badge tone="accent" size="sm">{post.category}</Badge>
                  <Typography
                    component="h3"
                    sx={{ mt: 1, ...textScale.title, color: 'text.primary', transition: 'color 0.2s' }}
                  >
                    {post.title}
                  </Typography>
                  <Typography
                    sx={{
                      mt: 0.75,
                      ...textScale.support,
                      color: 'text.secondary',
                      display: '-webkit-box',
                      WebkitBoxOrient: 'vertical',
                      WebkitLineClamp: 2,
                      overflow: 'hidden',
                    }}
                  >
                    {post.excerpt}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Section>

      {/* MCP connector callout — framed bento card so it holds visual weight */}
      <Section width="content" sx={{ pt: { xs: 2, md: 3 } }}>
        <Box
          sx={{
            position: 'relative',
            overflow: 'hidden',
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            backgroundImage:
              'radial-gradient(50% 90% at 92% 15%, rgba(var(--tg-palette-secondary-mainChannel) / 0.08) 0%, transparent 70%), radial-gradient(45% 85% at 8% 90%, rgba(var(--tg-palette-primary-mainChannel) / 0.07) 0%, transparent 70%)',
            px: { xs: 3, sm: 5 },
            py: { xs: 4, sm: 5 },
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'space-between',
            gap: 3,
            boxShadow: 'var(--tg-shadow-card)',
          }}
        >
          <Box sx={{ maxWidth: 620 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
              <Eyebrow component="span">New · MCP Connector</Eyebrow>
              <Badge tone="neutral" size="sm">Claude</Badge>
              <Badge tone="neutral" size="sm">ChatGPT</Badge>
            </Box>
            <Typography variant="h3" component="h3" sx={{ mt: 1.5, color: 'text.primary' }}>
              Connect Periplo to Claude or ChatGPT
            </Typography>
            <Typography sx={{ mt: 1, color: 'text.secondary' }}>
              Bring live itineraries, curated places, maps, and real prices directly into your
              favorite AI assistant — on demand.
            </Typography>
          </Box>
          <Button
            component={Link}
            href="/legal/mcp"
            variant="outlined"
            color="primary"
            endIcon={<ArrowRight size={15} />}
            sx={{ flexShrink: 0, borderRadius: 999, px: 2.75 }}
          >
            See how it works
          </Button>
        </Box>
      </Section>

      {/* CTA */}
      <Section width="content" sx={{ pt: 0 }}>
        <Box
          sx={{
            position: 'relative',
            overflow: 'hidden',
            borderRadius: 4,
            backgroundColor: 'var(--tg-palette-primary-dark)',
            backgroundImage:
              'radial-gradient(circle at 18% 22%, rgba(255,255,255,0.16) 0%, transparent 55%), linear-gradient(135deg, var(--tg-palette-primary-main) 0%, var(--tg-palette-primary-dark) 100%)',
            px: 3,
            py: 7,
            textAlign: 'center',
            color: 'common.white',
            boxShadow: 'var(--tg-shadow-primary-button-hover)',
          }}
        >
          <Box
            component="img"
            src="/assets/logo-icon.png"
            alt=""
            aria-hidden
            sx={{
              position: 'absolute',
              top: { xs: 'auto', sm: '50%' },
              bottom: { xs: -40, sm: 'auto' },
              right: { xs: -30, sm: -40 },
              transform: { xs: 'none', sm: 'translateY(-50%)' },
              width: { xs: 160, sm: 220 },
              height: 'auto',
              opacity: 0.07,
              pointerEvents: 'none',
              userSelect: 'none',
            }}
          />
          <Box sx={{ position: 'relative' }}>
            <Typography variant="h2" component="h2">
              Ready for your next adventure?
            </Typography>
            <Typography sx={{ mx: 'auto', mt: 1.5, maxWidth: 480, color: 'rgba(255,255,255,0.92)' }}>
              Create a personalized itinerary in minutes. No credit card needed.
            </Typography>
            <Button
              component={Link}
              href="/trip"
              variant="contained"
              size="large"
              endIcon={<ArrowRight size={16} />}
              sx={{
                mt: 4,
                bgcolor: 'common.white',
                color: 'primary.main',
                px: 3,
                py: 1.25,
                borderRadius: 999,
                boxShadow: '0 1px 2px rgba(0,0,0,0.08), 0 8px 24px rgba(0,0,0,0.12)',
                '&:hover': {
                  bgcolor: 'common.white',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.10), 0 12px 28px rgba(0,0,0,0.16)',
                  transform: 'translateY(-1px)',
                },
                transition: 'all 0.2s',
              }}
            >
              Start planning — it&apos;s free
            </Button>
          </Box>
        </Box>
      </Section>

      {/* Trust line (legal-merge addition) */}
      <Typography
        sx={{
          ...textScale.meta,
          color: 'text.secondary',
          textAlign: 'center',
          mb: 4,
          px: 2,
        }}
      >
        By using Periplo you agree to our{' '}
        <Box
          component={Link}
          href="/legal/privacy"
          sx={{
            color: 'inherit',
            textDecoration: 'underline',
            '&:hover': { color: 'primary.main' },
          }}
        >
          Privacy Policy
        </Box>{' '}
        and{' '}
        <Box
          component={Link}
          href="/legal/terms"
          sx={{
            color: 'inherit',
            textDecoration: 'underline',
            '&:hover': { color: 'primary.main' },
          }}
        >
          Terms
        </Box>
        .
      </Typography>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: 'Periplo',
            url: 'https://periploapp.com',
            description: 'AI-powered travel planning for personalized itineraries.',
            applicationCategory: 'TravelApplication',
            operatingSystem: 'Web',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          }),
        }}
      />
    </>
  );
}
