# vanilla-sw-guard

Zero-dependency Service Worker fetch and cache guard designed to keep **Google AdSense**, **analytics beacons**, **POST forms**, and **error/opaque responses** completely untouched by service-worker caching.

- **Live Rule Tester:** https://dopabrain.com/vanilla-sw-guard/
- **Production Site:** https://dopabrain.com/

## Why?
Intercepting third-party ad scripts or caching opaque/404 responses inside `sw.js` corrupts ad delivery and traps stale HTML shells. `vanilla-sw-guard` enforces four invariants:
1. `request.method === 'GET'`
2. `url.origin === self.location.origin`
3. `response.ok && response.status === 200 && response.type === 'basic'`
4. Optional `excludePatterns` pass-through.

MIT Licensed — zero dependencies.
