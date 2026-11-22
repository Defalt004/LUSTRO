// Uso: node scripts/split-model.mjs <entrada.glb> <saida.glb> [--analyze]
// Separa, em nós próprios, capô, porta-malas e para-choques (ver docs/modelo-bmw-analise.md).
// Não altera geometria nem materiais: só redistribui triângulos em novas primitivas/malhas/nós.
// O encoder Meshopt é registrado: a extensão EXT_meshopt_compression do arquivo é mantida na escrita.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const args = process.argv.slice(2);
const [input, output] = args.filter((a) => !a.startsWith('--'));
const analyze = args.includes('--analyze');
if (!input || (!output && !analyze)) { console.error('Uso: node scripts/split-model.mjs <entrada.glb> <saida.glb> [--analyze]'); process.exit(1); }

await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder,
});
const doc = await io.read(input);
const root = doc.getRoot();

const f = (v) => v.map((x) => +x.toFixed(3)).join(', ');
const findNode = (name) => {
  const l = root.listNodes().filter((n) => n.getName() === name);
  if (l.length !== 1) throw new Error(`Nó "${name}": ${l.length} encontrados`);
  return l[0];
};

// Triângulos da primitiva: [a,b,c] por índice.
function triangles(prim) {
  if (prim.getMode() !== 4) throw new Error('Primitiva não é TRIANGLES');
  const idx = prim.getIndices();
  const n = idx ? idx.getCount() : prim.getAttribute('POSITION').getCount();
  const get = idx ? (i) => idx.getScalar(i) : (i) => i;
  const out = [];
  for (let i = 0; i < n; i += 3) out.push([get(i), get(i + 1), get(i + 2)]);
  return out;
}

// Ilhas por conectividade de vértices (union-find).
function islands(tris, vcount, prim) {
  // Vértices duplicados (normais/UV) na mesma posição contam como o mesmo ponto (solda por posição).
  const pos = prim.getAttribute('POSITION'); const el = [0, 0, 0];
  const keyToRep = new Map(); const rep = new Int32Array(vcount);
  for (let i = 0; i < vcount; i++) {
    pos.getElement(i, el);
    const k = el.map((x) => Math.round(x * 1e5)).join(',');
    if (!keyToRep.has(k)) keyToRep.set(k, i);
    rep[i] = keyToRep.get(k);
  }
  tris = tris.map((t) => t.map((v) => rep[v]));
  const parent = new Int32Array(vcount).map((_, i) => i);
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  const union = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[a] = b; };
  for (const [a, b, c] of tris) { union(a, b); union(b, c); }
  const groups = new Map();
  tris.forEach((t, i) => { const r = find(t[0]); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(i); });
  return [...groups.values()].sort((x, y) => y.length - x.length);
}

function worldPos(node, prim) {
  const pos = prim.getAttribute('POSITION');
  const w = node.getWorldMatrix();
  const el = [0, 0, 0];
  const out = new Float64Array(pos.getCount() * 3);
  for (let i = 0; i < pos.getCount(); i++) {
    pos.getElement(i, el);
    out[i * 3] = w[0] * el[0] + w[4] * el[1] + w[8] * el[2] + w[12];
    out[i * 3 + 1] = w[1] * el[0] + w[5] * el[1] + w[9] * el[2] + w[13];
    out[i * 3 + 2] = w[2] * el[0] + w[6] * el[1] + w[10] * el[2] + w[14];
  }
  return out;
}

function bboxOf(tris, ids, wp) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const i of ids) for (const v of tris[i]) for (let k = 0; k < 3; k++) {
    min[k] = Math.min(min[k], wp[v * 3 + k]); max[k] = Math.max(max[k], wp[v * 3 + k]);
  }
  return { min, max };
}
const centroid = (t, wp, k) => (wp[t[0] * 3 + k] + wp[t[1] * 3 + k] + wp[t[2] * 3 + k]) / 3;

// Cria nova primitiva com apenas os triângulos `ids` (reindexada), mesmos atributos/material/tipos.
function extract(prim, tris, ids) {
  const remap = new Map();
  const order = [];
  const indices = [];
  for (const i of ids) for (const v of tris[i]) {
    if (!remap.has(v)) { remap.set(v, order.length); order.push(v); }
    indices.push(remap.get(v));
  }
  const np = doc.createPrimitive().setMode(4).setMaterial(prim.getMaterial());
  const mkAcc = (src, data) => doc.createAccessor(src.getName()).setType(src.getType())
    .setNormalized(src.getNormalized()).setArray(data);
  for (const sem of prim.listSemantics()) {
    const src = prim.getAttribute(sem);
    const es = src.getElementSize();
    const data = new (src.getArray().constructor)(order.length * es);
    const arr = src.getArray();
    order.forEach((v, j) => { for (let k = 0; k < es; k++) data[j * es + k] = arr[v * es + k]; });
    np.setAttribute(sem, mkAcc(src, data));
  }
  const IdxArr = order.length > 65535 ? Uint32Array : Uint16Array;
  np.setIndices(doc.createAccessor().setType('SCALAR').setArray(new IdxArr(indices)));
  return np;
}

// Tira `ids` do nó-fonte e cria novo nó irmão com mesmo TRS (mesma matriz mundial).
function splitOut(srcNode, newName, groups) {
  // groups: [{prim, tris, ids}]
  const newMesh = doc.createMesh(newName);
  for (const g of groups) {
    newMesh.addPrimitive(extract(g.prim, g.tris, g.ids));
  }
  const node = doc.createNode(newName).setMesh(newMesh)
    .setTranslation(srcNode.getTranslation()).setRotation(srcNode.getRotation()).setScale(srcNode.getScale());
  srcNode.getParentNode().addChild(node);
  return node;
}

function removeFromSource(srcNode, removals) {
  // removals: Map(prim -> Set(ids de triângulos)). Reconstrói primitivas restantes; remove vazias.
  const mesh = srcNode.getMesh();
  for (const prim of mesh.listPrimitives()) {
    const rm = removals.get(prim);
    if (!rm || rm.size === 0) continue;
    const tris = triangles(prim);
    const keep = tris.map((_, i) => i).filter((i) => !rm.has(i));
    mesh.removePrimitive(prim);
    if (keep.length) mesh.addPrimitive(extract(prim, tris, keep));
    prim.dispose();
  }
  if (mesh.listPrimitives().length === 0) {
    // Nada sobrou: mantém o nó (nome original preservado) mas sem malha vazia.
    srcNode.setMesh(null);
    if (mesh.listParents().filter((p) => p.propertyType === 'Node').length === 0) mesh.dispose();
  }
}

const report = [];
function describe(name, node, groups) {
  let t = 0; const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const g of groups) {
    t += g.ids.length;
    const b = bboxOf(g.tris, g.ids, g.wp);
    for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], b.min[k]); max[k] = Math.max(max[k], b.max[k]); }
  }
  // O mundo do glb ainda não quantizado/compacto: multiplicação já inclui nós pais.
  report.push(`${name}: ${t} tris, bbox min(${f(min)}) max(${f(max)})`);
}

// ---------- Body ----------
const bodyNode = findNode('Body_Material #692_0');
const bodyPrim = bodyNode.getMesh().listPrimitives();
if (bodyPrim.length !== 1) throw new Error('Body deveria ter 1 primitiva');
const bp = bodyPrim[0];
const bTris = triangles(bp);
const bWp = worldPos(bodyNode, bp);
const bIsl = islands(bTris, bp.getAttribute('POSITION').getCount(), bp);

if (analyze) {
  console.log('Ilhas Body #692_0:');
  for (const ids of bIsl) { const b = bboxOf(bTris, ids, bWp); console.log(` ${ids.length} tris min(${f(b.min)}) max(${f(b.max)})`); }
}
// Capô: ilha com bbox do capô (x -1,10..1,11; y 0,99..1,36; z 1,14..3,14) e ~812 tris.
const hoodIsl = bIsl.find((ids) => {
  const b = bboxOf(bTris, ids, bWp);
  return ids.length > 700 && ids.length < 900 && b.min[2] > 1.0 && b.max[2] < 3.3 && b.min[1] > 0.9 && b.max[1] < 1.5;
});
if (!hoodIsl) throw new Error('Ilha do capô não encontrada');
const hoodSet = new Set(hoodIsl);
// Porta-malas (tampa): o corte pedido (z < -2,2 e y > 1,1) também pegava as laterais traseiras
// (|x| 0,9..1,3, ~174 tris) e a face traseira (y 1,1..1,23). Ajustado: |x| < 0,86 e y > 1,23.
const trunkIds = bTris.map((_, i) => i).filter((i) => !hoodSet.has(i)
  && centroid(bTris[i], bWp, 2) < -2.2 && centroid(bTris[i], bWp, 1) > 1.23
  && Math.abs(centroid(bTris[i], bWp, 0)) < 0.86);
if (analyze) { const b = bboxOf(bTris, trunkIds, bWp); console.log(`Trunk candidato: ${trunkIds.length} tris min(${f(b.min)}) max(${f(b.max)})`); }

// ---------- Bumpers ----------
const bumpNode = findNode('bumpers_Material #692_0');
const bump = bumpNode.getMesh().listPrimitives();
if (bump.length !== 1) throw new Error('bumpers deveria ter 1 primitiva');
const kp = bump[0];
const kTris = triangles(kp);
const kWp = worldPos(bumpNode, kp);
const kIsl = islands(kTris, kp.getAttribute('POSITION').getCount(), kp);
if (analyze) for (const ids of kIsl) { const b = bboxOf(kTris, ids, kWp); console.log(`Bumper ilha ${ids.length} tris min(${f(b.min)}) max(${f(b.max)})`); }
if (kIsl.length !== 2) throw new Error(`bumpers: esperadas 2 ilhas, achei ${kIsl.length}`);
const front = kIsl.find((ids) => bboxOf(kTris, ids, kWp).min[2] > 0);
const rear = kIsl.find((ids) => bboxOf(kTris, ids, kWp).max[2] < 0);
if (!front || !rear) throw new Error('Não distingui frente/trás');

if (analyze) process.exit(0);

// ---------- Aplicar ----------
const mk = (prim, tris, wp, ids) => [{ prim, tris, wp, ids }];
const parts = [
  ['Hood', bodyNode, mk(bp, bTris, bWp, hoodIsl)],
  ['Trunk', bodyNode, mk(bp, bTris, bWp, trunkIds)],
  ['Bumper_Front', bumpNode, mk(kp, kTris, kWp, front)],
  ['Bumper_Rear', bumpNode, mk(kp, kTris, kWp, rear)],
];
for (const [name, src, groups] of parts) { describe(name, src, groups); splitOut(src, name, groups); }
removeFromSource(bodyNode, new Map([[bp, new Set([...hoodIsl, ...trunkIds])]]));
removeFromSource(bumpNode, new Map([[kp, new Set([...front, ...rear])]]));

await io.write(output, doc);
console.log(report.join('\n'));
console.log(`Sobrou em Body #692_0: ${bTris.length - hoodIsl.length - trunkIds.length} tris`);
