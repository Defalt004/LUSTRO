import { useState } from 'react';
import { faq } from '../content';

export default function Faq() {
  const [aberto, setAberto] = useState(null);

  return (
    <section id="duvidas" className="secao duvidas" aria-labelledby="duvidas-titulo">
      <div className="container duvidas-grade">
        <div className="secao-cabeca">
          <p className="secao-etiqueta" data-reveal>04 / Dúvidas</p>
          <h2 id="duvidas-titulo" className="secao-titulo" data-reveal>
            O que todo mundo pergunta antes
          </h2>
        </div>
        <ul className="duvidas-lista">
          {faq.map((item) => {
            const aberta = aberto === item.id;
            return (
              <li key={item.id} className="duvida" data-reveal>
                <h3 className="duvida-titulo">
                  <button
                    type="button"
                    className="duvida-botao"
                    id={`duvida-btn-${item.id}`}
                    aria-expanded={aberta}
                    aria-controls={`duvida-${item.id}`}
                    onClick={() => setAberto(aberta ? null : item.id)}
                  >
                    <span>{item.pergunta}</span>
                    <span className="duvida-icone" aria-hidden="true" />
                  </button>
                </h3>
                <div
                  className="duvida-painel"
                  id={`duvida-${item.id}`}
                  role="region"
                  aria-labelledby={`duvida-btn-${item.id}`}
                  hidden={!aberta}
                >
                  <p>{item.resposta}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
