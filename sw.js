// Service worker de TageUp : l'app marche hors ligne et se met à jour toute seule.
// Fichiers de l'app : réseau d'abord (pour recevoir les mises à jour), cache si hors ligne.
// Polices Google : cache d'abord.
const CACHE = 'automath-v35';
const SHELL = [
  './',
  './index.html',
  './css/base.css',
  './css/app.css',
  './js/mental.js',
  './js/gen.js',
  './js/fiches.js',
  './js/rais.js',
  './js/fiches-rais.js',
  './js/app.js',
  './js/splash.js',
  './manifest.webmanifest',
  './icons/tageup-192.png',
  './icons/tageup-512.png',
  './icons/tageup-maskable-512.png',
  './icons/tageup-apple-180.png',
  './icons/tageup-favicon-64.png',
  './img/mascotte.png',
  './img/logotype.png',
  './img/logotype-blanc.png',
  './img/mage/mage-neutre.svg',
  './img/mage/mage-content.svg',
  './img/mage/mage-concentre.svg',
  './img/mage/mage-oups.svg',
  './img/mage/mage-regard-haut.svg',
  './img/mage/mage-clin-oeil.svg',
  './img/mage/mage-reflexion.svg',
  './img/mage/mage-endormi.svg',
  './img/mage/anim/mage-attente.svg',
  './img/mage/anim/mage-bravo.svg',
  './img/mage/anim/mage-concentre.svg',
  './img/mage/anim/mage-oups.svg',
  './img/mage/anim/mage-objectif.svg',
  './img/mage/anim/mage-clin.svg',
  './img/mage/anim/mage-reflexion.svg',
  './img/mage/anim/mage-pause.svg',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === location.origin) {
    // revalide toujours auprès du serveur : évite de mélanger un fichier neuf et un ancien après une mise à jour
    event.respondWith(
      fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
        return res;
      }))
    );
  }
});
