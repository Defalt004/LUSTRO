import { useEffect } from 'react';
import Hero from './sections/Hero';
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
  motionAllowed,
  reveal,
  counters,
  curtains,
  processLine,
  footerRise,
  magnetic,
} from './lib/motion';

export default function Lustro() {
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
      <main>
        <Hero tier="completo" />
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
