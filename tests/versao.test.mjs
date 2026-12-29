// Coerência de uma versão publicada: versões, bibliotecas, ficheiro único.
//
// O caso mais caro é o CACHE_NAME: se ficar para trás, quem já tem a app
// instalada nunca recebe a versão nova.

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregarDoIndex } from './harness.mjs';
import { gerar, versao } from '../gerar-ficheiro-unico.mjs';

const pasta = fileURLToPath(new URL('../', import.meta.url));
const index = readFileSync(pasta + 'index.html', 'utf8');
const sw = readFileSync(pasta + 'sw.js', 'utf8');
const V = versao();

test('todos os sítios com a versão dizem o mesmo', () => {
  assert.ok(index.includes(`  Consulta de Artigos — v${V}\n`), 'cabeçalho');
  assert.ok(index.includes(`  v${V} (atual)\n`), 'changelog');
  assert.ok(index.includes(`<title>Consulta de Artigos — v${V}</title>`), 'title');
  assert.ok(index.includes(`content="Consulta de Artigos v${V} —`), 'meta description');
  assert.ok(sw.includes(`const CACHE_NAME = 'consulta-artigos-v${V}';`),
    'CACHE_NAME do sw.js — sem isto quem já usa a app não recebe a versão nova');
  assert.equal(JSON.parse(readFileSync(pasta + 'package.json', 'utf8')).version, V, 'package.json');
});

test('o ficheiro único existe e está actualizado', () => {
  const copias = readdirSync(pasta).filter(f => /^consulta_artigos_v.*\.html$/.test(f));
  assert.deepEqual(copias, [`consulta_artigos_v${V}.html`]);
  assert.ok(readFileSync(pasta + copias[0], 'utf8') === gerar(),
    'desactualizado — corre "node gerar-ficheiro-unico.mjs"');
});

test('todos os ficheiros da app estão no precache do sw.js', () => {
  const faltam = readdirSync(pasta)
    .filter(f => /\.(js|png)$/.test(f) && f !== 'sw.js')
    .concat(readdirSync(pasta + 'fonts').filter(f => f.endsWith('.woff2')).map(f => 'fonts/' + f))
    .filter(f => !sw.includes(`'./${f}'`));
  assert.deepEqual(faltam, []);
});

test('o index.html continua leve e sem scripts de outro domínio', () => {
  assert.ok(index.length < 400_000, 'alguma biblioteca voltou a ir dentro do HTML?');
  assert.deepEqual(index.match(/<script[^>]+src="(?!\.\/)[^"]*"/g) || [], []);
});

test('um preço médio de 0 aparece como 0,00 € e um vazio como —', () => {
  const lerPreco = valor => {
    const ctx = carregarDoIndex(['col', 'v', 'n', 'processArmFile', 'formatarPreco']);
    globalThis.armMap = {};
    globalThis.aplicarDados = () => {};
    ctx.processArmFile(['Código Artigo', 'Preço Médio Artigo'], [['1', valor]], 'x');
    const preco = ctx.formatarPreco(globalThis.armMap['1'].precoMedio);
    delete globalThis.armMap;
    delete globalThis.aplicarDados;
    return preco;
  };
  assert.equal(lerPreco(0), '0,00 €');
  assert.equal(lerPreco(12.5), '12,50 €');
  assert.equal(lerPreco(''), '—');
  assert.equal(lerPreco(' '), '—');
});

test('o nome no iPhone é o mesmo do manifest', () => {
  // O iPhone usa a meta tag, o Android o manifest.
  const { short_name } = JSON.parse(readFileSync(pasta + 'manifest.json', 'utf8'));
  assert.ok(index.includes(`<meta name="apple-mobile-web-app-title" content="${short_name}">`));
});

test('as licenças das bibliotecas acompanham os ficheiros', () => {
  for (const f of ['tesseract.js-LICENSE.md', 'zxing-browser-LICENSE.txt',
                   'tesseract.min.js.LICENSE.txt', 'worker.min.js.LICENSE.txt',
                   'fonts/schibsted-grotesk-OFL.txt', 'fonts/instrument-sans-OFL.txt', 'fonts/dm-mono-OFL.txt']) {
    assert.ok(existsSync(pasta + f), `falta ${f}`);
  }
});

test('o endereço antigo /v2/ continua a encaminhar para a app', () => {
  assert.match(readFileSync(pasta + 'v2/index.html', 'utf8'), /url=\.\.\/"/);
  assert.match(readFileSync(pasta + 'v2/sw.js', 'utf8'), /Response\.redirect\(new URL\('\.\.\/'/);
});
