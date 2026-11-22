import { packages } from '../content';

const brl = (n) => n.toLocaleString('pt-BR');

export default function Packages() {
  return (
    <section id="pacotes" className="secao secao-grade pacotes" aria-labelledby="pacotes-titulo">
      <div className="container">
        <div className="secao-cabeca">
          <p className="secao-etiqueta" data-reveal>03 / Pacotes</p>
          <h2 id="pacotes-titulo" className="secao-titulo" data-reveal>
            Três pacotes, preço de partida
          </h2>
          <p className="pacotes-nota" data-reveal>
            O valor final depende do tamanho do carro e do estado da pintura. Valores fictícios, de
            exemplo.
          </p>
        </div>
        <ul className="pacotes-lista">
          {packages.map((p) => (
            <li
              key={p.id}
              className={p.destaque ? 'pacote pacote-destaque' : 'pacote'}
              data-reveal
            >
              {p.destaque && <span className="pacote-selo">Mais pedido</span>}
              <h3 className="pacote-nome">{p.nome}</h3>
              <p className="pacote-resumo">{p.resumo}</p>
              <p className="pacote-preco">
                <span className="pacote-de">a partir de</span>
                <span className="pacote-valor" data-count={p.precoAPartirDe}>
                  R$ {brl(p.precoAPartirDe)}
                </span>
              </p>
              <ul className="pacote-itens">
                {p.itens.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <a className="botao" href="#orcamento">
                Pedir orçamento
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
