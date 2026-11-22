/*
 * Movimento global do LUSTRO. Valores baseados nos tokens de transitions-dev / transitions-polish
 * (duração, curva, distância, cascata). Só `transform` e `opacity` são animados no DOM.
 *
 * Tokens usados (definidos em src/styles/motion.css):
 *  - duração: --duration-stagger 40ms (escalonamento dos cards, máx. 7 passos = 280 ms no total),
 *    --duration-micro 80ms (escalonamento por linha do título e itens do menu),
 *    --duration-quick 150ms (fechar o menu), --duration-fast 250ms (abrir o menu, cabeçalho, etapa
 *    acesa, anel do cursor, volta do botão magnético, cada metade da cortina),
 *    --duration-slow 400ms (entrada dos cards), --duration-very-slow 500ms (linhas dos títulos e
 *    cortina inteira, dentro do limite de 600 ms).
 *  - curva: --ease-smooth-out cubic-bezier(0.22, 1, 0.36, 1) em tudo que sobe, desce ou se posiciona;
 *    linear só na faixa contínua (marquee).
 *  - distância: --distance-medium 12px (cards) e --distance-base 8px (limite do botão magnético e do
 *    menu do celular); o título sobe 110% atrás de uma máscara (linha inteira).
 *  - blur: não usado (filter não é transform nem opacity).
 *  Desvios: contador de números (900 ms, ease-out cúbico) e marquee (60 px/s + velocidade da rolagem)
 *  não têm token equivalente.
 *  Com movimento reduzido nada disto roda: o <html> não ganha data-motion e tudo fica visível.
 */
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const finePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Movimento só roda sem prefers-reduced-motion e com IntersectionObserver disponível.
export const motionAllowed = () =>
  typeof window !== 'undefined' && !reduceMotion() && 'IntersectionObserver' in window;

// Rolagem suave ligada ao ScrollTrigger. Com movimento reduzido não faz nada.
let activeLenis = null;

// Move a rolagem na hora. Com Lenis ativo precisa passar por ele: ele guarda a posição própria e
// reaplicaria a antiga por cima de um window.scrollTo nativo.
export function scrollToImmediate(y) {
  if (activeLenis) activeLenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
}

export function startLenis() {
  gsap.registerPlugin(ScrollTrigger);
  if (reduceMotion()) return { destroy() {} };
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  activeLenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return {
    destroy() {
      gsap.ticker.remove(tick);
      if (activeLenis === lenis) activeLenis = null;
      lenis.destroy();
    },
  };
}

const noop = () => {};
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// Executa `fn` no máximo uma vez por quadro, ao rolar ou redimensionar (e uma vez agora).
function onFrame(fn) {
  let raf = 0;
  const req = () => {
    if (!raf) {
      raf = requestAnimationFrame(() => {
        raf = 0;
        fn();
      });
    }
  };
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  req();
  return () => {
    window.removeEventListener('scroll', req);
    window.removeEventListener('resize', req);
    cancelAnimationFrame(raf);
  };
}

// Divide o texto do título em palavras dentro de máscaras e numera as linhas visuais.
function splitLines(el) {
  const original = el.textContent;
  const words = original.trim().split(/\s+/);
  el.textContent = '';
  const nodes = words.map((word, i) => {
    const mask = document.createElement('span');
    mask.className = 'rv-w';
    const inner = document.createElement('span');
    inner.className = 'rv-wi';
    inner.textContent = word;
    mask.appendChild(inner);
    el.appendChild(mask);
    if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    return mask;
  });
  let line = -1;
  let lastTop = null;
  nodes.forEach((n) => {
    if (lastTop === null || Math.abs(n.offsetTop - lastTop) > 2) {
      line += 1;
      lastTop = n.offsetTop;
    }
    n.style.setProperty('--rv-l', String(Math.min(line, 4)));
  });
  el.setAttribute('data-split', '');
  return () => {
    el.removeAttribute('data-split');
    el.textContent = original;
  };
}

// Revelação: títulos h2 sobem por linhas atrás de máscara; os demais entram em cascata escalonada
// pelo índice no grupo. Só na primeira vez. Retorna a limpeza.
export function reveal(root = document) {
  if (!motionAllowed()) return noop;
  const els = [...root.querySelectorAll('[data-reveal]')];
  const undo = [];
  els.forEach((el) => {
    if (el.tagName === 'H2') {
      undo.push(splitLines(el));
      return;
    }
    const group = el.parentElement
      ? [...el.parentElement.children].filter((c) => c.hasAttribute('data-reveal'))
      : [el];
    const i = Math.min(group.indexOf(el), 7);
    el.style.setProperty('--rv-d', `${i * 40}ms`);
    undo.push(() => el.style.removeProperty('--rv-d'));
  });
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        // acima da tela (recarregou no meio da página) também conta como já visto
        if (en.isIntersecting || en.boundingClientRect.top < 0) {
          en.target.classList.add('is-revealed');
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  );
  els.forEach((el) => io.observe(el));
  return () => {
    io.disconnect();
    els.forEach((el) => el.classList.remove('is-revealed'));
    undo.forEach((fn) => fn());
  };
}

// Contadores: [data-count] conta de 0 até o valor; só a parte numérica do texto muda e o texto final
// volta a ser exatamente o original.
export function counters(root = document) {
  if (!motionAllowed()) return noop;
  const items = [...root.querySelectorAll('[data-count]')]
    .map((el) => {
      const value = Number(el.dataset.count);
      return {
        el,
        value,
        text: el.textContent,
        dec: (String(value).split('.')[1] || '').length,
        raf: 0,
      };
    })
    .filter((it) => Number.isFinite(it.value) && /\d/.test(it.text));
  if (!items.length) return noop;
  const fmt = (v, d) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const set = (it, v) => {
    it.el.textContent = it.text.replace(/\d[\d.,]*/, fmt(v, it.dec));
  };
  const run = (it) => {
    const t0 = performance.now();
    const step = (now) => {
      const p = clamp((now - t0) / 900, 0, 1);
      if (p >= 1) {
        it.el.textContent = it.text;
        it.raf = 0;
        return;
      }
      set(it, it.value * (1 - Math.pow(1 - p, 3)));
      it.raf = requestAnimationFrame(step);
    };
    it.raf = requestAnimationFrame(step);
  };
  items.forEach((it) => set(it, 0));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        const it = items.find((x) => x.el === en.target);
        if (!it) return;
        if (en.isIntersecting) {
          run(it);
          io.unobserve(en.target);
        } else if (en.boundingClientRect.top < 0) {
          it.el.textContent = it.text;
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.6 },
  );
  items.forEach((it) => io.observe(it.el));
  return () => {
    io.disconnect();
    items.forEach((it) => {
      cancelAnimationFrame(it.raf);
      it.el.textContent = it.text;
    });
  };
}

// Cortina vermelha que desce e recolhe na entrada de cada section.secao (só na primeira vez).
export function curtains(root = document) {
  if (!motionAllowed()) return noop;
  const secs = [...root.querySelectorAll('section.secao')];
  const map = new Map();
  secs.forEach((s) => {
    const c = document.createElement('div');
    c.className = 'cortina';
    c.setAttribute('aria-hidden', 'true');
    s.appendChild(c);
    map.set(s, c);
  });
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting && en.boundingClientRect.top >= 0) return;
        if (en.isIntersecting) map.get(en.target).classList.add('is-run');
        io.unobserve(en.target);
      });
    },
    { threshold: 0.15 },
  );
  secs.forEach((s) => io.observe(s));
  return () => {
    io.disconnect();
    map.forEach((c) => c.remove());
  };
}

// Linha vermelha do Processo (scaleY pelo progresso) e etapas que acendem ao passar.
export function processLine(root = document) {
  const ol = root.querySelector('[data-processo-linha]');
  if (!ol || !motionAllowed()) return noop;
  const etapas = [...ol.children];
  const stop = onFrame(() => {
    const mark = window.innerHeight * 0.6;
    const r = ol.getBoundingClientRect();
    ol.style.setProperty('--linha', clamp((mark - r.top) / Math.max(r.height, 1), 0, 1).toFixed(4));
    etapas.forEach((li) => {
      const alvo = li.querySelector('.etapa-num') || li;
      li.classList.toggle('is-acesa', alvo.getBoundingClientRect().top < mark);
    });
  });
  return () => {
    stop();
    ol.style.removeProperty('--linha');
    etapas.forEach((li) => li.classList.remove('is-acesa'));
  };
}

// Rodapé que sobe por baixo do conteúdo: o miolo compensa parte da rolagem e assenta em 0.
export function footerRise(root = document) {
  const footer = root.querySelector('.rodape');
  const inner = footer && footer.firstElementChild;
  if (!inner || !motionAllowed()) return noop;
  const stop = onFrame(() => {
    const r = footer.getBoundingClientRect();
    const vh = window.innerHeight;
    const visible = clamp((vh - r.top) / Math.min(Math.max(r.height, 1), vh), 0, 1);
    const travel = Math.min(r.height * 0.5, 200);
    inner.style.setProperty('--rodape-y', `${(-(1 - visible) * travel).toFixed(1)}px`);
  });
  return () => {
    stop();
    inner.style.removeProperty('--rodape-y');
  };
}

// Botões magnéticos: [data-magnetic] acompanha o ponteiro em até 8px. Usa a propriedade `translate`,
// que não briga com o `transform` do hover.
export function magnetic(root = document) {
  if (!motionAllowed() || !finePointer()) return noop;
  const undo = [];
  root.querySelectorAll('[data-magnetic]').forEach((el) => {
    const move = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const x = clamp((e.clientX - (r.left + r.width / 2)) * 0.3, -8, 8);
      const y = clamp((e.clientY - (r.top + r.height / 2)) * 0.3, -8, 8);
      el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    };
    const leave = () => {
      const from = el.style.translate || '0px 0px';
      el.style.translate = '';
      try {
        el.animate([{ translate: from }, { translate: '0px 0px' }], { duration: 250, easing: EASE });
      } catch (err) {
        /* sem Web Animations: volta direto */
      }
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    undo.push(() => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      el.style.translate = '';
    });
  });
  return () => undo.forEach((fn) => fn());
}
