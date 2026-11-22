import test from 'node:test';
import assert from 'node:assert/strict';
import { sweepLine, SWEEP_START, SWEEP_END } from '../src/car/dirtMaterial.js';

test('sweep 0 põe a faixa antes da frente do carro (tudo sujo)', () => {
  assert.equal(sweepLine(0), SWEEP_START);
  assert.ok(SWEEP_START > 5);
});

test('sweep 1 põe a faixa depois da traseira (tudo limpo)', () => {
  assert.equal(sweepLine(1), SWEEP_END);
  assert.ok(SWEEP_END < -5);
});

test('a faixa anda sempre da frente para a traseira, sem sair do intervalo', () => {
  let previous = sweepLine(0);
  for (let s = 0.1; s <= 1.0001; s += 0.1) {
    const z = sweepLine(s);
    assert.ok(z < previous);
    previous = z;
  }
  assert.equal(sweepLine(-3), SWEEP_START);
  assert.equal(sweepLine(9), SWEEP_END);
});
