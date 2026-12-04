import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Hero, { FRAMES } from './sections/Hero';
import Cover from './sections/Cover';
import { detectEnv, forcedTier, MOBILE_HERO_QUERY } from './lib/useTier';
import { pickTier } from './lib/tier';
import Services from './sections/Services';
import BeforeAfter from './sections/BeforeAfter';
import Process from './sections/Process';
import Vitrification from './sections/Vitrification';
import Packages from './sections/Packages';
import Faq from './sections/Faq';
import Quote from './sections/Quote';
import Footer from './sections/Footer';
import { services, whatsappNumber } from './content';
import Header from './components/Header';
import {
  scrollToImmediate,
  reduceMotion,
  motionAllowed,
  reveal,
  processLine,
} from './lib/motion';

export default function Lustro() {
  const [tier, setTier] = useState(null);
  const detected = useRef({ env: null, forced: null });
  const lostPosition = useRef(null);

  useEffect(() => {
    const forced = forcedTier();
    const setupTier = () => {
      const env = detectEnv();
      detected.current = { env, forced };
      setTier(forced ?? pickTier(env));
    };
    if (!forced && reduceMotion()) {
      setTier('estatico');
      return undefined;
    }
    const mobile = !forced && window.matchMedia(MOBILE_HERO_QUERY).matches;
    if (!mobile && (forced || !('IntersectionObserver' in window))) {
      setupTier();
      return undefined;
    }
    const scene = document.getElementById('experiencia');
    const start = mobile ? () => setTier('sequencia') : setupTier;
    if (!('IntersectionObserver' in window)) {
      start();
      return undefined;
    }
    // Só prepara WebGL ou as folhas de quadros quando o visitante chega à demonstração.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      start();
    }, { rootMargin: '0px 0px -48px' });
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  // Rebaixa o nível se a cena medir poucos fps; nível forçado por URL não muda.
  const onFps = useCallback((fps) => {
    const { env, forced } = detected.current;
    if (forced || !env) return;
    const next = pickTier({ ...env, fps });
    // O fallback automático mantém a altura do palco enquanto a pessoa está na sequência.
    setTier(next === 'estatico' ? 'leve' : next);
  }, []);
  const onLost = useCallback(() => {
    const hero = document.getElementById('experiencia');
    if (!hero?.matches('[data-hero]')) return;
    lostPosition.current = { y: window.scrollY, top: hero.offsetTop, height: hero.offsetHeight };
    setTier('estatico');
  }, []);

  useLayoutEffect(() => {
    const previous = lostPosition.current;
    if (tier !== 'estatico' || !previous) return undefined;
    lostPosition.current = null;
    const { y, top, height } = previous;
    if (y < top) return undefined;
    const replacement = document.getElementById('experiencia');
    const target = y < top + height ? top : y - height + replacement.offsetHeight;
    const frame = requestAnimationFrame(() => scrollToImmediate(target));
    return () => cancelAnimationFrame(frame);
  }, [tier]);

  useEffect(() => {
    if (!motionAllowed()) return undefined;
    document.documentElement.dataset.motion = '';
    const stops = [reveal(), processLine()];
    return () => {
      stops.forEach((stop) => stop());
      delete document.documentElement.dataset.motion;
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <Header />
      <main id="conteudo" tabIndex={-1}>
        <Cover />
        <Hero tier={tier} onFps={detected.current.forced ? undefined : onFps} onLost={onLost} />
        <Services />
        <section id="antes-depois" className="secao resultado" aria-labelledby="antes-depois-titulo">
          <div className="container resultado-grid">
            <div className="secao-cabeca">
              <h2 id="antes-depois-titulo" className="secao-titulo" data-reveal>Antes e depois</h2>
              <p data-reveal>Arraste a linha para comparar a pintura antes e depois da lavagem. Simulação com o mesmo modelo 3D.</p>
            </div>
            <BeforeAfter before={FRAMES.sujo} after={FRAMES.limpo} />
          </div>
        </section>
        <Process />
        <section id="protecao" className="secao protecao" aria-labelledby="protecao-titulo">
          <div className="container resultado-grid">
            <div className="secao-cabeca">
              <h2 id="protecao-titulo" className="secao-titulo" data-reveal>Como a cerâmica protege</h2>
              <p data-reveal>Alterne a proteção para comparar como a água se comporta na superfície.</p>
            </div>
            <Vitrification />
          </div>
        </section>
        <Packages />
        <Faq />
        <Quote whatsappNumber={whatsappNumber} serviceOptions={services.map((s) => s.titulo)} />
      </main>
      <Footer />
    </>
  );
}
