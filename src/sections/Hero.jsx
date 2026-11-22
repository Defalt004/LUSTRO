import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ACTS, actState } from '../lib/acts';
import { scrollToImmediate } from '../lib/motion';

const CarScene = dynamic(() => import('../car/CarScene'), { ssr: false });

export const FRAMES = {
  sujo: '/frames/sujo.webp',
  explodido: '/frames/explodido.webp',
  limpo: '/frames/limpo.webp',
};

const TITLE = 'LUSTRO — o carro volta como saiu da fábrica';

// Versão sem WebGL ou com movimento reduzido: três quadros da própria cena, sem trava de rolagem.
function StaticHero() {
  const quadros = [
    { src: FRAMES.sujo, legenda: ACTS[0].legend, alt: 'BMW M4 coberto de lama e poeira, antes do serviço' },
    {
      src: FRAMES.explodido,
      legenda: ACTS[2].legend,
      alt: 'O mesmo carro desmontado em vista explodida, com o esqueleto em linhas vermelhas',
    },
    { src: FRAMES.limpo, legenda: ACTS[4].legend, alt: 'O carro montado de novo, limpo e brilhando' },
  ];
  return (
    <section className="hero-static" id="inicio" data-hero-static>
      <h1 className="hero-title" data-visible="true">
        {TITLE}
      </h1>
      <ol className="hero-static-frames">
        {quadros.map((q) => (
          <li key={q.src}>
            <img src={q.src} alt={q.alt} width="1280" height="720" loading="eager" />
            <p>{q.legenda}</p>
          </li>
        ))}
      </ol>
      <a className="hero-cta" href="#orcamento">
        Quero o meu assim
      </a>
    </section>
  );
}

// `tier` nulo = ainda decidindo (e HTML sem JavaScript): mostra só a imagem de capa.
function PinnedHero({ tier, onReady, onFps, onLost }) {
  const section = useRef(null);
  const progressRef = useRef(0);
  const [act, setAct] = useState(1);
  const [ready, setReady] = useState(false);

  // Aquece o cache com os quadros estáticos: se o WebGL cair, a troca para eles é imediata.
  useEffect(() => {
    [FRAMES.explodido, FRAMES.limpo].forEach((src) => {
      const image = new Image();
      image.src = src;
    });
  }, []);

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
    // Girar ou redimensionar a largura muda a altura da seção. Se a pessoa está DENTRO do hero,
    // guarda a posição proporcional do início da rajada e volta a ela depois que o layout assenta.
    // Fora do hero (teclado do celular, barra de endereço, janela redimensionada lendo outra seção)
    // e em mudanças só de altura não mexe na rolagem.
    let pending = null;
    let snapshot = null;
    let lastWidth = window.innerWidth;
    const onResize = () => {
      if (pending === null) {
        // O progresso guardado vem do layout antigo (o evento de resize chega depois do novo).
        const el = section.current;
        const progress = progressRef.current;
        const inside = el && progress > 0 && progress < 1 && window.scrollY <= el.offsetTop + el.offsetHeight;
        snapshot = inside ? progress : null;
      }
      clearTimeout(pending);
      pending = setTimeout(() => {
        pending = null;
        const el = section.current;
        if (!el) return;
        const widthChanged = window.innerWidth !== lastWidth;
        lastWidth = window.innerWidth;
        ScrollTrigger.refresh();
        if (snapshot === null || !widthChanged) return;
        const distance = el.offsetHeight - window.innerHeight;
        scrollToImmediate(el.offsetTop + snapshot * distance);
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

  const handleReady = () => {
    setReady(true);
    onReady?.();
  };

  return (
    <section ref={section} className="hero" id="inicio" data-hero>
      <div className="hero-stick">
        <img className="hero-poster" src={FRAMES.sujo} alt="" data-ready={ready ? '' : undefined} />
        {tier && (
          <CarScene progressRef={progressRef} tier={tier} onReady={handleReady} onFps={onFps} onLost={onLost} />
        )}
        <div className="hero-ui">
          <h1 className="hero-title" data-visible={act === 1 ? 'true' : 'false'}>
            {TITLE}
          </h1>
          <p className="hero-legend" key={act} aria-live="polite">
            {ACTS[act - 1].legend}
          </p>
          {act === 1 && <p className="hero-hint">Role para começar</p>}
          {!ready && tier && <p className="hero-loading">Carregando o carro…</p>}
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

export default function Hero({ tier = null, onReady, onFps, onLost }) {
  if (tier === 'estatico') return <StaticHero />;
  return <PinnedHero tier={tier} onReady={onReady} onFps={onFps} onLost={onLost} />;
}
