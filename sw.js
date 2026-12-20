// Garde l'appli en mémoire pour qu'elle marche sans connexion.
// Changer VERSION à chaque mise à jour des fichiers.
const VERSION = 'petite-ecole-v14';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'js/data.js', 'js/core.js', 'js/ex-choix.js', 'js/ex-sons.js', 'js/ex-manip.js', 'js/ex-trace.js', 'js/voix.js', 'js/start.js',
  'js/vendor/jszip.min.js', 'audio/index.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
  'fonts/fredoka-latin-500-normal.woff2', 'fonts/fredoka-latin-600-normal.woff2', 'fonts/fredoka-latin-700-normal.woff2',
  'fonts/andika-latin-400-normal.woff2', 'fonts/andika-latin-700-normal.woff2'
];

// Les enregistrements livrés dans audio/ sont listés dans audio/index.json : on les garde aussi en mémoire.
async function cacheAudio(c) {
  try {
    const r = await fetch('audio/index.json', { cache: 'no-cache' }); if (!r.ok) return;
    const files = Object.values(await r.json()).filter(f => /^[\w.-]+$/.test(f)).map(f => 'audio/' + f);
    await Promise.all(files.map(f => c.add(f).catch(() => {})));
  } catch (e) {}
}

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(async c => { await c.addAll(FILES); await cacheAudio(c) }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Page, scripts et index des voix : réseau d'abord (pour recevoir les mises à jour), sinon la copie en mémoire.
// Autres fichiers (polices, icônes, sons) : copie en mémoire d'abord.
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const fresh = req.mode === 'navigate' || /\.(js|json)$/.test(url.pathname);
  if (fresh) {
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req.mode === 'navigate' ? 'index.html' : req, copy)) }
      return r;
    }).catch(() => caches.match(req.mode === 'navigate' ? 'index.html' : req, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => {
    if (r.ok && url.pathname.includes('/audio/')) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)) }
    return r;
  })));
});
