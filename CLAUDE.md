# CLAUDE.md — LUSTRO (Site04)

@CONTINUIDADE.md
@../AGENTS.md

Responda em português do Brasil, com acentuação correta. Termos técnicos e nomes de código ficam no original.

## O que é

Site demonstrativo de uma estética automotiva **fictícia** (nome provisório LUSTRO). Um carro 3D real (BMW M4 Competition 2021) chega sujo, abre, explode em vista explodida com o esqueleto em linhas vermelhas, é limpo por uma faixa de luz amarela e se monta de novo, tudo controlado pela rolagem. Abaixo do hero: serviços, antes e depois, processo, demo de vitrificação, pacotes, números, dúvidas, orçamento pelo WhatsApp e rodapé. Cores: preto `#0A0A0A`, vermelho `#E10600`, amarelo `#FFCC00`.

Como foi feito, o que atrasou e como acelerar os próximos projetos: vault, `Conhecimento/Sites - Como o Site04 foi feito e como acelerar os próximos.md`, e a seção "Projetos complexos" do `CLAUDE.md` da raiz.

## Stack e comandos

- Next 16.4.6 (Pages Router, JavaScript, CSS puro), React 19.3, `three`, `@react-three/fiber`, `@react-three/drei`, `gsap` (ScrollTrigger), `lenis`. Exportação estática para `dist/`. Node 22.
- `npm run build` (usa `--webpack`), `npm start` (http://127.0.0.1:4179/), `npm test` (testes de lógica pura em `tests/`).
- **Depois de cada build, reiniciar o servidor**: ele guarda a lista de arquivos em memória e serve o build antigo (chunks dão 404). No Windows, matar pela porta: `Get-NetTCPConnection -LocalPort 4179 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`; o `pkill` do Git Bash não encontra o processo.
- Testes de navegador (Playwright em Python): `python -P tests-browser/test_<nome>.py` com o servidor no ar. Use `-P`, não `-I`: o Playwright está no site do usuário do Python. Arquivos: `test_sequence`, `test_hero_static`, `test_motion`, `test_quote`, `test_review_fixes`; `shot.py` captura tela (`python -P tests-browser/shot.py saida.png 1440 900 <rolagem_px> <espera_s>`).
- `?tier=completo|leve|estatico` na URL força o nível. Os testes usam isso porque o WebGL por software mede poucos fps e rebaixaria o hero.
- Regerar `public/frames/*` e `public/share.jpg`: `python -P scripts/capture-frames.py` com o servidor no ar.

## Regras de código

- **CSS global só em `pages/_app.jsx`** (importar CSS global em componente quebra o build na Vercel). Os estilos ficam em `src/site.css`, `src/styles/base.css`, `sections.css`, `interactive.css` e `motion.css`.
- Textos e dados em `src/content.js` (`whatsappNumber` é placeholder). URL do site em `siteUrl`, em `pages/index.jsx`.
- **Estado puro da rolagem:** `src/lib/acts.js` (`actState`). Nada de acumular animação; o Hero só grava o progresso em `progressRef` e a cena desenha o estado. Peças em `src/car/rig.js` + `explode.config.js`, câmera em `camera.js`, sujeira em `dirtMaterial.js`, esqueleto em `Skeleton.jsx` e `skeletonShape.js`, faixa em `Sweep.jsx`.
- **Mover a rolagem só por `scrollToImmediate`** (`src/lib/motion.js`): o Lenis guarda a posição própria e reaplica a antiga por cima de `window.scrollTo`.
- O `GLTFLoader` troca espaços por `_` nos nomes dos nós (`brake disc` vira `brake_disc`); o rig já sanitiza.
- Animar só `transform`, `opacity`, `translate`, `rotate`, `scale`. Com `prefers-reduced-motion` ou sem JavaScript tudo fica visível e estático.
- Testes de navegador esperam condições, nunca tempos fixos. `page.wait_for_function` usa função (`() => ...`), porque a CSP bloqueia texto avaliado.

## Modelo 3D

- Original em `BMW/` e `_modelos/` (fora do Git); versão da web em `public/models/car.glb` (Meshopt, WebP 2048, ~2,9 MB). Peças `Hood`, `Trunk`, `Bumper_Front`, `Bumper_Rear` separadas por `scripts/split-model.mjs`. Análise em `docs/modelo-bmw-analise.md`.
- **Licença CC-BY-NC-4.0 (uso não comercial)**: decisão do Nicolas antes de publicar; se trocar o modelo, ajustar `explode.config.js`, `DIRTY_MATERIALS` em `dirtMaterial.js` e `SHELL` em `Skeleton.jsx`. Crédito obrigatório no rodapé (já em `credits`).
- Cache imutável de 1 ano em `/models`, `/hdr`, `/fonts`, `/frames`: ao trocar um arquivo, mude o nome.

## Pendências e bug conhecido

Ver o estado atual no `CONTINUIDADE.md`: licença do modelo, número do WhatsApp, indexação, teste em celular real, e o caso de perda de contexto WebGL no meio da sequência (a rolagem nem sempre é reposicionada; `test_review_fixes.py` falha nesse caso).

## Publicação

Na Vercel o site é **estático**: `vercel.json` com `"framework": null`, `buildCommand` e `outputDirectory: dist`. Nunca voltar para `"framework": "nextjs"`: o preset exige `routes-manifest.json`, que a exportação estática não gera (erro `NEXT_NO_ROUTES_MANIFEST`). `engines.node` fica `22.x`.

Só publicar (push na `main`) quando o Nicolas pedir; a Vercel publica sozinha. O remoto `origin` é [Defalt004/LUSTRO](https://github.com/Defalt004/LUSTRO) e o [site em produção](https://lustro-seven.vercel.app/) está no projeto `lustro` da Vercel. Confira o commit da `main` nos logs ao republicar. Seguir "Publicação" e "Indexação e compartilhamento" do `CLAUDE.md` da raiz e o `docs/seguranca-site04.md`.
