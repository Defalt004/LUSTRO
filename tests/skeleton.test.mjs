import test from 'node:test';
import assert from 'node:assert/strict';
import { chassisSegments, interiorSegments } from '../src/car/skeletonShape.js';

// Segmentos são pares de pontos [x,y,z] em metros no mundo (carro: x ±1,35, y 0..1,5, z -3,4..3,4).
const inside = (p) =>
  Math.abs(p[0]) <= 1.35 && p[1] >= 0 && p[1] <= 1.5 && p[2] >= -3.4 && p[2] <= 3.4 && p.every(Number.isFinite);

test('chassi tem segmentos e todos ficam dentro do volume do carro', () => {
  const segments = chassisSegments();
  assert.ok(segments.length >= 20);
  for (const [a, b] of segments) assert.ok(inside(a) && inside(b), JSON.stringify([a, b]));
});

test('interior (motor e bancos) fica dentro do volume do carro', () => {
  const segments = interiorSegments();
  assert.ok(segments.length >= 24);
  for (const [a, b] of segments) assert.ok(inside(a) && inside(b), JSON.stringify([a, b]));
});

test('o chassi é simétrico em x (cada segmento tem espelho)', () => {
  const key = ([a, b]) => JSON.stringify([a, b].map((p) => p.map((v) => +v.toFixed(3))).sort());
  const set = new Set(chassisSegments().map(key));
  for (const [a, b] of chassisSegments()) {
    const mirror = [[-a[0], a[1], a[2]], [-b[0], b[1], b[2]]];
    assert.ok(set.has(key(mirror)), `sem espelho para ${JSON.stringify([a, b])}`);
  }
});
