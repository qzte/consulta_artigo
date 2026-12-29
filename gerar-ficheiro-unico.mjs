#!/usr/bin/env node
// Junta a app toda num só HTML, que abre sem servidor (duplo clique):
//
//   node gerar-ficheiro-unico.mjs
//
// Escreve consulta_artigos_v<versão>.html nesta pasta e apaga o da versão
// anterior. Correr depois de qualquer alteração ao index.html ou às
// bibliotecas — "npm test" falha se ficar por fazer.

import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const PASTA = dirname(fileURLToPath(import.meta.url));
const ler = nome => readFileSync(join(PASTA, nome), 'utf8');

// Carregadas a pedido (ver carregarBiblioteca no index.html). Vão como
// text/plain, que o browser guarda sem interpretar.
const A_PEDIDO = [
  'xlsx.full.min.js', 'zxing-browser.min.js', 'tesseract.min.js', 'worker.min.js',
  'tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js',
];

export const versao = () => ler('index.html').match(/<span class="version">v([\d.]+)<\/span>/)[1];

export function gerar() {
  let html = ler('index.html');
  const trocar = (de, para) => {
    if (!html.includes(de)) throw new Error('não encontrei no index.html: ' + de);
    html = html.replaceAll(de, () => para);
  };
  const semFecho = nome => {
    const codigo = ler(nome);
    if (/<\/script/i.test(codigo)) throw new Error(nome + ' tem "</script" e não pode ir dentro do HTML');
    return codigo;
  };
  const base64 = nome => readFileSync(join(PASTA, nome)).toString('base64');

  // Fora de um servidor a app não é instalável: o manifest não serve.
  trocar('<link rel="manifest" href="./manifest.json">\n', '');
  trocar('"./icon-192.png"', `"data:image/png;base64,${base64('icon-192.png')}"`);
  for (const f of readdirSync(join(PASTA, 'fonts')).filter(f => f.endsWith('.woff2'))) {
    trocar(`"./fonts/${f}"`, `"data:font/woff2;base64,${base64('fonts/' + f)}"`);
  }
  trocar('<script src="./qrcode.js"></script>', `<script>\n${semFecho('qrcode.js')}\n</script>`);
  const libs = A_PEDIDO.map(nome => `<script type="text/plain" data-lib="${nome}">${semFecho(nome)}</script>\n`).join('');
  // Antes do código da app, que é o último <script> da página.
  const i = html.lastIndexOf('<script>');
  return html.slice(0, i) + libs + html.slice(i);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nome = `consulta_artigos_v${versao()}.html`;
  const html = gerar();
  for (const f of readdirSync(PASTA)) if (/^consulta_artigos_v.*\.html$/.test(f)) rmSync(join(PASTA, f));
  writeFileSync(join(PASTA, nome), html);
  console.log(`${nome}: ${(Buffer.byteLength(html) / 1e6).toFixed(1)} MB`);
}
