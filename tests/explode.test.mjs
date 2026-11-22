import test from 'node:test';
import assert from 'node:assert/strict';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { fileURLToPath } from 'node:url';
import { PARTS, resolveParts } from '../src/car/explode.config.js';

test('resolveParts lista peças ausentes sem lançar erro', () => {
  const parts = {
    Door_L: { offset: [1, 0, 0], delay: 0 },
    Hood: { offset: [0, 1, 0], delay: 0.1 },
    Trunk: { offset: [0, 1, 0], delay: 0.2 },
  };
  const result = resolveParts(['Door_L', 'Hood'], parts);
  assert.deepEqual(result.found, ['Door_L', 'Hood']);
  assert.deepEqual(result.missing, ['Trunk']);
});

test('toda peça obrigatória de PARTS existe no GLB real', async () => {
  await MeshoptDecoder.ready;
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  const doc = await io.read(fileURLToPath(new URL('../public/models/car.glb', import.meta.url)));
  const names = doc.getRoot().listNodes().map((n) => n.getName());
  const { missing } = resolveParts(names);
  const required = missing.filter((name) => !PARTS[name].optional);
  assert.deepEqual(required, []);
});

test('toda peça tem deslocamento de 3 números e atraso entre 0 e 0,5', () => {
  for (const [name, part] of Object.entries(PARTS)) {
    assert.equal(part.offset.length, 3, name);
    assert.ok(part.offset.every(Number.isFinite), name);
    assert.ok(part.delay >= 0 && part.delay <= 0.5, name);
  }
});
