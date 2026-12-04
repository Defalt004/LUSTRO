<div align="center">

# LUSTRO · Estética Automotiva

**Um carro 3D chega sujo, abre, se desmonta, é limpo por uma faixa de luz e se monta de novo. Tudo acontece enquanto você rola a página.**

[![Ver o site](https://img.shields.io/badge/ver_o_site-lustro--seven.vercel.app-E10600?style=for-the-badge)](https://lustro-seven.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js_16-000?logo=nextdotjs&logoColor=fff)
![React Three Fiber](https://img.shields.io/badge/React_Three_Fiber-000?logo=threedotjs&logoColor=fff)
![GSAP](https://img.shields.io/badge/GSAP_ScrollTrigger-0AE448?logo=greensock&logoColor=000)
![Lenis](https://img.shields.io/badge/Lenis-smooth_scroll-111)
![Testes](https://img.shields.io/badge/testes-Node_+_Playwright-2EAD33?logo=playwright&logoColor=fff)

<img src="public/share.jpg" alt="Capa do site LUSTRO: carro esportivo em estúdio escuro com detalhes em vermelho e amarelo" width="820">

</div>

## O que é

O LUSTRO é o site de uma empresa **fictícia** de estética automotiva, feito para o portfólio. A ideia foi mostrar o serviço em vez de descrevê-lo: o visitante vê o carro sujo ficar limpo à medida que desce pela página.

A sequência do topo tem cinco atos, todos controlados pela rolagem:

| Ato | O que acontece |
| --- | --- |
| 1. Chegada | O carro aparece coberto de sujeira (um shader no próprio material) |
| 2. Abre | Portas e capô se abrem |
| 3. Desmonta | As peças se afastam em vista explodida e o esqueleto aparece em linhas vermelhas |
| 4. Limpa | Uma faixa de luz atravessa o carro e remove a sujeira |
| 5. Monta | As peças voltam ao lugar e o carro termina limpo |

Abaixo do topo estão os serviços, os pacotes e o contato pelo WhatsApp.

## Destaques técnicos

- **Estado puro da rolagem.** Em `src/lib/acts.js`, uma função transforma o progresso de 0 a 1 no estado de cada ato. O ScrollTrigger só entrega o progresso e a cena só desenha. Assim a animação é reversível, testável sem navegador e não quebra quando a pessoa pula de posição (âncora, tecla End ou recarregar a página).
- **Três níveis por aparelho:** completo (3D em tempo real), leve (sequência de 80 quadros WebP no celular) e estático. Os quadros são capturados da própria cena por `scripts/capture-frames.py`. Para testar, use `?tier=completo`, `?tier=leve` ou `?tier=estatico`.
- **Peças e câmera como função do estado** (`src/car/rig.js`, `src/car/camera.js`) e a sujeira como shader (`dirtMaterial.js`).
- **Acessibilidade:** com `prefers-reduced-motion`, a página usa a versão estática.
- **Segurança:** exportação estática, CSP e cabeçalhos de proteção definidos em `vercel.json`.

## Como rodar

Requer Node 22.

```bash
npm install
npm run build     # gera o site estático em dist/
npm start         # serve em http://127.0.0.1:4179/
```

## Como abrir no Windows

Dê dois cliques em `Abrir LUSTRO.cmd`. O arquivo faz tudo sozinho:

1. confere se o Node.js 22 está instalado;
2. instala as dependências (`npm ci`) se a pasta `node_modules` não existir;
3. compila o site (`npm run build`) se a pasta `dist/` não existir;
4. sobe o servidor (`npm start`) e abre o navegador em `http://127.0.0.1:4179`.

Se a prévia já estiver rodando, ele só abre o navegador. Para recompilar depois de mudar o código, apague a pasta `dist/` ou rode `npm run build`. Se algo falhar, a janela mostra a mensagem em português e espera uma tecla antes de fechar.

## Como encerrar

Feche a janela do prompt que o `Abrir LUSTRO.cmd` abriu, ou clique nela e pressione `Ctrl+C`. O servidor para e a porta 4179 fica livre. Fechar só a aba do navegador não encerra o servidor.

## CI

O workflow `.github/workflows/ci.yml` roda no GitHub Actions a cada push na `main` e em todo pull request: `npm ci`, `npm run build` e `npm test`, com Node 22 e cache do npm. O build vem antes dos testes porque parte deles confere os arquivos gerados pelo prebuild e o `dist/`. As ações estão fixadas por SHA de commit, o workflow só tem permissão de leitura (`contents: read`) e não usa segredos nem faz deploy. Os testes de navegador (Playwright) não rodam no CI; rode-os localmente.

## Testes

```bash
npm test                                   # lógica pura (node:test)
python -P tests-browser/test_<nome>.py     # navegador (Playwright para Python, com o servidor no ar)
```

## Estrutura

```
src/lib/        estado da rolagem, níveis de aparelho, movimento (Lenis)
src/car/        montagem do carro, câmera, vista explodida, shader de sujeira
src/sections/   seções da página abaixo do topo
scripts/        captura dos quadros, divisão e inspeção do modelo 3D
tests/          testes de lógica
tests-browser/  testes de navegador
docs/           documento de design e plano de implementação
```

## Publicação

A branch `main` publica na Vercel a exportação estática de `dist/` (Node 22, preset **Other**, `"framework": null` no `vercel.json`).

## Créditos

- Modelo 3D "2021 BMW M4 Competition", de Ricy, licença [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/): [Sketchfab](https://sketchfab.com/3d-models/2021-bmw-m4-competition-d3f07b471d9f4a2c9a2acf79d88a3645). Usado aqui sem fins comerciais, como peça de portfólio.
- HDRI `studio_small_03`, [Poly Haven](https://polyhaven.com), CC0.
- Fontes Barlow Condensed e Inter, SIL Open Font License.

## Licença

O código está sob a [licença MIT](LICENSE). Modelo 3D, HDRI e fontes mantêm as licenças próprias indicadas acima. Empresa, preços e contatos são fictícios.
