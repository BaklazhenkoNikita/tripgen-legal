'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { toast } from 'sonner';
import { PageContainer } from '@/components/layout/PageContainer';
import { EditableTripView } from '@/components/trip-edit/EditableTripView';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useChatPlan, useSaveChatPlan } from '@/hooks/useChatPlan';
import { displayDestination } from '@/lib/cities/normalizeCity';
import { formatDateRange, isoDateOffset } from '@/lib/date';
import { startingOn } from '@/lib/trip/planDates';

export function ChatPlanClient({ draftId }: { draftId: string }) {
  const router = useRouter();
  const { data: plan, isLoading, isError, refetch } = useChatPlan(draftId);
  const save = useSaveChatPlan(draftId);
  const [picked, setPicked] = useState<string | null>(null);
  const [asked, setAsked] = useState(false);
  const dateRef = useRef<HTMLInputElement>(null);

  const start = picked ?? plan?.start_date ?? '';
  const trip = useMemo(() => (plan ? startingOn(plan, start) : null), [plan, start]);

  if (isLoading) {
    return (
      <PageContainer sx={{ py: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Skeleton variant="block" height={40} width={280} />
        <Skeleton variant="block" height={72} />
        <Skeleton variant="block" height={360} />
      </PageContainer>
    );
  }

  if (!trip?.travel_plan?.length) {
    return (
      <PageContainer width="prose" sx={{ py: 6 }}>
        <EmptyState
          title={isError ? 'The plan did not load' : 'This plan is no longer here'}
          description={
            isError
              ? 'Check your connection and try again.'
              : 'Plans from a chat are kept for 7 days. Ask for it again in the chat, or start a new one here.'
          }
          action={
            isError ? (
              <Button onClick={() => refetch()}>Try again</Button>
            ) : (
              <Button asChild>
                <Link href="/trip?new=1">Plan a trip</Link>
              </Button>
            )
          }
        />
      </PageContainer>
    );
  }

  const days = trip.travel_plan.length;
  const dates = formatDateRange(trip.start_date, trip.end_date);

  const keep = async () => {
    if (!trip.start_date) {
      setAsked(true);
      dateRef.current?.focus();
      return;
    }
    try {
      const { search_id } = await save.mutateAsync(trip.start_date);
      toast.success('Saved to your trips.');
      router.push(`/trip/${search_id}`);
    } catch {
      toast.error('The plan was not saved. Try again.');
    }
  };

  return (
    <PageContainer sx={{ py: { xs: 2, md: 4 } }}>
      <Box
        component="header"
        sx={{
          mb: 3,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ minWidth: 0, flex: '1 1 280px' }}>
          <Typography component="h1" variant="h4">
            {days} {days === 1 ? 'day' : 'days'} in {displayDestination(trip.destination).city}
          </Typography>
          <Typography sx={{ mt: 0.5, color: 'text.secondary' }}>
            {dates ? `${dates} · ` : ''}From your chat. Save it to change days, swap places and share it.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, flexWrap: 'wrap' }}>
          <TextField
            label="Start date"
            type="date"
            size="small"
            value={start}
            inputRef={dateRef}
            onChange={(e) => setPicked(e.target.value)}
            error={asked && !trip.start_date}
            helperText={asked && !trip.start_date ? 'Pick the first day of your trip' : undefined}
            InputLabelProps={{ shrink: true }}
            inputProps={{ min: isoDateOffset(0) }}
            sx={{ width: 200, '& .MuiInputBase-root': { height: 48 } }}
          />
          <Button size="lg" loading={save.isPending} onClick={keep}>
            Save to my trips
          </Button>
        </Box>
      </Box>
      <EditableTripView tripData={trip} canEdit={false} />
    </PageContainer>
  );
}
