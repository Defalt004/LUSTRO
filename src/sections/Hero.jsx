import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { ACTS, actState } from '../lib/acts';
import { scrollToImmediate } from '../lib/motion';
import { MOBILE_HERO_QUERY } from '../lib/useTier';
import MobileSequence, { MOBILE_POSTER } from './MobileSequence';

const CarScene = dynamic(() => import('../car/CarScene'), { ssr: false });

export const FRAMES = {
  sujo: '/frames/metalico/sujo.webp',
  explodido: '/frames/metalico/explodido.webp',
  limpo: '/frames/metalico/limpo.webp',
};

const TITLE = 'A transformação';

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
    <section className="hero-static" id="experiencia" aria-labelledby="experiencia-titulo" data-hero-static>
      <h2 className="hero-title" id="experiencia-titulo" data-visible="true">
        {TITLE}
      </h2>
      <ol className="hero-static-frames">
        {quadros.map((q) => (
          <li key={q.src}>
            <img src={q.src} alt={q.alt} width="1280" height="720" />
            <p>{q.legenda}</p>
          </li>
        ))}
      </ol>
      <a className="hero-cta" href="#orcamento">
        Pedir orçamento
      </a>
    </section>
  );
}

// `tier` nulo = ainda decidindo (e HTML sem JavaScript): mostra só a imagem de capa.
function PinnedHero({ tier, onReady, onFps, onLost }) {
  const section = useRef(null);
  const progressRef = useRef(0);
  const updateFrame = useRef(null);
  const scrollRange = useRef(null);
  const actRef = useRef(0);
  const [act, setAct] = useState(1);
  const [ready, setReady] = useState(false);
  const sequence = tier === 'sequencia';
  const webgl = Boolean(tier && !sequence);

  // Aquece o cache com os quadros estáticos: se o WebGL cair, a troca para eles é imediata.
  useEffect(() => {
    if (!webgl) return;
    [FRAMES.explodido, FRAMES.limpo].forEach((src) => {
      const image = new Image();
      image.src = src;
    });
  }, [webgl]);

  useEffect(() => {
    const el = section.current;
    const sync = () => {
      const start = el.offsetTop;
      const distance = Math.max(1, el.offsetHeight - el.firstElementChild.offsetHeight);
      scrollRange.current = { start, distance };
      const progress = Math.min(1, Math.max(0, (window.scrollY - start) / distance));
      const previous = progressRef.current;
      progressRef.current = progress;
      const current = actState(progress).act;
      if (actRef.current !== current) {
        actRef.current = current;
        document.body.dataset.act = String(current);
        setAct(current);
      }
      if (previous !== progress) updateFrame.current?.();
    };
    sync();
    // Girar ou redimensionar a largura muda a altura da seção. Se a pessoa está DENTRO do hero,
    // guarda a posição proporcional do início da rajada e volta a ela depois que o layout assenta.
    // Fora do hero (teclado do celular, barra de endereço, janela redimensionada lendo outra seção)
    // e em mudanças só de altura não mexe na rolagem.
    let pending = null;
    let snapshot = null;
    let lastWidth = window.innerWidth;
    const onResize = () => {
      if (snapshot === null && window.innerWidth !== lastWidth) {
        // Preserva o progresso calculado antes da mudança de largura.
        const progress = progressRef.current;
        snapshot = progress > 0 && progress < 1 ? progress : null;
      }
      clearTimeout(pending);
      pending = setTimeout(() => {
        pending = null;
        lastWidth = window.innerWidth;
        sync();
        if (snapshot === null) return;
        const { start, distance } = scrollRange.current;
        scrollToImmediate(start + snapshot * distance);
        snapshot = null;
      }, 350);
    };
    window.addEventListener('orientationchange', onResize);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', sync, { passive: true });
    return () => {
      clearTimeout(pending);
      scrollRange.current = null;
      window.removeEventListener('orientationchange', onResize);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', sync);
    };
  }, [tier]);

  const goTo = (target) => {
    const range = scrollRange.current;
    if (!range) return;
    const { start, distance } = range;
    const segment = ACTS[target - 1];
    const progress = target === 5 ? 1 : target === 1 ? 0 : (segment.from + segment.to) / 2;
    scrollToImmediate(start + progress * distance);
  };

  const handleReady = () => {
    setReady(true);
    onReady?.();
  };

  return (
    <section ref={section} className="hero" id="experiencia" aria-labelledby="experiencia-titulo" data-hero data-variant={sequence ? 'sequencia' : tier ? '3d' : 'pendente'}>
      <div className="hero-stick">
        <picture>
          {!tier && <source media={MOBILE_HERO_QUERY} srcSet={MOBILE_POSTER} />}
          <img className="hero-poster" src={sequence ? MOBILE_POSTER : FRAMES.sujo} alt="" loading="lazy" data-ready={ready ? '' : undefined} />
        </picture>
        {sequence && <MobileSequence progressRef={progressRef} updateFrame={updateFrame} />}
        {webgl && (
          <CarScene progressRef={progressRef} updateFrame={updateFrame} tier={tier} onReady={handleReady} onFps={onFps} onLost={onLost} />
        )}
        <div className="hero-ui">
          <h2 className="hero-title" id="experiencia-titulo" data-visible={act === 1 ? 'true' : 'false'}>
            {TITLE}
          </h2>
          <p className="hero-legend" aria-live="polite">
            {ACTS[act - 1].legend}
          </p>
          {act === 1 && <p className="hero-hint">Role para começar</p>}
          {act !== 5 && <a className="hero-skip" href="#servicos">Ver serviços</a>}
          {!ready && webgl && <p className="hero-loading">Carregando o carro…</p>}
          {act === 5 && (
            <div className="hero-final">
              <a className="hero-cta" href="#orcamento">
                Pedir orçamento
              </a>
            </div>
          )}
          <ol className="hero-acts" aria-label="Etapas da sequência">
            {ACTS.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-label={item.legend}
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
