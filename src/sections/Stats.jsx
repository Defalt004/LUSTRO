import { stats, testimonials } from '../content';

const fmt = (n) => n.toLocaleString('pt-BR');

export default function Stats() {
  return (
    <section id="numeros" className="secao numeros" aria-labelledby="numeros-titulo">
      <div className="container">
        <h2 id="numeros-titulo" className="secao-titulo" data-reveal>
          Quem já passou pela cabine
        </h2>
        <ul className="numeros-lista">
          {stats.map((s) => (
            <li key={s.id} className="numero" data-reveal>
              <span className="numero-valor" data-count={s.valor}>
                {fmt(s.valor)}
                {s.sufixo}
              </span>
              <span className="numero-rotulo">{s.rotulo}</span>
            </li>
          ))}
        </ul>
        <ul className="depoimentos">
          {testimonials.map((t) => (
            <li key={t.id} className="depoimento" data-reveal>
              <blockquote className="depoimento-texto">{t.texto}</blockquote>
              <p className="depoimento-autor">
                <strong>{t.nome}</strong>
                <span>{t.carro}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
