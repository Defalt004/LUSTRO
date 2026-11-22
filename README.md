# LUSTRO — Estética Automotiva (site 04 do portfólio)

Site demonstrativo de uma empresa **fictícia** de estética automotiva. Um carro 3D real chega sujo, abre, explode em vista explodida com o esqueleto em linhas vermelhas, é limpo por uma faixa de luz e se monta de novo, tudo controlado pela rolagem.

- Next 16 (Pages Router) com exportação estática para `dist/`, React Three Fiber, GSAP e Lenis.
- `npm run build`, `npm start` (http://127.0.0.1:4179/), `npm test`.
- Detalhes, decisões e pendências: `CONTINUIDADE.md`. Design: `docs/superpowers/specs/`. Plano: `docs/superpowers/plans/`.

## Publicação

- [Site em produção](https://lustro-seven.vercel.app/) na Vercel.
- A branch `main` publica a exportação estática de `dist/` com Node.js 22.x. O preset da Vercel é **Other** (`"framework": null` no `vercel.json`).

## Créditos

- Modelo 3D "2021 BMW M4 Competition" de Ricy, licença CC-BY-NC-4.0 (ver pendência de licença em `CONTINUIDADE.md`): https://sketchfab.com/3d-models/2021-bmw-m4-competition-d3f07b471d9f4a2c9a2acf79d88a3645
- HDRI `studio_small_03`, Poly Haven, CC0.
- Fontes Barlow Condensed e Inter (SIL OFL), em `public/fonts/`.
