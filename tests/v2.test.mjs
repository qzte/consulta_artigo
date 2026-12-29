// Versão 2 (pasta v2/): corre sobre ela os mesmos testes de funções da
// versão 1 e verifica o que é próprio dela.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gerar, versao } from '../v2/gerar-ficheiro-unico.mjs';

// Antes dos import() seguintes: o harness lê isto ao ser carregado.
process.env.APP = 'v2';
for (const nome of ['ocr-helpers', 'caixas-por-servico', 'etiqueta', 'sort-supermercados',
                    'destaque-servico', 'cabecalhos', 'hash-bibliotecas', 'sem-innerHTML-direto']) {
  await import(`./${nome}.test.mjs`);
}
const { carregarDoIndex } = await import('./harness.mjs');

const pasta = fileURLToPath(new URL('../v2/', import.meta.url));
const index = readFileSync(pasta + 'index.html', 'utf8');
const sw = readFileSync(pasta + 'sw.js', 'utf8');
const V = versao();

test('v2: todos os sítios com a versão dizem o mesmo', () => {
  assert.ok(index.includes(`  Consulta de Artigos — v${V}\n`), 'cabeçalho');
  assert.ok(index.includes(`  v${V} (atual)\n`), 'changelog');
  assert.ok(index.includes(`<title>Consulta de Artigos — v${V}</title>`), 'title');
  assert.ok(index.includes(`content="Consulta de Artigos v${V} —`), 'meta description');
  assert.ok(sw.includes(`const CACHE_NAME = 'consulta-artigos-v${V}';`),
    'CACHE_NAME do sw.js — sem isto quem já usa a app não recebe a versão nova');
});

test('v2: o ficheiro único existe e está actualizado', () => {
  const copias = readdirSync(pasta).filter(f => /^consulta_artigos_v.*\.html$/.test(f));
  assert.deepEqual(copias, [`consulta_artigos_v${V}.html`]);
  assert.ok(readFileSync(pasta + copias[0], 'utf8') === gerar(),
    'desactualizado — corre "node v2/gerar-ficheiro-unico.mjs"');
});

test('v2: todos os ficheiros da app estão no precache do sw.js', () => {
  const faltam = readdirSync(pasta)
    .filter(f => /\.(js|png)$/.test(f) && f !== 'sw.js')
    .filter(f => !sw.includes(`'./${f}'`));
  assert.deepEqual(faltam, []);
});

test('v2: o index.html continua leve e sem scripts de outro domínio', () => {
  assert.ok(index.length < 400_000, 'alguma biblioteca voltou a ir dentro do HTML?');
  assert.deepEqual(index.match(/<script[^>]+src="(?!\.\/)[^"]*"/g) || [], []);
});

test('v2: um preço médio de 0 aparece como 0,00 € e um vazio como —', () => {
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

test('v2: o nome no iPhone é o mesmo do manifest', () => {
  // O iPhone usa a meta tag, o Android o manifest.
  const { short_name } = JSON.parse(readFileSync(pasta + 'manifest.json', 'utf8'));
  assert.ok(index.includes(`<meta name="apple-mobile-web-app-title" content="${short_name}">`));
});
