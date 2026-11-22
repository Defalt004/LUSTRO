import { useCallback, useEffect, useRef, useState } from 'react';
import Hero, { FRAMES } from './sections/Hero';
import Intro from './sections/Intro';
import { detectEnv, forcedTier } from './lib/useTier';
import { pickTier } from './lib/tier';
import Services from './sections/Services';
import BeforeAfter from './sections/BeforeAfter';
import Process from './sections/Process';
import Vitrification from './sections/Vitrification';
import Packages from './sections/Packages';
import Stats from './sections/Stats';
import Faq from './sections/Faq';
import Quote from './sections/Quote';
import Footer from './sections/Footer';
import { services, whatsappNumber } from './content';
import Header from './components/Header';
import Marquee from './components/Marquee';
import Cursor from './components/Cursor';
import {
  startLenis,
  reduceMotion,
  motionAllowed,
  reveal,
  counters,
  curtains,
  processLine,
  footerRise,
  magnetic,
} from './lib/motion';

export default function Lustro() {
  const [tier, setTier] = useState(null);
  const [intro, setIntro] = useState(false);
  const detected = useRef({ env: null, forced: null });

  useEffect(() => {
    const forced = forcedTier();
    const env = detectEnv();
    detected.current = { env, forced };
    setTier(forced ?? pickTier(env));
    setIntro(!reduceMotion());
  }, []);

  // Rebaixa o nível se a cena medir poucos fps; nível forçado por URL não muda.
  const onFps = useCallback((fps) => {
    const { env, forced } = detected.current;
    if (forced || !env) return;
    const next = pickTier({ ...env, fps });
    // Depois que a pessoa já rolou, trocar o hero por quadros estáticos deslocaria a página.
    setTier(next === 'estatico' && window.scrollY > 80 ? 'leve' : next);
  }, []);
  const onLost = useCallback(() => setTier('estatico'), []);
  const onIntroDone = useCallback(() => {}, []);

  useEffect(() => {
    const lenis = startLenis();
    return () => lenis.destroy();
  }, []);

  useEffect(() => {
    if (!motionAllowed()) return undefined;
    document.documentElement.dataset.motion = '';
    const stops = [reveal(), counters(), curtains(), processLine(), footerRise(), magnetic()];
    return () => {
      stops.forEach((stop) => stop());
      delete document.documentElement.dataset.motion;
    };
  }, []);

  return (
    <>
      {intro && <Intro posterSrc={FRAMES.sujo} onDone={onIntroDone} />}
      <main>
        <Hero tier={tier} onFps={onFps} onLost={onLost} />
        <Header />
        <Cursor />
        <Marquee />
        <Services />
        <section id="antes-depois" className="secao" aria-labelledby="antes-depois-titulo">
          <div className="container">
            <h2 id="antes-depois-titulo" className="secao-titulo" data-reveal>
              Do sujo ao espelho
            </h2>
            <BeforeAfter before="/frames/antes.webp" after="/frames/depois.webp" />
          </div>
        </section>
        <Process />
        <section id="protecao" className="secao" aria-labelledby="protecao-titulo">
          <div className="container">
            <h2 id="protecao-titulo" className="secao-titulo" data-reveal>
              A água não gruda
            </h2>
            <Vitrification />
          </div>
        </section>
        <Packages />
        <Stats />
        <Faq />
        <Quote whatsappNumber={whatsappNumber} serviceOptions={services.map((s) => s.titulo)} />
      </main>
      <Footer />
    </>
  );
}
