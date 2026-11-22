import Head from 'next/head';
import Lustro from '../src/Lustro';

export const siteUrl = 'https://site04-lustro.vercel.app';

export default function Home() {
  return (
    <>
      <Head>
        <title>LUSTRO — Estética Automotiva</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Lustro />
    </>
  );
}
