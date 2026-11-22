import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACTS, actState } from '../src/lib/acts.js';

test('ACTS tem 5 atos contínuos', () => {
  assert.equal(ACTS.length, 5);
  assert.deepEqual(ACTS.map((a) => a.id), [1, 2, 3, 4, 5]);
  assert.equal(ACTS[0].from, 0);
  assert.equal(ACTS[4].to, 1);
  for (let i = 1; i < 5; i++) assert.equal(ACTS[i].from, ACTS[i - 1].to);
  assert.equal(ACTS[0].legend, 'Chegou assim.');
  assert.equal(ACTS[4].legend, 'Saiu assim.');
});

test('fronteiras dos atos', () => {
  assert.equal(actState(0).act, 1);
  assert.equal(actState(0.149).act, 1);
  assert.equal(actState(0.15).act, 2);
  assert.equal(actState(0.3).act, 3);
  assert.equal(actState(0.55).act, 4);
  assert.equal(actState(0.8).act, 5);
  assert.equal(actState(1).act, 5);
});

test('estado em 0 e em 1', () => {
  assert.deepEqual(
    { ...actState(0) },
    { act: 1, local: 0, open: 0, explode: 0, sweep: 0, assemble: 0 }
  );
  const e = actState(1);
  assert.equal(e.act, 5);
  assert.equal(e.assemble, 1);
  assert.equal(e.open, 0);
  assert.equal(e.explode, 0);
  assert.equal(e.sweep, 1);
  assert.equal(e.local, 1);
});

test('progress fora de [0,1] é limitado', () => {
  assert.deepEqual(actState(-1), actState(0));
  assert.deepEqual(actState(2), actState(1));
});

test('determinismo', () => {
  const antes = actState(0.7);
  actState(0.2);
  assert.deepEqual(actState(0.7), antes);
});

function sample(from, to, n = 50) {
  const out = [];
  for (let i = 0; i <= n; i++) out.push(from + ((to - from) * i) / n);
  return out;
}
function nonDecreasing(vals) {
  for (let i = 1; i < vals.length; i++) assert.ok(vals[i] >= vals[i - 1] - 1e-12);
}
function nonIncreasing(vals) {
  for (let i = 1; i < vals.length; i++) assert.ok(vals[i] <= vals[i - 1] + 1e-12);
}

test('open sobe no ato 2, fica 1 nos atos 3-4 e cai no 5', () => {
  nonDecreasing(sample(0.15, 0.2999).map((p) => actState(p).open));
  assert.equal(actState(0.4).open, 1);
  assert.equal(actState(0.7).open, 1);
  nonIncreasing(sample(0.8, 1).map((p) => actState(p).open));
  assert.equal(actState(0.1).open, 0);
});

test('explode sobe no ato 3, fica 1 no 4 e cai no 5', () => {
  nonDecreasing(sample(0.3, 0.5499).map((p) => actState(p).explode));
  assert.equal(actState(0.7).explode, 1);
  nonIncreasing(sample(0.8, 1).map((p) => actState(p).explode));
  assert.equal(actState(0.2).explode, 0);
});

test('sweep sobe só no ato 4', () => {
  assert.equal(actState(0.5).sweep, 0);
  nonDecreasing(sample(0.55, 0.7999).map((p) => actState(p).sweep));
  assert.equal(actState(0.9).sweep, 1);
});

test('assemble sobe só no ato 5', () => {
  assert.equal(actState(0.7).assemble, 0);
  nonDecreasing(sample(0.8, 1).map((p) => actState(p).assemble));
});
