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
  scrollToImmediate,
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
  // Trocar o hero de 500vh pelos quadros muda a altura da página: compensa para a pessoa ficar onde
  // estava (se estava dentro do hero, vai ao topo dos quadros). O ScrollTrigger restaura a posição
  // antiga ao desmontar o hero, então o ajuste espera isso e só vale se a pessoa não rolou nesse meio tempo.
  const onLost = useCallback(() => {
    const hero = document.getElementById('inicio');
    const before = hero ? hero.offsetHeight : 0;
    const top = hero ? hero.offsetTop : 0;
    const y = window.scrollY;
    setTier('estatico');
    // Repete em alguns instantes: a biblioteca de rolagem pode reaplicar a posição antiga depois.
    // Dentro do hero: se a rolagem ficou além dos quadros estáticos, volta ao topo deles.
    // Abaixo do hero: só compensa a diferença de altura se a rolagem ainda estiver onde estava.
    const inside = y <= top + before;
    [450, 900, 1600].forEach((delay) =>
      setTimeout(() => {
        const after = document.getElementById('inicio')?.offsetHeight ?? 0;
        if (inside) {
          if (window.scrollY > top + after) scrollToImmediate(top);
        } else {
          const target = y - (before - after);
          if (Math.abs(window.scrollY - y) <= 8 && Math.abs(window.scrollY - target) > 8) scrollToImmediate(target);
        }
      }, delay),
    );
  }, []);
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
