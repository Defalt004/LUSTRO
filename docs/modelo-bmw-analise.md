# Análise do modelo BMW M4 Competition 2021

Origem: `BMW/2021_bmw_m4_competition.glb` (19,1 MB, 117.180 triângulos, 312 nós, 202 malhas, 57 materiais, 18 texturas).
Final: `public/models/car.glb` (2,68 MB, mesmos 117.180 triângulos, 312 nós com os mesmos nomes, 50 materiais após deduplicação).
Inspeção: `node scripts/inspect-model.mjs public/models/car.glb [--depth=N] [--bbox]`.

## Orientação, escala e raiz

- Unidades: metros. Carro com cerca de 2,94 m de largura (inclui espelhos), 1,94 m de altura e 6,60 m de comprimento (bbox mundial x -1,49..1,45; y 0..1,94; z -3,28..3,32).
- Eixos: **+Y para cima, +Z é a frente** (faróis, grade e logo em z > 0), **+X é o lado esquerdo do carro** (volante em x positivo, direção à esquerda). -X é o lado direito.
- Raiz: `Sketchfab_model` tem rotação -90° em X e o filho `*.fbx` tem +90° em X e escala 0,025. As duas se anulam, então o resultado já fica com Y para cima. As peças têm escala 2,54 (algumas não uniforme) e rotações no próprio nó. O pivô de cada nó fica na origem do FBX, não no centro da peça: para dobradiças, use as posições abaixo ou crie grupos-pivô.
- O arquivo traz 1 animação `explode` (3 canais de rotação: `Driver_Door`, `Passenger_Door`, `Brake003`), útil como referência da abertura das portas.

## Peças-chave (nome real, posição mundial aproximada, eixo)

Posição mundial = posição local x 0,025 (a cadeia da raiz tem escala 0,025).

| Peça | Nó | Posição / bbox mundial | Dobradiça sugerida |
|---|---|---|---|
| Porta esquerda (motorista) | `Driver_Door` | origem (1,29; 0,91; 1,04); bbox x 0,83..1,44, y 0,38..1,80, z -0,75..1,23 | Eixo Y na borda dianteira (z ≈ 1,04..1,23, x ≈ 1,29). Abrir: rotação negativa em Y |
| Porta direita | `Passenger_Door` | origem (-1,29; 0,91; 1,04); x -1,43..-0,82 | Eixo Y na borda dianteira (x ≈ -1,29). Rotação positiva em Y |
| Capô | dentro de `Body` (ilha de 812 tris em `Body_Material #692_0`) | x -1,10..1,11, y 0,99..1,36, z 1,14..3,14 | Eixo X na borda traseira (z ≈ 1,14, y ≈ 1,3). Frente sobe com rotação negativa em X |
| Porta-malas | dentro de `Body` (colado na malha principal) | tampa em z -3,15..-2,2, y ≈ 1,2..1,45 | Eixo X na borda superior traseira (z ≈ -2,2, y ≈ 1,4). Rotação positiva em X |
| Roda frente esquerda (+X) | `Rim`, `tire07`, `tire06`, `brake disc`, `Brake` | centro ≈ (1,11; 0,47; 2,13) | Eixo X (eixo da roda); a pinça `Brake` não gira |
| Roda traseira esquerda (+X) | `Rim001`, `tire009`, `tire008`, `brake disc001`, `Brake001` | centro ≈ (1,12; 0,47; -1,79) | idem |
| Roda frente direita (-X) | `Rim002`, `tire013`, `tire012`, `brake disc002`, `Brake002` | centro ≈ (-1,14; 0,47; 2,16) | idem |
| Roda traseira direita (-X) | `Rim003`, `tire011`, `tire010`, `brake disc003`, `Brake003` | centro ≈ (-1,13; 0,47; -1,79) | idem |
| Para-choques | `bumpers` (dianteiro e traseiro na mesma malha) | dianteiro z 2,41..3,32; traseiro z -3,25..-2,13 | Sem dobradiça; deslocar em Z |
| Retrovisores | dentro de `Driver_Door` / `Passenger_Door` (materiais #698 e #932) | z 0,58..0,90, y 1,3..1,5, x até ±1,43 | Acompanham a porta |
| Faróis e lanternas | `headlight`, `headglass`, `glsslight`, `glsslight001`, `laseralumobj`, `tail`, `tailpiece`, `tailglass` | frente z > 2,5; traseira z < -2,4 | Deslocar em Z |
| Grade e logos | `grilles`, `fgrllpiece`, `Frontlogo`, `rear_logo`, `sidelogos` | frente z 3,2..3,3 | Deslocar em Z |
| Soleira, difusor, spoiler | `skirt`, `diffuser details`, `spoiler`, `rooffin` | | Deslocar em X ou Z |
| Escapamento | `exhausts`, `exhaust muffler` | z -3,2..-2,6, y 0,24..0,54 | Deslocar em -Z |
| Assoalho | `bottom` | y 0,20..0,99 | Deslocar em -Y |
| Vidros | `glass` (para-brisa e laterais num nó só) | | |

Cada nó de topo (filho de `RootNode`) tem um nó intermediário `Object_NNN` e depois as malhas por material.

## Interior, motor e chassi

- Interior presente: `seats` (13.244 tris), `rearseats`, `rear_seatbackrest`, `Dashboard`, `Steering Wheel` (3.693 tris), `InteriorAlcntr`, `seatbelt`, `interior_mirror`, `sunvisors`, `Object002` (revestimento interno), `plds`, `Box003`, `Plane003`.
- Motor: **não existe** (nenhum nó de motor, nem compartimento modelado sob o capô).
- Chassi: **não existe** como estrutura. Há só o `bottom` (460 tris, assoalho), freios (disco e pinça), escapamento e difusor.
- Placas e capturas de tela não estão no GLB (só na pasta `textures/` do `.gltf`). Existem os nós `Plate` e `platebolts`.

## Peças coladas numa malha só

1. **Capô, porta-malas, teto, para-lamas e laterais** ficam todos em `Body` (`Body_Material #692_0`, 3.831 tris). Por conectividade de vértices, o capô é uma ilha própria (812 tris). O restante (2.821 tris) é uma ilha só e contém a tampa do porta-malas, teto, para-lamas e colunas. Há ainda uma ilha de 144 tris perto de x -1,2, z -2,0.
2. **Para-choques dianteiro e traseiro**: `bumpers_Material #692_0` tem 2 ilhas separadas (dianteira 1.856 tris, traseira 1.413 tris); `#694_0` e `#697_0` também misturam frente e trás.
3. **Faróis e lanternas** estão em nós separados, mas cada nó traz esquerdo e direito juntos.
4. **Rodas**: cada uma é um conjunto de 5 nós soltos, sem nó pai; é preciso criar o grupo em código.

Proposta de separação (nada foi implementado):

- Capô: dividir `Body_Material #692_0` por ilhas de conectividade. Dá para fazer por script (gltf-transform), sem Blender, porque é uma ilha isolada.
- Porta-malas: não é ilha isolada. Cortar a tampa da ilha principal por região (z < -2,2 e y > 1,1) deixa borda aberta; o ideal é Blender (modo de edição, selecionar a tampa, `P` > Selecionar) com revisão visual.
- Para-choques: separar as 2 ilhas de `bumpers` por script (frente e traseira) e agrupar por material.
- Alternativa sem alterar a malha: deixar o `Body` como peça única e animar só portas, capô (depois de separado), rodas e para-choques.

## Peças separadas por script

Script: `node scripts/split-model.mjs <entrada.glb> <saida.glb> [--analyze]` (`--analyze` só lista ilhas e candidatos). Aplicado em `public/models/car.glb`; cópia anterior em `_modelos/car.before-split.glb` (ignorada pelo Git). O script registra o encoder Meshopt, então a saída já sai comprimida (não foi preciso rodar `gltf-transform`). Conectividade por solda de posição (vértices duplicados por normal/UV contam como o mesmo ponto), sem mudar geometria nem materiais; atributos reindexados por primitiva.

Cada novo nó é irmão do nó de origem (mesmo pai, mesmo TRS, logo mesma matriz mundial, conferido). Pais: `Body_Material #692_0` e `bumpers_Material #692_0` estão em `Object_5` e `Object_128`.

| Nó novo | Triângulos | bbox mundial (m) |
|---|---|---|
| `Hood` | 812 | x -1,102..1,106; y 0,989..1,360; z 1,139..3,140 |
| `Trunk` | 306 | x -0,896..0,899; y 1,226..1,536; z -3,146..-2,199 |
| `Bumper_Front` | 1.856 | x -1,335..1,339; y 0,258..1,055; z 2,411..3,321 |
| `Bumper_Rear` | 1.413 | x -1,335..1,339; y 0,415..1,141; z -3,253..-2,127 |

- `Body_Material #692_0` ficou com 2.713 tris (3.831 - 812 - 306). `bumpers_Material #692_0` não tem mais triângulos: o nó foi mantido, sem malha (para preservar os 312 nomes originais). Total: 316 nós, 117.180 tris, 50 materiais, 2,82 MB.
- Pivôs: a origem dos novos nós é a do nó de origem, não a da dobradiça (use grupo-pivô, como antes).

Incertezas:

- **Porta-malas**: o corte pedido (z < -2,2 e y > 1,1 pelo centróide) pegava 564 tris, incluindo as laterais traseiras (|x| 0,9..1,3, cerca de 174 tris) e a face traseira (y 1,1..1,23). Ajustado para z < -2,2, y > 1,23 e |x| < 0,86: 306 tris, só a tampa e o lábio. Não é ilha isolada: a borda é um corte por região, então pode haver trincas visíveis na linha de fechamento (junção com para-lamas e painel traseiro) quando a tampa abrir. Não conferido em renderização, só por bbox e contagem. O para-brisa traseiro e o teto não entram (vidro é outro nó; o teto fica em z > -1,76).
- **Para-choques**: só `bumpers_Material #692_0` (as 2 ilhas) foi separado. `#694_0` (1.298 tris), `#697_0` (754), `#698_0` (506) e `#738_0` (18) ainda misturam frente e trás e seguem no nó `bumpers`.
- **Capô**: a ilha tem borda inferior aberta (sem compartimento de motor), então ao abrir se vê o vazio.
- Ilhas pequenas de `Body` (144 tris perto de x -1,2, z -2,0, entre outras) ficaram onde estavam.

## Otimização aplicada

```
npx gltf-transform optimize BMW/2021_bmw_m4_competition.glb public/models/car.glb \
  --compress meshopt --flatten false --join false --instance false --palette false \
  --simplify false --texture-compress webp --texture-size 2048
```

- 19,1 MB para 2,68 MB. Texturas de 12,6 MB para 1,6 MB (a de 4096x4096 virou 2048x2048 WebP, 1,09 MB).
- Geometria com Meshopt (`EXT_meshopt_compression`) e `KHR_mesh_quantization`. No three.js, o `GLTFLoader` precisa de `MeshoptDecoder` (o `useGLTF` do drei já usa). Texturas WebP (`EXT_texture_webp`) funcionam nos navegadores atuais.
- Sem simplificação: 117.180 triângulos mantidos. Nomes e hierarquia idênticos ao original (312 nós, mesma lista de nomes, conferido).

## Riscos

- Pivôs dos nós não coincidem com os centros das peças.
- Escala e rotação nos nós (2,54; rotações de 90°; escala não uniforme nas rodas): gire o grupo-pivô da roda, não o nó.
- Vidros e faróis usam `BLEND` com `doubleSided`: possíveis problemas de ordenação de transparência.
- Sem motor, chassi ou compartimento do motor: a vista explodida mostrará vazio sob o capô.
- Capô e porta-malas agora em nós próprios (ver "Peças separadas por script"); a borda do porta-malas é corte por região.
- 50 materiais com clearcoat e specular: caro em celulares. Testar em 390 px.
- Licença não comercial: o site não pode ter fim comercial.

## Licença

- Modelo: "2021 BMW M4 Competition", autor Ricy (https://sketchfab.com/ngon_3d). Fonte: https://sketchfab.com/3d-models/2021-bmw-m4-competition-d3f07b471d9f4a2c9a2acf79d88a3645
- Licença: **CC-BY-NC-4.0** (http://creativecommons.org/licenses/by-nc/4.0/). Exige crédito ao autor e **proíbe uso comercial**. Texto original em `BMW/license.txt`.
- Texto de crédito exigido (copiar no site, por exemplo no rodapé):

> This work is based on "2021 BMW M4 Competition" (https://sketchfab.com/3d-models/2021-bmw-m4-competition-d3f07b471d9f4a2c9a2acf79d88a3645) by Ricy (https://sketchfab.com/ngon_3d) licensed under CC-BY-NC-4.0 (http://creativecommons.org/licenses/by-nc/4.0/)

- Como o arquivo foi modificado (compressão, texturas reduzidas), vale indicar "modificado para a web" junto ao crédito.
