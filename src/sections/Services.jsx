import { services } from '../content';

export default function Services() {
  return (
    <section id="servicos" className="secao secao-grade servicos" aria-labelledby="servicos-titulo">
      <div className="container">
        <div className="secao-cabeca">
          <p className="secao-etiqueta" data-reveal>01 / Serviços</p>
          <h2 id="servicos-titulo" className="secao-titulo" data-reveal>
            Seis serviços, uma regra: não esconder o defeito
          </h2>
        </div>
        <ul className="servicos-lista">
          {services.map((s, i) => (
            <li key={s.id} className="servico" data-reveal>
              <span className="servico-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="servico-titulo">{s.titulo}</h3>
              <p className="servico-texto">{s.texto}</p>
              <p className="servico-detalhe">{s.detalhe}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
