import test from 'node:test';
import assert from 'node:assert/strict';
import { getErrorMessage } from '../src/utils/errorUtils.js';

test('returns fallback for empty payload', () => {
  assert.equal(getErrorMessage(null, 'fallback'), 'fallback');
  assert.equal(getErrorMessage(undefined, 'fallback'), 'fallback');
});

test('returns string payload as-is', () => {
  assert.equal(getErrorMessage('boom', 'fallback'), 'boom');
});

test('returns payload.message when present', () => {
  assert.equal(getErrorMessage({ message: 'zły request' }, 'fallback'), 'zły request');
});

test('falls back when payload has no readable message', () => {
  assert.equal(getErrorMessage({ code: 500 }, 'fallback'), 'fallback');
});
