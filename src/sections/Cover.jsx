export default function Cover() {
  return (
    <section className="cover" id="inicio" aria-labelledby="cover-title">
      <picture className="cover-art">
        <img
          src="/frames/bmw-m4-foto.jpg"
          alt="Fotografia de uma BMW M4 Competition vermelha vista de frente e de lado"
          width="1280"
          height="854"
          fetchPriority="high"
        />
      </picture>
      <div className="container cover-inner">
        <div className="cover-copy">
          <p className="cover-kicker">Estética automotiva</p>
          <h1 id="cover-title">O brilho começa no detalhe.</h1>
          <p className="cover-lead">Lavagem detalhada, correção de pintura e proteção para preservar o acabamento do seu carro.</p>
          <div className="cover-actions">
            <a className="botao" href="#orcamento">Pedir orçamento</a>
            <a className="cover-demo" href="#experiencia">Ver transformação <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <div className="cover-spec">
          <strong>BMW M4 Competition</strong>
          <span className="cover-credit">
            <a href="https://commons.wikimedia.org/wiki/File:BMW_M4_(G82)_Competition_1X7A0305.jpg">Foto por Alexander Migl</a>
            {' · '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
          </span>
        </div>
      </div>
    </section>
  );
}
