'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { RotateCcw, AlertTriangle, Map, Sparkles, SlidersHorizontal } from 'lucide-react';
import Box from '@mui/material/Box';
import { PageContainer } from '@/components/layout/PageContainer';
import { Eyebrow } from '@/components/layout/Eyebrow';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { fontDisplay, NAV_HEIGHT, textScale } from '@/theme/standards';
import { TripInputForm } from '@/components/trip/TripInputForm';
import { GenerationProgress } from '@/components/trip/GenerationProgress';
import { ClarificationDialog } from '@/components/trip/ClarificationDialog';
import {
  PopularCitiesRow,
  type PopularDestinationSelection,
} from '@/components/trip/PopularCitiesRow';
import { useTripGeneration, type GenerateParams } from '@/hooks/useTripGeneration';
import { useFeatureConfig } from '@/hooks/useFeatureConfig';
import { Button } from '@/components/ui/Button';
import { isoDateOffset } from '@/lib/date';
import { useCity, useActiveTrip } from '@/contexts';

function TripPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlDestination = searchParams.get('destination');
  const defaultDays = Number(searchParams.get('days')) || 3;
  // Bypass the "redirect to current trip" behavior when the URL is asking for
  // the form (popular-city prefill, deep links, or the explicit "+ new" entry).
  const wantsForm =
    searchParams.has('destination') ||
    searchParams.has('days') ||
    searchParams.has('new');
  const { city } = useCity();
  const { activeTripId } = useActiveTrip();

  const {
    travelData,
    phase,
    error,
    isLoading,
    searchId,
    currentDay,
    totalDays,
    clarificationQuestion,
    generate,
    cancel,
    reset,
    answerClarification,
  } = useTripGeneration();

  const { data: featureConfig } = useFeatureConfig();
  const tripGenDisabled =
    featureConfig?.disable_trip_generation || featureConfig?.disable_all_ai;
  const disabledReason =
    featureConfig?.maintenance_message ??
    (featureConfig?.disable_all_ai
      ? 'Trip generation is temporarily paused while we investigate an issue.'
      : featureConfig?.disable_trip_generation
      ? 'Trip generation is paused for maintenance. Check back shortly.'
      : null);

  const lastParamsRef = useRef<GenerateParams | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const [prefillDestination, setPrefillDestination] = useState(urlDestination ?? city ?? '');
  const [prefillStartDate, setPrefillStartDate] = useState<string>(() => isoDateOffset(1));
  const [prefillDays, setPrefillDays] = useState<number>(defaultDays);
  const [prefillNonce, setPrefillNonce] = useState(0);

  const cityAppliedRef = useRef(false);
  useEffect(() => {
    if (cityAppliedRef.current) return;
    if (urlDestination) return;
    if (!city) return;
    cityAppliedRef.current = true;
    setPrefillDestination(city);
    setPrefillNonce((n) => n + 1);
  }, [city, urlDestination]);

  const handlePrefill = useCallback((sel: PopularDestinationSelection) => {
    setPrefillDestination(sel.destination);
    setPrefillStartDate(sel.startDate);
    setPrefillDays(sel.days);
    setPrefillNonce((n) => n + 1);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  const handleGenerate = useCallback(
    (params: GenerateParams) => {
      lastParamsRef.current = params;
      generate(params);
    },
    [generate],
  );

  const handleAnswer = useCallback(
    (answer: string) => {
      if (lastParamsRef.current) {
        void answerClarification(answer, lastParamsRef.current);
      }
    },
    [answerClarification],
  );

  const [, startNavTransition] = useTransition();
  // Once generation finishes and we have a saved searchId, jump straight to the
  // unified edit view at /trip/[searchId]. This eliminates the old read-only
  // post-generation preview — there's only one canonical trip URL now.
  useEffect(() => {
    if (phase === 'complete' && searchId) {
      startNavTransition(() => {
        router.replace(`/trip/${searchId}`);
      });
    }
  }, [phase, searchId, router]);

  // If the user has a last-viewed trip, /trip should land them there instead
  // of the empty generation form. Skipped when the URL explicitly asks for
  // the form (`?new=1`, `?destination=…`, `?days=…`) or when a generation is
  // already in flight on this page. activeTripId is read synchronously from
  // localStorage on first commit (useSyncExternalStore in ActiveTripContext),
  // so no hydration gate is needed.
  const isGenerationActive = phase !== 'idle' || Boolean(travelData);
  const shouldRedirectToActive =
    !wantsForm && !isGenerationActive && activeTripId != null;
  useEffect(() => {
    if (shouldRedirectToActive && activeTripId) {
      router.replace(`/trip/${activeTripId}`);
    }
  }, [shouldRedirectToActive, activeTripId, router]);

  // Render a thin placeholder while the redirect is in flight. Avoids a
  // flash of the generation form before the activeTripId redirect commits.
  if (shouldRedirectToActive) {
    return (
      <Box sx={{ mx: 'auto', maxWidth: 1320, px: { xs: 2, sm: 3 }, py: 4 }}>
        <Box
          sx={{
            mx: 'auto',
            maxWidth: 768,
            height: 320,
            borderRadius: 2,
            bgcolor: (t) => alpha(t.palette.text.primary, 0.04),
            animation: 'tgSkeletonPulse 1.6s ease-in-out infinite',
          }}
        />
      </Box>
    );
  }

  if (travelData && (phase === 'complete' || phase !== 'idle')) {
    return (
      <Box sx={{ mx: 'auto', maxWidth: 1320, px: { xs: 2, sm: 3 }, py: 4 }}>
        {isLoading ? (
          <GenerationProgress
            phase={phase}
            currentDay={currentDay}
            totalDays={totalDays}
            onCancel={cancel}
          />
        ) : null}

        {phase === 'complete' && !searchId ? (
          <Box sx={{ mt: 5, display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            <Button onClick={reset} size="lg" variant="secondary" iconLeft={<RotateCcw className="size-4" />}>
              Plan another trip
            </Button>
          </Box>
        ) : null}

        {phase === 'error' && error ? (
          <Box
            sx={(t) => ({
              mt: 3,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 1.5,
              borderRadius: 1.5,
              border: '1px solid',
              borderColor: alpha(t.palette.error.main, 0.3),
              bgcolor: alpha(t.palette.error.main, 0.1),
              p: 2,
            })}
          >
            <Box component={AlertTriangle} aria-hidden sx={{ mt: 0.25, width: 16, height: 16, flexShrink: 0, color: 'error.main' }} />
            <Box>
              <Typography sx={{ fontSize: 14, color: 'error.dark' }}>{error}</Typography>
              <Button variant="ghost" size="sm" onClick={reset} style={{ marginTop: 8 }}>
                Try again
              </Button>
            </Box>
          </Box>
        ) : null}

        {phase === 'awaiting_clarification' && clarificationQuestion ? (
          <ClarificationDialog
            question={clarificationQuestion}
            onAnswer={handleAnswer}
            onCancel={reset}
          />
        ) : null}
      </Box>
    );
  }

  return (
    <PageContainer width="wide" sx={{ pt: { xs: 3, sm: 5 }, pb: { xs: 6, sm: 9 } }}>
      {phase === 'error' && error ? (
        <Box
          sx={(t) => ({
            mb: 3,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1.5,
            borderRadius: 2,
            border: '1px solid',
            borderColor: alpha(t.palette.error.main, 0.3),
            bgcolor: alpha(t.palette.error.main, 0.08),
            p: 2,
          })}
        >
          <Box component={AlertTriangle} aria-hidden sx={{ mt: 0.25, width: 16, height: 16, flexShrink: 0, color: 'error.main' }} />
          <Typography sx={{ fontSize: 14, color: 'error.dark' }}>{error}</Typography>
        </Box>
      ) : null}

      {tripGenDisabled && disabledReason ? (
        <Box
          role="status"
          sx={(t) => ({
            mb: 3,
            borderRadius: 2,
            border: '1px solid',
            borderColor: alpha(t.palette.warning.main, 0.3),
            bgcolor: alpha(t.palette.warning.main, 0.08),
            p: 2,
            fontSize: 14,
            color: t.palette.warning.dark,
          })}
        >
          {disabledReason}
        </Box>
      ) : null}

      {/* Balanced 2-column planning studio on desktop: composer left, instant-fill
          inspiration rail right so popular destinations appear above the fold. */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            lg: 'minmax(0, 1.12fr) minmax(360px, 0.88fr)',
          },
          gap: { xs: 5, lg: 5 },
          alignItems: 'start',
        }}
      >
        <Box
          ref={formRef}
          sx={{
            minWidth: 0,
            scrollMarginTop: '32px',
            ...(tripGenDisabled && { pointerEvents: 'none', opacity: 0.6 }),
          }}
          aria-disabled={tripGenDisabled ? true : undefined}
        >
          <TripInputForm
            onSubmit={handleGenerate}
            isLoading={isLoading || Boolean(tripGenDisabled)}
            defaultDestination={prefillDestination}
            defaultStartDate={prefillStartDate}
            defaultDays={prefillDays}
            prefillNonce={prefillNonce}
          />
        </Box>

        <Box
          component="aside"
          aria-labelledby="popular-trips"
          sx={{
            minWidth: 0,
            position: { lg: 'sticky' },
            top: { lg: NAV_HEIGHT + 24 },
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5,
          }}
        >
          {/* Reassurance strip explaining what Periplo generates */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 1.5,
              p: 2,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
            }}
          >
            {[
              { icon: Sparkles, label: 'Day-by-day', sub: 'Paced by vibe' },
              { icon: Map, label: 'Routed map', sub: 'Real transit' },
              { icon: SlidersHorizontal, label: 'Editable', sub: 'Swap or chat' },
            ].map(({ icon: Icon, label, sub }) => (
              <Box key={label} sx={{ display: 'flex', flexDirection: 'column', gap: 0.375 }}>
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.625, color: 'primary.main' }}>
                  <Icon size={14} aria-hidden />
                  <Typography component="span" sx={{ ...textScale.meta, fontWeight: 600, color: 'text.primary' }}>
                    {label}
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: 11.5, color: 'text.secondary', lineHeight: 1.3 }}>
                  {sub}
                </Typography>
              </Box>
            ))}
          </Box>

          <Box>
            <Eyebrow>Popular trips</Eyebrow>
            <Typography
              id="popular-trips"
              component="h2"
              sx={{
                fontFamily: fontDisplay,
                fontSize: { xs: '1.5rem', sm: '1.75rem' },
                fontWeight: 500,
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
                color: 'text.primary',
                mt: 0.5,
                mb: 0.5,
              }}
            >
              Or start from a ready-made trip
            </Typography>
            <Typography sx={{ ...textScale.support, color: 'text.secondary', mb: 2 }}>
              Click any city to prefill dates and duration instantly.
            </Typography>
            <PopularCitiesRow onSelect={handlePrefill} columns={2} />
          </Box>
        </Box>
      </Box>

      {phase === 'awaiting_clarification' && clarificationQuestion ? (
        <ClarificationDialog
          question={clarificationQuestion}
          onAnswer={handleAnswer}
          onCancel={reset}
        />
      ) : null}
    </PageContainer>
  );
}

export default function TripPage() {
  return (
    <Suspense>
      <TripPageInner />
    </Suspense>
  );
}
