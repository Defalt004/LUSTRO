import { brand, credits } from '../content';

export default function Footer() {
  return (
    <footer className="rodape">
      <div className="container">
        <div className="rodape-topo">
          <p className="rodape-marca">{brand.nome}</p>
          <p className="rodape-slogan">{brand.slogan}</p>
          <a className="botao" href="#orcamento">
            Pedir orçamento
          </a>
        </div>
        <nav className="rodape-nav" aria-label="Seções">
          <a href="#servicos">Serviços</a>
          <a href="#processo">Processo</a>
          <a href="#pacotes">Pacotes</a>
          <a href="#duvidas">Dúvidas</a>
          <a href="#orcamento">Orçamento</a>
        </nav>
        <div className="rodape-base">
          <p className="rodape-aviso">Projeto conceitual de portfólio — empresa fictícia</p>
          <ul className="rodape-creditos">
            {credits.map((c) => (
              <li key={c.item}>
                <a href={c.url} target="_blank" rel="noopener noreferrer">
                  {c.item}
                </a>{' '}
                por {c.autor},{' '}
                <a href={c.licencaUrl} target="_blank" rel="noopener noreferrer">
                  {c.licenca}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
