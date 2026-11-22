import * as THREE from 'three';
import { PARTS, resolveParts } from './explode.config.js';

const AXES = {
  x: new THREE.Vector3(1, 0, 0),
  y: new THREE.Vector3(0, 1, 0),
  z: new THREE.Vector3(0, 0, 1),
};

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (t) => t * t * (3 - 2 * t);

// Guarda só as matrizes de partida de cada peça (uma vez). `apply` depende só do estado recebido.
export function createRig(root, parts = PARTS) {
  root.updateMatrixWorld(true);
  const nodes = new Map();
  root.traverse((object) => {
    if (object.name && !nodes.has(object.name)) nodes.set(object.name, object);
  });

  // O GLTFLoader troca espaços por `_` nos nomes dos nós: procura pelo nome já saneado.
  const sanitized = Object.fromEntries(
    Object.entries(parts).map(([name, part]) => [THREE.PropertyBinding.sanitizeNodeName(name), part]),
  );
  const { found, missing } = resolveParts([...nodes.keys()], sanitized);
  const required = missing.filter((name) => !sanitized[name].optional);
  if (required.length) console.warn('Peças do carro ausentes no modelo:', required.join(', '));

  const entries = found.map((name) => {
    const node = nodes.get(name);
    return {
      node,
      part: sanitized[name],
      base: node.matrixWorld.clone(),
      parentInverse: node.parent.matrixWorld.clone().invert(),
    };
  });

  const offset = new THREE.Matrix4();
  const toPivot = new THREE.Matrix4();
  const fromPivot = new THREE.Matrix4();
  const rotation = new THREE.Matrix4();
  const world = new THREE.Matrix4();

  function apply(state) {
    for (const { node, part, base, parentInverse } of entries) {
      const phase = smooth(clamp01((state.explode - part.delay) / (1 - part.delay)));
      offset.makeTranslation(part.offset[0] * phase, part.offset[1] * phase, part.offset[2] * phase);
      world.copy(base);
      if (part.hinge) {
        const { axis, angle, pivot } = part.hinge;
        toPivot.makeTranslation(-pivot[0], -pivot[1], -pivot[2]);
        fromPivot.makeTranslation(pivot[0], pivot[1], pivot[2]);
        rotation.makeRotationAxis(AXES[axis], angle * state.open);
        world.premultiply(toPivot).premultiply(rotation).premultiply(fromPivot);
      }
      world.premultiply(offset).premultiply(parentInverse);
      world.decompose(node.position, node.quaternion, node.scale);
    }
  }

  return { found, missing, apply };
}
