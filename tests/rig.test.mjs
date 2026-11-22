import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createRig } from '../src/car/rig.js';

// Hierarquia parecida com a do GLB: pai com escala 0,025 e rotação, peça com posição local.
function makeCar() {
  const root = new THREE.Group();
  const holder = new THREE.Group();
  holder.scale.setScalar(0.025);
  holder.rotation.x = Math.PI / 2;
  root.add(holder);
  const door = new THREE.Object3D();
  door.name = 'Driver_Door';
  door.position.set(40, 20, 30);
  holder.add(door);
  root.updateMatrixWorld(true);
  return { root, door };
}

const parts = {
  Driver_Door: {
    offset: [2, 0, 0],
    delay: 0,
    hinge: { axis: 'y', angle: Math.PI / 2, pivot: [0, 0, 0] },
  },
  Ghost: { offset: [1, 1, 1], delay: 0, optional: true },
};

const world = (node) => node.getWorldPosition(new THREE.Vector3());

test('createRig ignora peça ausente e não lança erro', () => {
  const { root } = makeCar();
  const rig = createRig(root, parts);
  assert.deepEqual(rig.missing, ['Ghost']);
});

test('estado zero mantém a peça onde estava', () => {
  const { root, door } = makeCar();
  const before = world(door);
  const rig = createRig(root, parts);
  rig.apply({ open: 0, explode: 0 });
  assert.ok(world(door).distanceTo(before) < 1e-6);
});

test('explode=1 desloca a peça pelo offset em metros do mundo', () => {
  const { root, door } = makeCar();
  const before = world(door);
  const rig = createRig(root, parts);
  rig.apply({ open: 0, explode: 1 });
  const moved = world(door).sub(before);
  assert.ok(moved.distanceTo(new THREE.Vector3(2, 0, 0)) < 1e-6);
});

test('open=1 gira a peça em torno do pivô sem mudar a distância até ele', () => {
  const { root, door } = makeCar();
  const before = world(door);
  const pivot = new THREE.Vector3(0, 0, 0);
  const rig = createRig(root, parts);
  rig.apply({ open: 1, explode: 0 });
  const after = world(door);
  assert.ok(after.distanceTo(before) > 0.1);
  assert.ok(Math.abs(after.distanceTo(pivot) - before.distanceTo(pivot)) < 1e-6);
});

test('apply é função só do estado: mesmo estado depois de outro dá o mesmo resultado', () => {
  const { root, door } = makeCar();
  const rig = createRig(root, parts);
  rig.apply({ open: 0.6, explode: 0.4 });
  const first = world(door);
  rig.apply({ open: 1, explode: 1 });
  rig.apply({ open: 0.6, explode: 0.4 });
  assert.ok(world(door).distanceTo(first) < 1e-9);
});

test('createRig acha nó cujo nome o GLTFLoader trocou espaços por sublinhado', () => {
  const root = new THREE.Group();
  const disc = new THREE.Object3D();
  disc.name = THREE.PropertyBinding.sanitizeNodeName('brake disc');
  root.add(disc);
  root.updateMatrixWorld(true);
  const rig = createRig(root, { 'brake disc': { offset: [1, 0, 0], delay: 0 } });
  assert.deepEqual(rig.missing, []);
  rig.apply({ open: 0, explode: 1 });
  assert.ok(Math.abs(disc.position.x - 1) < 1e-6);
});
