import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nextAt, unalerted } from '../src/next.ts';

test('next digest time is today or tomorrow', () => {
  const now = new Date(2026, 0, 31, 9, 0);
  assert.deepEqual(nextAt(19, now), new Date(2026, 0, 31, 19, 0));
  assert.deepEqual(nextAt(9, now), new Date(2026, 1, 1, 9, 0));
});

test('only new releases are alerted, none on the first run', () => {
  assert.deepEqual(unalerted([{ id: 'a' }, { id: 'b' }], ['a']), [{ id: 'b' }]);
  assert.deepEqual(unalerted([{ id: 'a' }], null), []);
});
