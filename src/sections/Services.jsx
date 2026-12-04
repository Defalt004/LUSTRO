import { services } from '../content';

export default function Services() {
  return (
    <section id="servicos" className="secao servicos" aria-labelledby="servicos-titulo">
      <div className="container">
        <div className="secao-cabeca">
          <h2 id="servicos-titulo" className="secao-titulo" data-reveal>
            Serviços para cada acabamento
          </h2>
          <p data-reveal>Da manutenção do dia a dia à correção do verniz e à proteção da pintura.</p>
        </div>
        <ul className="servicos-lista">
          {services.map((s) => (
            <li key={s.id} className="servico" data-reveal>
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
