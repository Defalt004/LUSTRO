// Conteúdo do site LUSTRO. Empresa fictícia (projeto conceitual de portfólio).
// Todos os números, preços, nomes e depoimentos abaixo são inventados.

export const brand = {
  nome: 'LUSTRO',
  slogan: 'Estética automotiva feita com a luz acesa.',
};

// PLACEHOLDER: o usuário ainda vai informar o número real
export const whatsappNumber = '5500000000000';

export const services = [
  {
    id: 'lavagem',
    titulo: 'Lavagem detalhada',
    texto: 'Lavagem em duas águas, com shampoo neutro e luva de microfibra trocada a cada painel.',
    detalhe: 'Rodas, caixas de roda, soleiras e frestas entram na conta. Secagem com ar e toalha, sem arrastar sujeira.',
  },
  {
    id: 'correcao',
    titulo: 'Correção de pintura',
    texto: 'Polimento em etapas para tirar marcas de lavagem, hologramas e riscos que ficaram só no verniz.',
    detalhe: 'Medimos a espessura do verniz antes de passar a máquina. Se um risco não sai, a gente avisa.',
  },
  {
    id: 'vitrificacao',
    titulo: 'Vitrificação cerâmica',
    texto: 'Camada de cerâmica sobre a pintura corrigida. A água escorre, a sujeira gruda menos e a lavagem fica mais curta.',
    detalhe: 'Cura de 24 horas na cabine. Não é blindagem: pedrada e risco de chave continuam sendo problema.',
  },
  {
    id: 'higienizacao',
    titulo: 'Higienização interna',
    texto: 'Aspiração, extração nos bancos e tapetes, limpeza de painel, portas e teto, e ozônio contra cheiro.',
    detalhe: 'Couro leva produto próprio e hidratação. Mancha antiga pode clarear sem sumir por completo.',
  },
  {
    id: 'ppf',
    titulo: 'Película PPF',
    texto: 'Filme de poliuretano transparente nas áreas que mais levam pedrada: frente, capô, para-lamas e retrovisores.',
    detalhe: 'Corte sob medida, com as bordas envolvidas. Removido por quem sabe, sai sem levar a tinta junto.',
  },
  {
    id: 'motor',
    titulo: 'Limpeza de motor',
    texto: 'Limpeza com vapor e pincel, conectores e módulos protegidos, acabamento sem brilho de graxa.',
    detalhe: 'Só com o motor frio. Se houver vazamento de óleo, mostramos antes de lavar, sem esconder nada.',
  },
];

export const process = [
  {
    id: 'avaliacao',
    titulo: 'Avaliação',
    texto: 'Luz de inspeção, medidor de verniz e fotos de cada painel. Você recebe o que será feito e o que não vale mexer.',
  },
  {
    id: 'lavagem',
    titulo: 'Lavagem',
    texto: 'Pré-lavagem com espuma, duas águas e secagem sem esfregar a sujeira na pintura.',
  },
  {
    id: 'descontaminacao',
    titulo: 'Descontaminação',
    texto: 'Removedor de ferro e massa de descontaminação tiram o que a lavagem não alcança. A pintura deixa de ficar áspera ao toque.',
  },
  {
    id: 'correcao',
    titulo: 'Correção',
    texto: 'Polimento da etapa mais leve para a mais firme, sempre testando num ponto pequeno antes do painel inteiro.',
  },
  {
    id: 'protecao',
    titulo: 'Proteção',
    texto: 'Cerâmica, selante ou PPF, conforme o combinado. Entrega sob luz branca, com você olhando painel por painel.',
  },
];

export const packages = [
  {
    id: 'essencial',
    nome: 'Essencial',
    precoAPartirDe: 280,
    resumo: 'Para manter um carro que já está bem.',
    itens: [
      'Lavagem detalhada em duas águas',
      'Descontaminação de ferro',
      'Selante de 3 meses',
      'Higienização interna leve',
    ],
    destaque: false,
  },
  {
    id: 'completo',
    nome: 'Lustro Completo',
    precoAPartirDe: 1450,
    resumo: 'Pintura corrigida e protegida por 18 meses.',
    itens: [
      'Tudo do Essencial',
      'Correção de pintura em 2 etapas',
      'Vitrificação cerâmica de 18 meses',
      'Higienização interna completa',
      'Limpeza de motor',
    ],
    destaque: true,
  },
  {
    id: 'total',
    nome: 'Proteção Total',
    precoAPartirDe: 6900,
    resumo: 'Para quem quer a pintura como saiu da fábrica.',
    itens: [
      'Tudo do Lustro Completo',
      'PPF na frente, capô e retrovisores',
      'Cerâmica por cima do PPF',
      'Revisão gratuita aos 6 meses',
    ],
    destaque: false,
  },
];

export const stats = [
  { id: 'carros', valor: 1840, sufixo: '', rotulo: 'carros atendidos' },
  { id: 'anos', valor: 9, sufixo: '', rotulo: 'anos de oficina' },
  { id: 'nota', valor: 4.9, sufixo: '/5', rotulo: 'nota média dos clientes' },
];

export const testimonials = [
  {
    id: 't1',
    nome: 'Rafael Moura',
    carro: 'Golf GTI',
    texto: 'Levei o carro achando que os riscos fundos não saíam. Saíram quase todos, e o que ficou eles me mostraram na hora.',
  },
  {
    id: 't2',
    nome: 'Camila Teixeira',
    carro: 'Corolla Cross',
    texto: 'Fiz a vitrificação antes de uma viagem longa. Voltei com mosquito e barro, e saiu tudo com água e um pano.',
  },
  {
    id: 't3',
    nome: 'Otávio Brandão',
    carro: 'Mustang 2018',
    texto: 'Disseram que PPF no capô não valia a pena naquele estado de pintura. Fiquei com a correção, e eles estavam certos.',
  },
];

export const faq = [
  {
    id: 'ceramica-dura',
    pergunta: 'Quanto tempo dura a vitrificação cerâmica?',
    resposta: 'Entre 18 meses e 3 anos, conforme o produto e o jeito de lavar. Lavada com sabão forte ou em lava-rápido de escova, ela não dura isso.',
  },
  {
    id: 'ppf-ceramica',
    pergunta: 'PPF e cerâmica são a mesma coisa?',
    resposta: 'Não. O PPF é um filme que absorve pequenos impactos. A cerâmica é uma camada fina que facilita a limpeza e dá brilho. Muita gente usa as duas juntas.',
  },
  {
    id: 'riscos',
    pergunta: 'O polimento tira todos os riscos?',
    resposta: 'Tira os que estão só no verniz. Se a unha prende no risco, ele provavelmente chegou à tinta e só repintura resolve. Medimos antes e dizemos qual é o caso.',
  },
  {
    id: 'prazo',
    pergunta: 'Quanto tempo meu carro fica na oficina?',
    resposta: 'Uma lavagem detalhada leva um dia. Correção com cerâmica leva de 3 a 5 dias, por causa da cura. PPF na frente completa, cerca de 3 dias.',
  },
  {
    id: 'pintura-nova',
    pergunta: 'Posso proteger um carro zero ou recém-repintado?',
    resposta: 'Carro zero sim, e vale a pena. Repintura recente precisa esperar a tinta curar, em geral de 30 a 60 dias, antes de cerâmica ou PPF.',
  },
  {
    id: 'lavagem-depois',
    pergunta: 'Como devo lavar o carro depois do serviço?',
    resposta: 'À mão, com shampoo neutro, duas águas e microfibra limpa. Espere uma semana antes da primeira lavagem. Escova de lava-rápido risca qualquer proteção.',
  },
];

export const credits = [
  {
    item: 'Modelo 3D 2021 BMW M4 Competition',
    autor: 'Ricy',
    url: 'https://sketchfab.com/3d-models/2021-bmw-m4-competition-d3f07b471d9f4a2c9a2acf79d88a3645',
    licenca: 'CC-BY-NC-4.0',
    licencaUrl: 'http://creativecommons.org/licenses/by-nc/4.0/',
  },
  {
    item: 'HDRI studio_small_03',
    autor: 'Poly Haven',
    url: 'https://polyhaven.com/a/studio_small_03',
    licenca: 'CC0',
    licencaUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
];
