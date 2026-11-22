import { useEffect, useState } from 'react';
import { reduceMotion } from '../lib/motion';

const MAX_MS = 1500;
const COUNT_MS = 900;

// Abertura: contador amarelo e linha vermelha (conta-giros). Dura no máximo ~1,5 s e cobre só as
// fontes e a imagem de capa; depois a cortina sobe. Com movimento reduzido nem aparece.
export default function Intro({ posterSrc, onDone }) {
  const [value, setValue] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (reduceMotion()) {
      setGone(true);
      onDone?.();
      return undefined;
    }
    let raf = 0;
    let ready = false;
    let finished = false;
    const start = performance.now();
    const image = new Image();
    const mark = () => {
      ready = true;
    };
    image.onload = mark;
    image.onerror = mark;
    image.src = posterSrc;
    Promise.resolve(document.fonts?.ready).then(() => {
      if (image.complete) mark();
    });

    const finish = () => {
      if (finished) return;
      finished = true;
      setValue(100);
      setLeaving(true);
      onDone?.();
      setTimeout(() => setGone(true), 650);
    };
    const tick = (now) => {
      const elapsed = now - start;
      setValue(Math.round(Math.min(1, elapsed / COUNT_MS) * (ready ? 100 : 92)));
      if ((ready && elapsed >= COUNT_MS) || elapsed >= MAX_MS) finish();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [posterSrc, onDone]);

  if (gone) return null;
  return (
    <div className="intro" data-intro data-leaving={leaving ? '' : undefined} aria-hidden="true">
      <p className="intro-count">{String(value).padStart(3, '0')}</p>
      <div className="intro-bar">
        <span style={{ transform: `scaleX(${value / 100})` }} />
      </div>
      <p className="intro-brand">LUSTRO</p>
    </div>
  );
}
