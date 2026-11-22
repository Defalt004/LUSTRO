import test from 'node:test';
import assert from 'node:assert/strict';
import { cameraFor, BASE_POSITION } from '../src/car/camera.js';

const radius = (p) => Math.hypot(p[0], p[2]);
const angle = (p) => Math.atan2(p[0], p[2]);

test('estado zero devolve a posição base', () => {
  const { position } = cameraFor({ open: 0, explode: 0 });
  assert.deepEqual(position, BASE_POSITION);
});

test('abrir gira a câmera uns 60° mantendo o raio horizontal', () => {
  const base = cameraFor({ open: 0, explode: 0 }).position;
  const { position } = cameraFor({ open: 1, explode: 0 });
  assert.ok(Math.abs(radius(position) - radius(base)) < 1e-9);
  const turned = Math.abs(angle(base) - angle(position));
  assert.ok(turned > 0.95 && turned < 1.15, `girou ${turned} rad`);
});

test('explodir afasta e sobe a câmera e o alvo', () => {
  const a = cameraFor({ open: 1, explode: 0 });
  const b = cameraFor({ open: 1, explode: 1 });
  assert.ok(radius(b.position) > radius(a.position) * 1.5);
  assert.ok(b.position[1] > a.position[1]);
  assert.ok(b.target[1] > a.target[1]);
});

test('voltar ao estado inicial restaura a câmera (montagem final)', () => {
  const start = cameraFor({ open: 0, explode: 0 });
  const end = cameraFor({ open: 0, explode: 0 });
  assert.deepEqual(end, start);
});

test('tela estreita (celular em pé) afasta a câmera, com teto, e tela larga não muda nada', () => {
  const wide = cameraFor({ open: 0, explode: 0 }, 1.6).position;
  assert.deepEqual(wide, BASE_POSITION);
  const phone = cameraFor({ open: 0, explode: 0 }, 0.46).position;
  const ratio = radius(phone) / radius(BASE_POSITION);
  assert.ok(ratio > 2.3 && ratio <= 2.6001, `fator ${ratio}`);
  const tiny = cameraFor({ open: 0, explode: 0 }, 0.1).position;
  assert.ok(radius(tiny) / radius(BASE_POSITION) <= 2.6001);
});
