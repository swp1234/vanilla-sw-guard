/**
 * vanilla-sw-guard
 * AdSense & third-party telemetry-safe Service Worker fetch/cache guard.
 * Enforces: GET only, same-origin only, response.ok === true, response.type === 'basic'.
 * MIT License — https://dopabrain.com/
 */

export function shouldInterceptFetch(request, workerOrigin, excludePatterns = []) {
  if (!request || request.method !== 'GET') return false;
  let url;
  try {
    url = new URL(request.url, workerOrigin);
  } catch {
    return false;
  }
  if (url.origin !== workerOrigin) return false;
  for (const pat of excludePatterns) {
    if (pat instanceof RegExp ? pat.test(url.pathname) : url.pathname.includes(String(pat))) {
      return false;
    }
  }
  return true;
}

export function isCacheableResponse(response) {
  return Boolean(response && response.ok === true && response.status === 200 && response.type === 'basic');
}

export function createAdSenseSafeFetchHandler({ cacheName, networkFirst = [], excludePatterns = [] }) {
  return async function handleFetch(event, deps = { fetch: globalThis.fetch, caches: globalThis.caches, origin: globalThis.self?.location?.origin }) {
    if (!shouldInterceptFetch(event.request, deps.origin, excludePatterns)) {
      return undefined;
    }
    const url = new URL(event.request.url, deps.origin);
    const preferNetwork = event.request.mode === 'navigate' || networkFirst.some((fn) => fn(url, event.request));

    if (preferNetwork) {
      return deps.fetch(event.request).catch(() => deps.caches.match(event.request));
    }

    return deps.fetch(event.request).then((response) => {
      if (isCacheableResponse(response)) {
        const clone = response.clone();
        deps.caches.open(cacheName).then((cache) => cache.put(event.request, clone));
      }
      return response;
    }).catch(() => deps.caches.match(event.request));
  };
}
