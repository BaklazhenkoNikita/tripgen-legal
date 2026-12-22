import { test } from 'node:test';
import assert from 'node:assert/strict';
import { closedDaysLabel, closedOnDate, closedStopsWarning } from '../closingDays';

test('closedDaysLabel names the days and stays silent when unsure', () => {
  assert.equal(closedDaysLabel([0]), 'Closed Mondays');
  assert.equal(closedDaysLabel([1, 0]), 'Closed Mon & Tue');
  assert.equal(closedDaysLabel([5, 6, 0]), 'Closed Mon, Sat & Sun');
  assert.equal(closedDaysLabel([]), null);
  assert.equal(closedDaysLabel(undefined), null);
  assert.equal(closedDaysLabel([0, 1, 2, 3, 4, 5, 6]), null);
});

test('closedOnDate reads the calendar date, whatever the time part says', () => {
  assert.equal(closedOnDate([0], '2026-12-28'), 'Monday');
  assert.equal(closedOnDate([0], '2026-12-28T23:00:00Z'), 'Monday');
  assert.equal(closedOnDate([6], '2026-12-27'), 'Sunday');
  assert.equal(closedOnDate([0], '2026-12-29'), null);
  assert.equal(closedOnDate([0], null), null);
  assert.equal(closedOnDate(undefined, '2026-12-28'), null);
});

test('closedStopsWarning names every closed stop once', () => {
  const stops = [
    { name: 'Museu do Azulejo', closed_weekdays: [0] },
    { name: 'Castelo' },
    { name: 'Museu do Fado', closed_weekdays: [0] },
  ];
  assert.equal(
    closedStopsWarning(stops, '2026-12-28'),
    'Museu do Azulejo and Museu do Fado are closed on Mondays. Move them to another day.',
  );
  assert.equal(closedStopsWarning(stops.slice(0, 1), '2026-12-28'), 'Museu do Azulejo is closed on Mondays. Move it to another day.');
  assert.equal(closedStopsWarning(stops, '2026-12-29'), null);
});
