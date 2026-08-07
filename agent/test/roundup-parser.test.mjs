import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { parseRoundupEvents, scoreRoundupPost } from '../src/roundup-parser.mjs';

const source = JSON.parse(fs.readFileSync(new URL('../data/source-post.json', import.meta.url), 'utf8'));

test('parses every event line in the known August roundup', () => {
  const events = parseRoundupEvents(source.post_text, source.posted_at);
  assert.equal(events.length, 18);
  assert.deepEqual(events[0], {
    stated_weekday: 'Monday',
    date: '2026-08-03',
    start_time: '19:00',
    title: 'Code 4 Y’all',
    registration_url: 'https://lnkd.in/g9-8qpvP',
    warning: null
  });
  assert.equal(events.at(-1).title, 'Code & Coffee Houston');
});

test('classifies the known post as a roundup', () => {
  const result = scoreRoundupPost(source.post_text, source.posted_at);
  assert.equal(result.isRoundup, true);
  assert.equal(result.events.length, 18);
});

test('does not classify a normal LinkedIn update as a roundup', () => {
  const result = scoreRoundupPost('Thanks to everyone who joined us at the meetup last night!', '2026-08-03T12:00:00Z');
  assert.equal(result.isRoundup, false);
  assert.equal(result.events.length, 0);
});

