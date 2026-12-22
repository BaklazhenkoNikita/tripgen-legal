import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startingOn } from '../planDates';

const trip = {
  destination: 'Lisbon',
  start_date: '2026-12-27',
  end_date: '2026-12-28',
  travel_plan: [
    { day_number: 1, date: '2026-12-27', activities: [] },
    { day_number: 2, date: '2026-12-28', activities: [] },
  ],
};

test('every day moves with the start date, also over a month and a clock change', () => {
  const march = startingOn(trip, '2027-03-31');
  assert.deepEqual([march.start_date, march.end_date], ['2027-03-31', '2027-04-01']);
  assert.deepEqual(march.travel_plan?.map((d) => d.date), ['2027-03-31', '2027-04-01']);
  assert.equal(startingOn(trip, '2027-03-27').end_date, '2027-03-28');
  assert.equal(trip.start_date, '2026-12-27');
});

test('no date, or one half typed, leaves the days undated', () => {
  for (const start of ['', '2027-3']) {
    const undated = startingOn(trip, start);
    assert.equal(undated.start_date, undefined);
    assert.deepEqual(undated.travel_plan?.map((d) => d.date), [undefined, undefined]);
  }
});
