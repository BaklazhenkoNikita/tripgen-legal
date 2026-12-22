import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cityNamed, citySearchHref } from '../citySearch';
import { slugToCity } from '@/lib/destinationSlug';

test('citySearchHref carries one search or one category', () => {
  assert.equal(citySearchHref('Lisbon'), '/explore/lisbon');
  assert.equal(citySearchHref('New York', { q: ' rooftop bar ' }), '/explore/new-york?q=rooftop+bar');
  assert.equal(citySearchHref('Lisbon', { category: 'culture' }), '/explore/lisbon?category=culture');
  assert.equal(citySearchHref('Lisbon', { q: 'fado', category: 'culture' }), '/explore/lisbon?q=fado');
});

test('cityNamed recognises a city typed into the place search', () => {
  assert.equal(cityNamed('lisbon'), 'Lisbon');
  assert.equal(cityNamed(' Rome '), 'Rome');
  assert.equal(cityNamed('rooftop bar'), null);
  assert.equal(cityNamed(''), null);
});

test('accents and old "+" links still lead to the right city', () => {
  assert.equal(citySearchHref('Málaga'), '/explore/malaga');
  assert.equal(slugToCity('new+york'), slugToCity('new-york'));
});
