import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Rolagem suave ligada ao ScrollTrigger. Com movimento reduzido não faz nada.
export function startLenis() {
  gsap.registerPlugin(ScrollTrigger);
  if (reduceMotion()) return { destroy() {} };
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return {
    destroy() {
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}
