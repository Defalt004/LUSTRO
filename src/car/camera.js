// Câmera em função só do estado: gira ~60° ao abrir e recua e sobe ao explodir.
export const BASE_POSITION = [5.5, 1.7, 6.8];
export const BASE_TARGET = [0, 0.75, 0];

const smooth = (t) => t * t * (3 - 2 * t);
const TURN = 1.05; // rad, ~60°

// `aspect` = largura/altura da tela: em pé (celular) a câmera recua para o carro caber, até 2,6x.
export function cameraFor({ open, explode }, aspect = 1.6) {
  const theta = TURN * smooth(open);
  const fit = Math.min(2.6, Math.max(1, 1.5 / aspect));
  const grow = fit * (1 + 0.8 * smooth(explode));
  const [bx, by, bz] = BASE_POSITION;
  const x = (bx * Math.cos(theta) + bz * Math.sin(theta)) * grow;
  const z = (-bx * Math.sin(theta) + bz * Math.cos(theta)) * grow;
  const y = by + 1.5 * smooth(explode);
  return {
    position: [x, y, z],
    target: [BASE_TARGET[0], BASE_TARGET[1] + 0.35 * smooth(explode), BASE_TARGET[2]],
  };
}
