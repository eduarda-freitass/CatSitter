import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { esperaParaConcluir } from '../src/utils/data.ts';

const visita = { dataVisita: '2026-12-11', horario: '07:45', duracao: 30 };
const em = (texto) => new Date(texto);

describe('liberação de Concluir visita', () => {
  test('travado antes de começar', () => {
    assert.equal(esperaParaConcluir(visita, em('2026-12-10T21:00:00')), '11 dez às 08:15');
  });
  test('travado durante a visita', () => {
    assert.notEqual(esperaParaConcluir(visita, em('2026-12-11T08:14:59')), null);
  });
  test('liberado em início + duração', () => {
    assert.equal(esperaParaConcluir(visita, em('2026-12-11T08:15:00')), null);
  });
  test('visita que atravessa a meia-noite libera no dia seguinte', () => {
    const tarde = { dataVisita: '2026-12-31', horario: '23:30', duracao: 60 };
    assert.equal(esperaParaConcluir(tarde, em('2026-12-31T23:59:00')), '1 jan às 00:30');
  });
});
