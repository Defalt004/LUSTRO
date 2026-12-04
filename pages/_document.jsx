import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="pt-BR">
      <Head>
        {/* Sem favicon próprio: o ícone vazio evita o pedido a /favicon.ico (404 no console). */}
        <link rel="icon" href="data:," />
        {/* Sem JavaScript a seção travada não anima: vira uma tela só, sem controles inúteis. */}
        <noscript>
          <style
            dangerouslySetInnerHTML={{
              __html:
                '.hero{height:100vh!important;height:100svh!important}.hero-acts,.hero-hint,.hero-loading{display:none!important}',
            }}
          />
        </noscript>
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
