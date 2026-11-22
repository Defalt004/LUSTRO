export const ACTS = [
  { id: 1, from: 0, to: 0.15, legend: 'Chegou assim.' },
  { id: 2, from: 0.15, to: 0.3, legend: 'Primeiro, a gente abre tudo.' },
  { id: 3, from: 0.3, to: 0.55, legend: 'Peça por peça.' },
  { id: 4, from: 0.55, to: 0.8, legend: 'Lavagem técnica, polimento, proteção.' },
  { id: 5, from: 0.8, to: 1, legend: 'Saiu assim.' },
];

export function actState(progress) {
  const p = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  let a = ACTS[ACTS.length - 1];
  for (const act of ACTS) {
    if (p < act.to) {
      a = act;
      break;
    }
  }
  const local = Math.min(1, Math.max(0, (p - a.from) / (a.to - a.from)));
  const id = a.id;
  const open = id === 2 ? local : id === 5 ? 1 - local : id === 1 ? 0 : 1;
  const explode = id === 3 ? local : id === 4 ? 1 : id === 5 ? 1 - local : 0;
  const sweep = id === 4 ? local : id === 5 ? 1 : 0;
  const assemble = id === 5 ? local : 0;
  return { act: id, local, open, explode, sweep, assemble };
}
