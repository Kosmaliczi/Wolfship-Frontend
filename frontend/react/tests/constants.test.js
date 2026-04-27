import test from 'node:test';
import assert from 'node:assert/strict';
import { API_PREFIX, AUTH_STORAGE_KEY, ROLE_OPTIONS, SIZE_TO_WEIGHT } from '../src/utils/constants.js';

test('exports expected api and auth constants', () => {
  assert.equal(API_PREFIX, '/api/v1');
  assert.equal(AUTH_STORAGE_KEY, 'wolfship.auth');
});

test('exposes all roles and size weights', () => {
  assert.deepEqual(ROLE_OPTIONS, ['ROLE_USER', 'ROLE_COURIER', 'ROLE_ADMIN']);
  assert.equal(SIZE_TO_WEIGHT.S, 0.5);
  assert.equal(SIZE_TO_WEIGHT.XL, 12);
});
