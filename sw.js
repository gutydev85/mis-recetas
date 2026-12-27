/* Mi Recetario — service worker v22 (app v7.4.2)
   - Funciona también servido desde una subcarpeta (usa rutas relativas al scope).
   - No se activa solo: espera a que el usuario acepte la actualización,
     para no recargar la app a mitad de una receta.
   - La cáscara de la app va network-first con respaldo en caché;
     las fuentes de Google se guardan al primer uso para el modo offline. */
const CACHE_NAME = 'mi-recetario-v22';
const RUNTIME_CACHE = 'mi-recetario-runtime-v22';
const FONT_CACHE = 'mi-recetario-fonts'; // estable: sobrevive a las actualizaciones
const APP_FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './privacidad.html',
  './icon-192.png',
  './icon-512.png',
  './icon-180.png'
];
const APP_PATHS = new Set(
  APP_FILES.map(f => new URL(f, self.registration.scope).pathname)
);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      const critical = ['./', './index.html', './styles.css', './app.js', './manifest.json'];
      const optional = APP_FILES.filter(f => !critical.includes(f));
      await Promise.all(critical.map(url =>
        cache.add(new Request(url, { cache: 'reload' }))));
      await Promise.all(optional.map(url =>
        cache.add(new Request(url, { cache: 'reload' })).catch(() => {})));
    })
    // Sin skipWaiting: la versión nueva espera el OK del usuario.
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE_NAME && k !== RUNTIME_CACHE && k !== FONT_CACHE)
            .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

function isFontRequest(url) {
  return url.hostname === 'fonts.googleapis.com' ||
         url.hostname === 'fonts.gstatic.com';
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  // Navegaciones: red primero, y sin conexión la cáscara cacheada.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() =>
        caches.match('./index.html', { ignoreSearch: true })
          .then(cached => cached || new Response('Sin conexión', { status: 503 }))
      )
    );
    return;
  }

  // Archivos de la app: network-first (siempre la versión más nueva si hay red).
  if (sameOrigin && APP_PATHS.has(url.pathname)) {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
        }
        return response;
      }).catch(() =>
        caches.match(request, { ignoreSearch: true })
          .then(cached => cached || new Response('', { status: 504 }))
      )
    );
    return;
  }

  // Fuentes: cache-first para que la tipografía sobreviva sin conexión.
  if (isFontRequest(url)) {
    event.respondWith(
      caches.open(FONT_CACHE).then(async cache => {
        const cached = await cache.match(request);
        const network = fetch(request).then(response => {
          if (response && (response.status === 200 || response.type === 'opaque')) {
            cache.put(request, response.clone());
          }
          return response;
        }).catch(() => cached);
        return cached || network;
      })
    );
    return;
  }

  // Resto de mismo origen (imágenes locales, etc.): stale-while-revalidate.
  if (sameOrigin) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(async cache => {
        const cached = await cache.match(request);
        const network = fetch(request).then(response => {
          if (response && response.status === 200) {
            cache.put(request, response.clone());
          }
          return response;
        }).catch(() => cached || new Response('', { status: 504 }));
        return cached || network;
      })
    );
  }
  // Peticiones a otros orígenes: pasan directas, sin cachear.
});

self.addEventListener('message', event => {
  if (event.data === 'skipWaiting' || (event.data && event.data.type === 'SKIP_WAITING')) {
    self.skipWaiting();
  }
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
      for (const client of clients) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./');
    })
  );
});
