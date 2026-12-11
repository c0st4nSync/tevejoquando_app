// Service worker: guarda o app para funcionar sem internet.
// Os dados do casal ficam no localStorage, então nada precisa de rede depois da primeira abertura.
const CACHE = 'te-vejo-quando-v3';
// Caminhos relativos ao escopo do service worker (funciona na raiz e em /tevejoquando/).
const BASE = self.registration.scope;
const at = p => new URL(p, BASE).toString();
const SHELL = ['', 'index.html', 'manifest.webmanifest', 'favicon.svg', 'logo.svg'].map(at);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  // Páginas: tenta a rede (para pegar versões novas) e cai no cache quando offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(at('index.html'), copy));
          return res;
        })
        .catch(() => caches.match(at('index.html')).then(r => r || caches.match(BASE))),
    );
    return;
  }

  // Demais arquivos (JS, CSS, fontes, ícones): cache primeiro, depois rede e guarda a cópia.
  e.respondWith(
    caches.match(req).then(cached => cached || fetch(req).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    })),
  );
});
