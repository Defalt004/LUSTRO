import { useEffect, useRef } from 'react';
import { services } from '../content';
import { reduceMotion } from '../lib/motion';

const BASE = 60; // px/s parado
const nomes = [...services, ...services].map((s, i) => ({ key: `${s.id}-${i}`, titulo: s.titulo }));

function Grupo({ oculto }) {
  return (
    <ul className="marquee-grupo" aria-hidden={oculto ? 'true' : undefined}>
      {nomes.map((n) => (
        <li key={n.key}>
          {n.titulo}
          <span className="marquee-sep" aria-hidden="true">
            /
          </span>
        </li>
      ))}
    </ul>
  );
}

// Faixa contínua com os serviços. Acelera com a velocidade da rolagem (calculada por rAF).
export default function Marquee() {
  const raiz = useRef(null);
  const trilho = useRef(null);

  useEffect(() => {
    if (reduceMotion()) return undefined;
    const el = trilho.current;
    let x = 0;
    let last = performance.now();
    let lastY = window.scrollY;
    let vel = 0;
    let visivel = true;
    let raf = 0;
    let metade = el.scrollWidth / 2;
    const medir = () => {
      metade = el.scrollWidth / 2;
    };
    const tick = (now) => {
      raf = 0;
      if (!visivel) return;
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      const y = window.scrollY;
      const inst = Math.abs(y - lastY) / Math.max(dt, 0.001);
      lastY = y;
      vel += (inst - vel) * 0.1;
      const v = BASE + Math.min(vel, 4000) * 0.18;
      x = (x - v * dt) % (metade || 1);
      el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      if (visivel && !raf) {
        last = performance.now();
        lastY = window.scrollY;
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(raiz.current);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null;
    if (ro) ro.observe(el);
    window.addEventListener('resize', medir);
    raf = requestAnimationFrame(tick);
    return () => {
      io.disconnect();
      if (ro) ro.disconnect();
      window.removeEventListener('resize', medir);
      cancelAnimationFrame(raf);
      el.style.transform = '';
    };
  }, []);

  return (
    <section ref={raiz} className="marquee" aria-hidden="true">
      <div ref={trilho} className="marquee-trilho">
        <Grupo />
        <Grupo oculto />
      </div>
    </section>
  );
}
