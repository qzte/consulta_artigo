// A versão 2 viveu nesta pasta até à v2.0.1 e agora é a app principal, na
// pasta acima. Este Service Worker substitui o que ficou nos dispositivos
// que a usaram aqui, e encaminha-os para lá — também sem rede, porque a app
// principal tem a sua própria cópia local. Não apagar: sem este ficheiro
// esses dispositivos ficavam presos à v2.0.x para sempre.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const nome of await caches.keys()) {
      if (nome.startsWith('consulta-artigos-v2.0.')) await caches.delete(nome);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.mode === 'navigate') event.respondWith(Response.redirect(new URL('../', self.location), 302));
});
