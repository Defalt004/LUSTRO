import { useEffect } from 'react';
import Hero from './sections/Hero';
import { startLenis } from './lib/motion';

export default function Lustro() {
  useEffect(() => {
    const lenis = startLenis();
    return () => lenis.destroy();
  }, []);

  return (
    <main>
      <Hero tier="completo" />
      <section style={{ height: '100vh' }} aria-hidden="true" />
    </main>
  );
}
