import type { TravelData } from '@/types';

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** `iso` plus whole days, without a time zone moving it. */
function plusDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/**
 * The same plan, beginning on `start`. Days follow one another, so the view can
 * tell which places are closed and what the weather does on each of them.
 */
export function startingOn(trip: TravelData, start: string): TravelData {
  const days = trip.travel_plan ?? [];
  const dated = ISO_DAY.test(start);
  return {
    ...trip,
    start_date: dated ? start : undefined,
    end_date: dated && days.length ? plusDays(start, days.length - 1) : undefined,
    travel_plan: days.map((day, i) => ({ ...day, date: dated ? plusDays(start, i) : undefined })),
  };
}
