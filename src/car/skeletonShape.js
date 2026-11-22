// Esqueleto procedural em linhas (o modelo não traz chassi nem motor). Metros, mundo do carro:
// +X esquerda, +Y cima, +Z frente; rodas em z = 2,13 e -1,79, y = 0,47, x = ±1,12.
const mirror = ([x, y, z]) => [-x, y, z];

function symmetric(list, a, b) {
  list.push([a, b]);
  if (a[0] !== 0 || b[0] !== 0) list.push([mirror(a), mirror(b)]);
}

function box(list, [cx, cy, cz], [w, h, d]) {
  const [x0, x1, y0, y1, z0, z1] = [cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2, cz - d / 2, cz + d / 2];
  const c = [
    [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1],
    [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1],
  ];
  for (let i = 0; i < 4; i += 1) {
    list.push([c[i], c[(i + 1) % 4]]);
    list.push([c[4 + i], c[4 + ((i + 1) % 4)]]);
    list.push([c[i], c[4 + i]]);
  }
}

export function chassisSegments() {
  const s = [];
  symmetric(s, [0.62, 0.42, -3.0], [0.62, 0.42, 3.0]);
  symmetric(s, [0.95, 0.55, -2.6], [0.95, 0.55, 2.7]);
  for (const z of [-2.6, -1.8, -0.9, 0, 0.9, 1.8, 2.6]) s.push([[-0.95, 0.5, z], [0.95, 0.5, z]]);
  for (const z of [2.13, -1.79]) {
    s.push([[-1.12, 0.47, z], [1.12, 0.47, z]]);
    symmetric(s, [0.62, 0.45, z], [1.12, 0.47, z]);
  }
  symmetric(s, [0.8, 0.55, 1.25], [0.72, 1.38, 0.45]);
  symmetric(s, [0.72, 1.38, 0.45], [0.7, 1.4, -1.7]);
  symmetric(s, [0.7, 1.4, -1.7], [0.85, 0.6, -2.1]);
  symmetric(s, [0.78, 0.55, -0.2], [0.72, 1.38, -0.2]);
  symmetric(s, [0.9, 0.5, 1.2], [0.9, 0.5, -2.0]);
  return s;
}

export function interiorSegments() {
  const s = [];
  box(s, [0, 0.85, 2.05], [0.8, 0.55, 0.9]);
  box(s, [0.38, 0.62, 0.25], [0.5, 0.55, 0.55]);
  box(s, [-0.38, 0.62, 0.25], [0.5, 0.55, 0.55]);
  box(s, [0, 0.62, -0.75], [1.1, 0.5, 0.5]);
  return s;
}
