import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { formatarTelefone } from '../src/utils/validacao.ts';
import { jaComecou } from '../src/utils/data.ts';

describe('telefone formatado', () => {
  test('celular', () => assert.equal(formatarTelefone('88999990001'), '(88) 99999-0001'));
  test('fixo', () => assert.equal(formatarTelefone('8833334444'), '(88) 3333-4444'));
  test('já formatado não muda', () => assert.equal(formatarTelefone('(88) 99999-0001'), '(88) 99999-0001'));
  test('incompleto', () => assert.equal(formatarTelefone('889'), '(88) 9'));
  test('vazio', () => assert.equal(formatarTelefone(''), ''));
});

describe('visita no passado', () => {
  const visita = { dataVisita: '2026-12-10', horario: '10:00' };
  test('antes do horário', () => assert.equal(jaComecou(visita, new Date('2026-12-10T09:59:00')), false));
  test('no horário', () => assert.equal(jaComecou(visita, new Date('2026-12-10T10:00:00')), true));
});
