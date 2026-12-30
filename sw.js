// Service Worker — Consulta de Artigos
//
// Guarda no dispositivo os ficheiros da app (não os Excel, que estão no
// IndexedDB) e serve SEMPRE dessa cópia primeiro, página incluída: abrir a
// app não espera pela rede.
//
// ATENÇÃO: é a mudança de CACHE_NAME que faz uma versão nova chegar a quem
// já usa a app. O browser verifica este ficheiro a cada abertura; se mudou,
// instala a versão nova em segundo plano e a página mostra o aviso
// "Há uma versão nova". Sem mudar o nome, ninguém recebe nada.
const CACHE_NAME = 'consulta-artigos-v2.3.0';

// Só se apagam caches antigas desta app (as da versão 1 incluídas): outras
// páginas no mesmo domínio podem ter as suas.
const PREFIXO_CACHE = 'consulta-artigos-v';

const PAGINA = './index.html';

// Tudo o que é preciso para funcionar sem rede. Se um falhar, a instalação
// falha e é tentada outra vez mais tarde.
const PRECACHE = [
  PAGINA,
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-192-maskable.png',
  './icon-512-maskable.png',
  './fonts/schibsted-grotesk.woff2',
  './fonts/instrument-sans.woff2',
  './fonts/dm-mono.woff2',
  './qrcode.js',
  './xlsx.full.min.js',
  './zxing-browser.min.js',
  './tesseract.min.js',
  './worker.min.js',
  './tesseract-core-lstm.wasm.js',
  './tesseract-core-simd-lstm.wasm.js',
];

// Único ficheiro que vem de fora: os dados de idioma do OCR (~3 MB), na
// primeira vez que a câmara é usada. Só é aceite se o SHA-256 bater certo.
// Para obter o hash ao mudar de versão:
//   npm pack @tesseract.js-data/eng@1.0.0 && tar -xzf tesseract.js-data-eng-1.0.0.tgz
//   sha256sum package/4.0.0_best_int/eng.traineddata.gz
const HASHES_CDN = {
  '/npm/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz':
    '45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91',
};

async function sha256Hex(buffer) {
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // 'no-cache': confirma cada ficheiro com o servidor, para nunca guardar
    // na versão nova uma cópia velha que o browser ainda tivesse.
    await cache.addAll(PRECACHE.map(url => new Request(url, { cache: 'no-cache' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(nomes
      .filter(nome => nome.startsWith(PREFIXO_CACHE) && nome !== CACHE_NAME)
      .map(nome => caches.delete(nome)));
    await self.clients.claim();
  })());
});

// Da cópia local; se lá não estiver, da rede — e fica guardado.
async function servir(request) {
  const cache = await caches.open(CACHE_NAME);
  const guardado = await cache.match(request);
  if (guardado) return guardado;
  try {
    const resposta = await fetch(request);
    if (!resposta.ok) return resposta;
    const url = new URL(request.url || request, self.location);
    const hashEsperado = url.hostname === 'cdn.jsdelivr.net' ? HASHES_CDN[url.pathname] : undefined;
    if (hashEsperado && await sha256Hex(await resposta.clone().arrayBuffer()) !== hashEsperado) return Response.error();
    await cache.put(request, resposta.clone());
    return resposta;
  } catch (err) {
    return Response.error();
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  if (request.mode !== 'navigate') {
    event.respondWith(servir(request));
    return;
  }
  // Só a própria app. Outra página desta pasta (o ficheiro único, por
  // exemplo) segue para a rede, senão abria-se sempre o index.html.
  const pasta = new URL('./', self.location).pathname;
  if (url.pathname === pasta || url.pathname === pasta + 'index.html') event.respondWith(servir(PAGINA));
});
