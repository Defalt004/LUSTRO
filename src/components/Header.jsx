import { useEffect, useRef, useState } from 'react';
import { reduceMotion } from '../lib/motion';

const links = [
  { href: '#servicos', texto: 'Serviços' },
  { href: '#processo', texto: 'Processo' },
  { href: '#pacotes', texto: 'Pacotes' },
  { href: '#duvidas', texto: 'Dúvidas' },
];

export default function Header() {
  const [aberto, setAberto] = useState(false);
  const [pronto, setPronto] = useState(false);
  const cab = useRef(null);
  const barra = useRef(null);
  const toggle = useRef(null);

  useEffect(() => setPronto(true), []);

  // Barra de progresso e esconder ao descer / voltar ao subir.
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const run = () => {
      raf = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (barra.current) {
        barra.current.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, y / max)) : 0})`;
      }
      if (!cab.current) return;
      const dy = y - last;
      if (aberto || reduceMotion() || y <= 120) {
        cab.current.dataset.oculto = 'false';
        last = y;
      } else if (Math.abs(dy) > 4) {
        cab.current.dataset.oculto = dy > 0 ? 'true' : 'false';
        last = y;
      }
    };
    const req = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    req();
    return () => {
      window.removeEventListener('scroll', req);
      window.removeEventListener('resize', req);
      cancelAnimationFrame(raf);
    };
  }, [aberto]);

  useEffect(() => {
    if (!aberto) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setAberto(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aberto]);

  const fechar = () => setAberto(false);

  return (
    <header
      ref={cab}
      className="cab"
      data-oculto="false"
      data-pronto={pronto ? '' : undefined}
      data-aberto={aberto ? '' : undefined}
    >
      <div className="cab-barra" aria-hidden="true">
        <span ref={barra} />
      </div>
      <div className="container cab-linha">
        <a className="cab-logo" href="#inicio" onClick={fechar}>
          <span className="cab-selo" aria-hidden="true" />
          LUSTRO
        </a>
        <nav id="cab-menu" className="cab-nav" aria-label="Principal">
          <ul>
            {links.map((l, i) => (
              <li key={l.href} style={{ '--i': i }}>
                <a href={l.href} onClick={fechar}>
                  {l.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a className="botao cab-cta" href="#orcamento" onClick={fechar} data-magnetic>
          Orçamento
        </a>
        <button
          ref={toggle}
          type="button"
          className="cab-toggle"
          aria-expanded={aberto}
          aria-controls="cab-menu"
          aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setAberto((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
