// Ekrani ruhet në telefon, prandaj hapet menjëherë dhe pa internet. Shifrat nuk ruhen këtu.
const V = 'financat-4532bd8427', SKEDARET = ['./', 'app.js', 'tema.js', 'manifest.webmanifest', 'ikona-192.png', 'ikona-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SKEDARET.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const l = await caches.keys(), prova = l.some(k => k.startsWith('prova-'));
  await Promise.all(l.filter(k => (k.startsWith('prova-') || k.startsWith('financat-')) && k !== V).map(k => caches.delete(k)));
  await self.clients.claim();
  if (prova) for (const w of await self.clients.matchAll({ type: 'window' })) w.navigate(w.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('pyetesori')) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request)).then(r => r || fetch(e.request)));
});
