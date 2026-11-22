import Head from 'next/head';
import Lustro from '../src/Lustro';

export const siteUrl = 'https://site04-lustro.vercel.app';

const title = 'LUSTRO — Estética Automotiva';
const description =
  'Site demonstrativo de uma estética automotiva fictícia: um carro desmontado e remontado ao rolar a página, com serviços, pacotes e pedido de orçamento. Projeto de portfólio.';
const image = `${siteUrl}/share.jpg`;
const imageAlt = 'LUSTRO, estética automotiva fictícia: carro com acabamento brilhante.';

export default function Home() {
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={description} />
        <meta name="theme-color" content="#0a0a0a" />
        <link rel="canonical" href={`${siteUrl}/`} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="pt_BR" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={`${siteUrl}/`} />
        <meta property="og:image" content={image} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={imageAlt} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={image} />
      </Head>
      <Lustro />
    </>
  );
}
