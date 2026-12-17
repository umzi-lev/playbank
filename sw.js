// Playbank service worker: network first, cache as the offline fallback.
// Bump VERSION when the SHELL list changes.
const PREFIX = 'playbank-';
const VERSION = 'v1';
const CACHE = PREFIX + VERSION;
const SCOPE = new URL('./', self.location.href).href;
const SHELL = [
  './', 'index.html', 'styles.css', 'icons.js', 'app.js', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'
].map(p => new URL(p, SCOPE).href);
const SLOW_MS = 4000; // on a stalled connection, use the cached copy after this long

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE) || req.headers.has('range')) return;

  // no-cache revalidates with the server, so an edited file is never hidden by the HTTP cache.
  // Navigation requests cannot be re-created with options, so that one is built from its URL.
  const network = req.mode === 'navigate'
    ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin', redirect: 'manual' })
    : fetch(req, { cache: 'no-cache' });

  const stored = network.then(async res => {
    if (res.status === 200) {
      const copy = res.clone();
      const cache = await caches.open(CACHE);
      await cache.put(req.url.split(/[?#]/)[0], copy);
    }
  }).catch(() => {}); // offline, or storage full: the page still gets its response
  e.waitUntil(stored);

  e.respondWith((async () => {
    const fromCache = async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(req.url, { ignoreSearch: true })) ||
        (req.mode === 'navigate' ? cache.match(new URL('index.html', SCOPE).href) : undefined);
    };
    let timer;
    const slow = new Promise(r => { timer = setTimeout(r, SLOW_MS); });
    try {
      const res = await Promise.race([network, slow]);
      if (res) return res;
      return (await fromCache()) || (await network);
    } catch (err) {
      const hit = await fromCache();
      if (hit) return hit;
      throw err;
    } finally {
      clearTimeout(timer);
    }
  })());
});
