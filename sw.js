const CACHE_NAME = 'kos-erp-v18-fix1';
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(['./', './index.html']).catch(() => {})));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const url = e.request.url;
  if (url.includes('firebaseio.com') || e.request.method !== 'GET') return;
  const isNav = e.request.mode === 'navigate' || url.endsWith('/') || url.includes('index.html');
  e.respondWith(
    caches.match(e.request, { ignoreSearch: isNav }).then(cached => {
      const netFetch = fetch(e.request).then(res => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(isNav ? './index.html' : e.request, clone));
        }
        return res;
      }).catch(() => cached);
      return cached || netFetch;
    })
  );
});
