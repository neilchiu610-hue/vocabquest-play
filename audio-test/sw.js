// Cache only this test page. Do not intercept regular game or media requests.
const shell = 'vq-lab-shell-v1';
const paths = ['./', './lab.js', './lab.css'].map(p => new URL(p, self.location.href).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(shell).then(cache => cache.addAll(paths)));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !paths.includes(event.request.url)) return;
  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(shell);
    return (await cache.match(event.request)) || Response.error();
  }));
});
