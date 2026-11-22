// Tabela da vista explodida. Nomes = nós do GLB (public/models/car.glb).
// Unidades: metros, espaço do mundo do carro. +X esquerda, +Y cima, +Z frente.
// offset: deslocamento final da peça no ato 3. delay: 0–0,5, escalona a saída.
// hinge: abertura no ato 2 (rotação de `angle` radianos em torno de `axis`, passando por `pivot`).
// optional: peça pode faltar sem erro (resolveParts só avisa).
// Sinais e pivôs das dobradiças vêm da geometria, não foram vistos na tela: ajustar visualmente.

const wheel = (nodes, side, front, delay) =>
  Object.fromEntries(
    nodes.map((name, i) => [name, { offset: [side * 1.1, 0, front * 0.4], delay: delay + i * 0.01 }]),
  );

export const PARTS = {
  Driver_Door: {
    offset: [1.9, 0.1, 0.2],
    delay: 0.05,
    hinge: { axis: 'y', angle: -1.1, pivot: [1.0, 0.9, 1.23] },
  },
  Passenger_Door: {
    offset: [-1.9, 0.1, 0.2],
    delay: 0.05,
    hinge: { axis: 'y', angle: 1.1, pivot: [-1.0, 0.9, 1.23] },
  },
  Hood: {
    offset: [0, 1.6, 0.8],
    delay: 0.1,
    hinge: { axis: 'x', angle: -0.9, pivot: [0, 1.3, 1.14] },
  },
  Trunk: {
    offset: [0, 1.5, -0.9],
    delay: 0.1,
    hinge: { axis: 'x', angle: 0.9, pivot: [0, 1.4, -2.2] },
  },
  Bumper_Front: { offset: [0, -0.1, 1.8], delay: 0.15 },
  Bumper_Rear: { offset: [0, -0.1, -1.8], delay: 0.15 },
  ...wheel(['Rim', 'tire07', 'tire06', 'brake disc', 'Brake'], 1, 1, 0.2),
  ...wheel(['Rim001', 'tire009', 'tire008', 'brake disc001', 'Brake001'], 1, -1, 0.2),
  ...wheel(['Rim002', 'tire013', 'tire012', 'brake disc002', 'Brake002'], -1, 1, 0.2),
  ...wheel(['Rim003', 'tire011', 'tire010', 'brake disc003', 'Brake003'], -1, -1, 0.2),
  headlight: { offset: [0, 0.2, 1.2], delay: 0.25, optional: true },
  grilles: { offset: [0, 0, 1.4], delay: 0.25, optional: true },
  tail: { offset: [0, 0.2, -1.2], delay: 0.25, optional: true },
  spoiler: { offset: [0, 0.6, -1.0], delay: 0.3, optional: true },
  skirt: { offset: [0, -0.5, 0], delay: 0.3, optional: true },
  glass: { offset: [0, 0.9, 0], delay: 0.35, optional: true },
  rooffin: { offset: [0, 1.0, 0], delay: 0.35, optional: true },
};

export function resolveParts(sceneNodeNames, parts = PARTS) {
  const present = new Set(sceneNodeNames);
  const found = [];
  const missing = [];
  for (const name of Object.keys(parts)) (present.has(name) ? found : missing).push(name);
  return { found, missing };
}
