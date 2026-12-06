import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldInterceptFetch, isCacheableResponse } from '../src/sw-guard.js';

const ORIGIN = 'https://dopabrain.com';

test('blocks cross-origin AdSense and Analytics requests', () => {
  assert.equal(shouldInterceptFetch({ method: 'GET', url: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js' }, ORIGIN), false);
  assert.equal(shouldInterceptFetch({ method: 'GET', url: 'https://www.googletagmanager.com/gtag/js' }, ORIGIN), false);
});

test('blocks non-GET requests even on same origin', () => {
  assert.equal(shouldInterceptFetch({ method: 'POST', url: 'https://dopabrain.com/api/log' }, ORIGIN), false);
});

test('allows same-origin GET and honors excludePatterns', () => {
  assert.equal(shouldInterceptFetch({ method: 'GET', url: 'https://dopabrain.com/portal/tools/wellness-lab.html' }, ORIGIN), true);
  assert.equal(shouldInterceptFetch({ method: 'GET', url: 'https://dopabrain.com/feed.xml' }, ORIGIN, [/.xml$/]), false);
});

test('isCacheableResponse rejects opaque, partial, or error responses', () => {
  assert.equal(isCacheableResponse({ ok: true, status: 200, type: 'basic' }), true);
  assert.equal(isCacheableResponse({ ok: false, status: 404, type: 'basic' }), false);
  assert.equal(isCacheableResponse({ ok: true, status: 200, type: 'opaque' }), false);
  assert.equal(isCacheableResponse({ ok: true, status: 206, type: 'basic' }), false);
});
