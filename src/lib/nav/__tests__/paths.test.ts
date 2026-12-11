import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ariaCurrentFor, hrefPath, matchesPath, sectionOf } from '../paths';

test('hrefPath drops query and hash', () => {
  assert.equal(hrefPath('/trip?new=1'), '/trip');
  assert.equal(hrefPath('/faq#credits'), '/faq');
  assert.equal(hrefPath('/history'), '/history');
});

test('matchesPath matches the prefix and pages under it only', () => {
  assert.equal(matchesPath('/blog', '/blog'), true);
  assert.equal(matchesPath('/blog/tokyo-food', '/blog'), true);
  assert.equal(matchesPath('/blogroll', '/blog'), false);
  assert.equal(matchesPath('/', '/blog'), false);
});

const prefixes = {
  explore: ['/explore'],
  plan: ['/trip'],
  trips: ['/history'],
  guides: ['/community', '/blog', '/faq'],
  ask: ['/chat'],
} as const;

test('sectionOf picks exactly one section, or none', () => {
  assert.equal(sectionOf('/explore', prefixes), 'explore');
  assert.equal(sectionOf('/explore/lisbon', prefixes), 'explore');
  assert.equal(sectionOf('/trip/abc123', prefixes), 'plan');
  assert.equal(sectionOf('/history', prefixes), 'trips');
  assert.equal(sectionOf('/blog/some-post', prefixes), 'guides');
  assert.equal(sectionOf('/chat/xyz', prefixes), 'ask');
  assert.equal(sectionOf('/pricing', prefixes), null);
  assert.equal(sectionOf('/tripadvisor', prefixes), null);
});

test('ariaCurrentFor: page for the exact page, true for the section', () => {
  assert.equal(ariaCurrentFor('/history', '/history', true), 'page');
  assert.equal(ariaCurrentFor('/trip', '/trip?new=1', true), 'page');
  assert.equal(ariaCurrentFor('/trip/abc', '/trip?new=1', true), 'true');
  assert.equal(ariaCurrentFor('/chat/old', '/chat/new', true), 'true');
  assert.equal(ariaCurrentFor('/history', '/history', false), undefined);
});
