import { process as etapas } from '../content';

export default function Process() {
  return (
    <section id="processo" className="secao processo" aria-labelledby="processo-titulo">
      <div className="container processo-grade">
        <div className="secao-cabeca">
          <h2 id="processo-titulo" className="secao-titulo" data-reveal>
            Como cuidamos do seu carro
          </h2>
          <p className="processo-nota" data-reveal>
            Primeiro avaliamos a pintura sob luz de inspeção. A partir daí, definimos com você o que vale corrigir e como proteger.
          </p>
        </div>
        <ol className="processo-lista" data-processo-linha>
          {etapas.map((e, i) => (
            <li key={e.id} className="etapa" data-reveal>
              <span className="etapa-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="etapa-corpo">
                <h3 className="etapa-titulo">{e.titulo}</h3>
                <p className="etapa-texto">{e.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
