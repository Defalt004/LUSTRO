import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ACTS, actState } from '../lib/acts';

const CarScene = dynamic(() => import('../car/CarScene'), { ssr: false });

export default function Hero({ tier = 'completo', onReady, onFps }) {
  const section = useRef(null);
  const progressRef = useRef(0);
  const [act, setAct] = useState(1);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        progressRef.current = self.progress;
        const current = actState(self.progress).act;
        document.body.dataset.act = String(current);
        setAct(current);
      },
    });
    document.body.dataset.act = '1';
    // Girar ou redimensionar muda a altura da seção. Guarda o progresso do início da rajada
    // e, depois que o layout assenta, volta à mesma posição proporcional.
    let pending = null;
    let snapshot = 0;
    const onResize = () => {
      if (pending === null) snapshot = progressRef.current;
      clearTimeout(pending);
      pending = setTimeout(() => {
        pending = null;
        const el = section.current;
        if (!el) return;
        ScrollTrigger.refresh();
        const distance = el.offsetHeight - window.innerHeight;
        window.scrollTo(0, el.offsetTop + snapshot * distance);
      }, 350);
    };
    window.addEventListener('orientationchange', onResize);
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(pending);
      trigger.kill();
      window.removeEventListener('orientationchange', onResize);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const goTo = (target) => {
    const el = section.current;
    const distance = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + ACTS[target - 1].from * distance + 2, behavior: 'smooth' });
  };

  return (
    <section ref={section} className="hero" id="inicio" data-hero>
      <div className="hero-stick">
        <CarScene progressRef={progressRef} tier={tier} onReady={onReady} onFps={onFps} />
        <div className="hero-ui">
          <p className="hero-legend" key={act} aria-live="polite">
            {ACTS[act - 1].legend}
          </p>
          {act === 5 && (
            <div className="hero-final">
              <p className="hero-brand">LUSTRO</p>
              <a className="hero-cta" href="#orcamento">
                Quero o meu assim
              </a>
            </div>
          )}
          <ol className="hero-acts" aria-label="Etapas da sequência">
            {ACTS.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={item.id === act ? 'step' : undefined}
                  onClick={() => goTo(item.id)}
                >
                  <span>{item.id}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
