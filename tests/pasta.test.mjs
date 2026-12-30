// Escolha automática dos ficheiros de uma pasta.

import test from 'node:test';
import assert from 'node:assert/strict';
import { carregarDoIndex } from './harness.mjs';

const { escolherExcel, assinaturaPasta, linhaCabecalho, tipoDoCabecalho } = carregarDoIndex([
  'col', 'COLUNAS_OBRIGATORIAS', 'NOME_TIPO', 'validarCabecalho',
  'escolherExcel', 'assinaturaPasta', 'linhaCabecalho', 'tipoDoCabecalho',
]);

const f = (name, lastModified = 1, size = 1) => ({ name, lastModified, size });

test('escolherExcel() fica com os .xlsx, do mais recente para o mais antigo', () => {
  const lista = [f('a.xlsx', 1), f('b.XLSX', 3), f('~$b.xlsx', 9), f('._a.xlsx', 9), f('notas.pdf', 9), f('c.xlsx', 2)];
  assert.deepEqual(escolherExcel(lista).map(x => x.name), ['b.XLSX', 'c.xlsx', 'a.xlsx']);
});

test('assinaturaPasta() muda com um ficheiro novo ou alterado, e não com a ordem', () => {
  const base = assinaturaPasta([f('a.xlsx'), f('b.xlsx')]);
  assert.equal(assinaturaPasta([f('b.xlsx'), f('a.xlsx')]), base);
  assert.notEqual(assinaturaPasta([f('a.xlsx', 2), f('b.xlsx')]), base);
  assert.notEqual(assinaturaPasta([f('a.xlsx')]), base);
});

test('tipoDoCabecalho() reconhece cada ficheiro pelas colunas', () => {
  const sup = ['Código Artigo', 'Artigo', 'Supermercado'];
  const arm = ['Código Artigo', 'Artigo', 'Descrição Armazém'];
  assert.equal(tipoDoCabecalho(sup), 'super');
  assert.equal(tipoDoCabecalho(arm), 'arm');
  assert.equal(tipoDoCabecalho(arm, 'super'), 'arm', 'escolhido no sítio errado');
  assert.equal(tipoDoCabecalho([...sup, 'Armazém'], 'arm'), 'arm', 'serve para os dois: vale o pedido');
  assert.equal(tipoDoCabecalho(['Data', 'Total']), undefined);
});

test('linhaCabecalho() salta as linhas de título', () => {
  assert.equal(linhaCabecalho([['Relatório', ''], ['Código', 'Artigo', 'Zona', 'Local']]), 1);
  assert.equal(linhaCabecalho([['x']]), -1);
});
