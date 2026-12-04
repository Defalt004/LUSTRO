import { reduceMotion } from './motion';

export const TIERS = ['completo', 'leve', 'estatico'];
export const MOBILE_HERO_QUERY = '(max-width: 767px), (max-width: 1024px) and (pointer: coarse)';

function hasWebgl() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

// Capacidades do aparelho; `fps` entra depois, medido pela cena nos 2 primeiros segundos.
export function detectEnv() {
  return {
    webgl: hasWebgl(),
    reduceMotion: reduceMotion(),
    cores: navigator.hardwareConcurrency,
    memory: navigator.deviceMemory,
  };
}

// `?tier=completo|leve|estatico` força o nível (QA e testes: o WebGL por software mede poucos fps).
export function forcedTier() {
  const value = new URLSearchParams(window.location.search).get('tier');
  return TIERS.includes(value) ? value : null;
}
