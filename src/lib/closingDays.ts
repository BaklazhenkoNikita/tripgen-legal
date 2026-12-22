/**
 * Weekly closing days. The backend reads them from the opening hours and sends
 * `closed_weekdays` (0 = Monday … 6 = Sunday) only when it is sure.
 */

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function known(days: number[] | null | undefined): string[] {
  return [...new Set(days ?? [])].sort((a, b) => a - b).map((d) => DAYS[d]).filter(Boolean);
}

/** "Closed Mondays", "Closed Mon & Tue", or null when nothing is known. */
export function closedDaysLabel(days: number[] | null | undefined): string | null {
  const names = known(days);
  if (names.length === 0 || names.length === 7) return null;
  if (names.length === 1) return `Closed ${names[0]}s`;
  const short = names.map((n) => n.slice(0, 3));
  return `Closed ${short.slice(0, -1).join(', ')} & ${short[short.length - 1]}`;
}

/** The weekday's name when a place is closed on that date ("2026-12-28"), else null.
 *  Reads the date part only, so the time zone of the device does not matter. */
export function closedOnDate(
  days: number[] | null | undefined,
  isoDate: string | null | undefined,
): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate ?? '');
  if (!m || !days?.length) return null;
  const weekday = (new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay() + 6) % 7;
  return days.includes(weekday) ? DAYS[weekday] : null;
}

/** "Museu do Azulejo is closed on Mondays." for the stops of one day. */
export function closedStopsWarning(
  stops: Array<{ name: string; closed_weekdays?: number[] }>,
  isoDate: string | null | undefined,
): string | null {
  const shut = stops.filter((s) => closedOnDate(s.closed_weekdays, isoDate));
  if (shut.length === 0) return null;
  const day = closedOnDate(shut[0].closed_weekdays, isoDate);
  const names = shut.map((s) => s.name);
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  return `${list} ${names.length === 1 ? 'is' : 'are'} closed on ${day}s. Move ${names.length === 1 ? 'it' : 'them'} to another day.`;
}
