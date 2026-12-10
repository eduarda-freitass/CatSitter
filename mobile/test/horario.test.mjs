import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizarHorario } from '../src/utils/validacao.ts';

const casos = (lista) => {
  for (const [entrada, esperado] of lista) {
    test(`"${entrada}" vira ${esperado}`, () => {
      assert.equal(normalizarHorario(entrada), esperado);
    });
  }
};

describe('horário digitado sem dois-pontos', () => {
  casos([
    ['745', '07:45'],
    ['0745', '07:45'],
    ['1959', '19:59'],
    ['930', '09:30'],
  ]);
});

describe('horário digitado com dois-pontos', () => {
  casos([
    ['7:45', '07:45'],
    ['07:45', '07:45'],
    ['19:59', '19:59'],
  ]);
});

describe('limites do dia', () => {
  casos([
    ['000', '00:00'],
    ['00:00', '00:00'],
    ['059', '00:59'],
    ['2300', '23:00'],
    ['2359', '23:59'],
    [' 1830 ', '18:30'],
  ]);
});

describe('horários recusados', () => {
  const invalidos = [
    '', '   ', '7', '19', '2400', '24:00', '2500', '1260', '960', '99:99',
    '12345', '7:5', '19:', ':45', '19::59', '19.59', '19h59', '-745', '+745', 'ab', 'tarde', '19 59',
  ];
  for (const entrada of invalidos) {
    test(`"${entrada}"`, () => assert.equal(normalizarHorario(entrada), null));
  }
});

test('todos os 1440 minutos do dia são aceitos, com e sem dois-pontos', () => {
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m++) {
      const hh = String(h).padStart(2, '0');
      const mm = String(m).padStart(2, '0');
      const esperado = `${hh}:${mm}`;
      for (const entrada of [esperado, `${hh}${mm}`, `${h}${mm}`, `${h}:${mm}`]) {
        assert.equal(normalizarHorario(entrada), esperado, entrada);
      }
    }
  }
});
