export function pickTier(env) {
  const { webgl, reduceMotion, cores, memory, fps } = env || {};
  if (!webgl || reduceMotion) return 'estatico';
  if (typeof fps === 'number' && fps < 24) return 'estatico';
  const fraco =
    (typeof cores === 'number' && cores <= 4) ||
    (typeof memory === 'number' && memory <= 4) ||
    (typeof fps === 'number' && fps < 40);
  return fraco ? 'leve' : 'completo';
}
