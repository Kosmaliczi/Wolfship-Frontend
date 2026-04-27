import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, apiRequest } from '../src/services/apiClient.js';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test('apiRequest parses json and sends auth header', async () => {
  globalThis.fetch = async (_url, options) => {
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.Authorization, 'Bearer token-123');
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };

  const result = await apiRequest('/demo', {
    method: 'POST',
    token: 'token-123',
    body: { value: 1 },
  });

  assert.deepEqual(result, { ok: true });
});

test('apiRequest throws ApiError with backend message', async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ message: 'Nie znaleziono' }), {
    status: 404,
    headers: { 'content-type': 'application/json' },
  });

  await assert.rejects(
    () => apiRequest('/missing'),
    (error) => {
      assert.ok(error instanceof ApiError);
      assert.equal(error.message, 'Nie znaleziono');
      assert.equal(error.status, 404);
      return true;
    }
  );
});

test('apiRequest returns null for 204 responses', async () => {
  globalThis.fetch = async () => new Response(null, { status: 204 });

  const result = await apiRequest('/empty');
  assert.equal(result, null);
});
