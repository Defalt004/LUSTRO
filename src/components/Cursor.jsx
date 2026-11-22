import { useEffect, useRef, useState } from 'react';
import { finePointer, reduceMotion } from '../lib/motion';

// Anel amarelo que segue o mouse. Só com ponteiro fino e sem movimento reduzido.
export default function Cursor() {
  const [ativo, setAtivo] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    setAtivo(finePointer() && !reduceMotion());
  }, []);

  useEffect(() => {
    if (!ativo) return undefined;
    const el = ref.current;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;
    let visivel = false;
    const loop = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      raf = Math.abs(tx - x) > 0.1 || Math.abs(ty - y) > 0.1 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!visivel) {
        visivel = true;
        x = tx;
        y = ty;
        el.classList.add('is-visivel');
      }
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const over = (e) => {
      const alvo = e.target && e.target.closest ? e.target.closest('a, button') : null;
      el.classList.toggle('is-grande', !!alvo);
    };
    const sair = () => {
      visivel = false;
      el.classList.remove('is-visivel');
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', over, { passive: true });
    document.documentElement.addEventListener('pointerleave', sair);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', sair);
      cancelAnimationFrame(raf);
    };
  }, [ativo]);

  if (!ativo) return null;
  return (
    <div ref={ref} className="cursor" aria-hidden="true">
      <span className="cursor-anel" />
    </div>
  );
}
