import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  extractThematicEntries,
  getCategoryLabel,
  getCategoryShortLabel,
} from '../categoryMeta';

describe('categoryMeta', () => {
  it('prefers backend thematic categories map over legacy counts', () => {
    const entries = extractThematicEntries({
      city: 'seoul',
      counts: {
        activities: 39,
        attractions: 25,
        restaurants: 6,
        happening_now: 0,
        landmarks: 21,
        food: 24,
      },
      categories: {
        landmarks: 45,
        food: 36,
        nightlife: 7,
      },
      total: 155,
    });
    assert.deepEqual(entries, [
      ['landmarks', 45],
      ['food', 36],
      ['nightlife', 7],
    ]);
  });

  it('strips synthetic source keys and zero-count entries when falling back to legacy counts', () => {
    const entries = extractThematicEntries({
      city: 'seoul',
      counts: {
        activities: 39,
        attractions: 25,
        restaurants: 0,
        happening_now: 0,
        food: 18,
        culture: 10,
        shopping: 0,
      },
    });
    assert.deepEqual(entries, [
      ['food', 18],
      ['culture', 10],
    ]);
  });

  it('returns friendly labels for canonical and unknown slugs', () => {
    assert.equal(getCategoryLabel('landmarks'), 'Sights & Landmarks');
    assert.equal(getCategoryShortLabel('food'), 'Food & Drink');
    assert.equal(getCategoryLabel('custom_tag'), 'Custom Tag');
  });
});
