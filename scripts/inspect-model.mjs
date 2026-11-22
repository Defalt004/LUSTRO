// Uso: node scripts/inspect-model.mjs <arquivo.glb> [--depth=N] [--bbox]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
import { MeshoptDecoder } from 'meshoptimizer';
import { statSync } from 'node:fs';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
if (!file) { console.error('Uso: node scripts/inspect-model.mjs <arquivo.glb> [--depth=N] [--bbox]'); process.exit(1); }
const maxDepth = Number((args.find((a) => a.startsWith('--depth=')) || '--depth=99').split('=')[1]);
const showBbox = args.includes('--bbox');

await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'meshopt.decoder': MeshoptDecoder,
});
const doc = await io.read(file);
const root = doc.getRoot();

const triCount = (mesh) => mesh.listPrimitives().reduce((s, p) => {
  const idx = p.getIndices();
  const n = idx ? idx.getCount() : (p.getAttribute('POSITION')?.getCount() ?? 0);
  return s + (p.getMode() === 4 ? n / 3 : 0);
}, 0);
const nodeTris = (node) => (node.getMesh() ? triCount(node.getMesh()) : 0) + node.listChildren().reduce((s, c) => s + nodeTris(c), 0);
const f = (v) => v.map((x) => +x.toFixed(3)).join(', ');

function bboxWorld(node) {
  let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  const visit = (n) => {
    const m = n.getMesh();
    if (m) {
      const w = n.getWorldMatrix();
      for (const p of m.listPrimitives()) {
        const a = p.getAttribute('POSITION'); if (!a) continue;
        const amin = a.getMin([]), amax = a.getMax([]);
        for (let i = 0; i < 8; i++) {
          const v = [i & 1 ? amax[0] : amin[0], i & 2 ? amax[1] : amin[1], i & 4 ? amax[2] : amin[2]];
          const x = w[0]*v[0]+w[4]*v[1]+w[8]*v[2]+w[12], y = w[1]*v[0]+w[5]*v[1]+w[9]*v[2]+w[13], z = w[2]*v[0]+w[6]*v[1]+w[10]*v[2]+w[14];
          min = [Math.min(min[0], x), Math.min(min[1], y), Math.min(min[2], z)];
          max = [Math.max(max[0], x), Math.max(max[1], y), Math.max(max[2], z)];
        }
      }
    }
    n.listChildren().forEach(visit);
  };
  visit(node);
  return min[0] === Infinity ? null : { min, max };
}

console.log(`Arquivo: ${file}`);
console.log(`Tamanho: ${(statSync(file).size / 1048576).toFixed(2)} MB`);
console.log(`Extensões usadas: ${root.listExtensionsUsed().map((e) => e.extensionName).join(', ') || '-'}`);
console.log('\n== Árvore de nós (nome [filhos] {malha: tris} pos local; tris da subárvore) ==');
function print(node, depth) {
  const m = node.getMesh();
  const r = node.getRotation(), s = node.getScale();
  const extra = [];
  if (Math.abs(r[0]) + Math.abs(r[1]) + Math.abs(r[2]) > 1e-6) extra.push(`rot(${f(r)})`);
  if (s.some((x) => Math.abs(x - 1) > 1e-6)) extra.push(`scale(${f(s)})`);
  let line = `${'  '.repeat(depth)}- ${node.getName() || '(sem nome)'} [${node.listChildren().length}]`;
  if (m) line += ` {malha "${m.getName()}": ${Math.round(triCount(m))} tris, ${m.listPrimitives().length} prims}`;
  line += ` pos(${f(node.getTranslation())}) ${extra.join(' ')}`;
  const total = nodeTris(node);
  if (node.listChildren().length) line += ` Σtris=${Math.round(total)}`;
  if (showBbox) { const b = bboxWorld(node); if (b) line += ` bbox min(${f(b.min)}) max(${f(b.max)})`; }
  console.log(line);
  if (depth < maxDepth) node.listChildren().forEach((c) => print(c, depth + 1));
}
for (const scene of root.listScenes()) {
  console.log(`Cena: ${scene.getName() || '(sem nome)'}`);
  scene.listChildren().forEach((n) => print(n, 0));
}

console.log('\n== Triângulos por malha ==');
let totalMesh = 0;
for (const m of root.listMeshes()) { const t = triCount(m); totalMesh += t; }
console.log(`Malhas: ${root.listMeshes().length}; triângulos (únicas): ${Math.round(totalMesh)}`);
console.log('\n== Triângulos por nó de topo (instanciado) ==');
let total = 0;
for (const scene of root.listScenes()) for (const n of scene.listChildren()) { const t = nodeTris(n); total += t; console.log(`${n.getName()}: ${Math.round(t)}`); }
console.log(`TOTAL (instanciado na cena): ${Math.round(total)}`);

console.log(`\n== Materiais: ${root.listMaterials().length} ==`);
const textures = root.listTextures();
console.log(`== Texturas: ${textures.length} ==`);
let sizeSum = 0;
for (const t of textures) {
  const sz = t.getSize() || [0, 0];
  const bytes = t.getImage()?.byteLength ?? 0; sizeSum += bytes;
  const users = root.listMaterials().filter((mat) => t && mat.listParents().includes(root) && textureUsedBy(mat, t)).map((x) => x.getName());
  console.log(`${t.getName() || t.getURI() || '(sem nome)'} ${sz[0]}x${sz[1]} ${t.getMimeType()} ${(bytes / 1048576).toFixed(2)} MB <- ${users.slice(0, 3).join(', ')}`);
}
console.log(`Soma das texturas: ${(sizeSum / 1048576).toFixed(2)} MB`);
function textureUsedBy(mat, tex) {
  return mat.listParents().some(() => true) && [
    mat.getBaseColorTexture(), mat.getNormalTexture(), mat.getOcclusionTexture(), mat.getEmissiveTexture(), mat.getMetallicRoughnessTexture(),
  ].includes(tex) || textureExt(mat, tex);
}
function textureExt(mat, tex) {
  return mat.listExtensions().some((e) => ['getClearcoatTexture','getClearcoatRoughnessTexture','getClearcoatNormalTexture','getTransmissionTexture','getSheenColorTexture','getSpecularTexture','getSpecularColorTexture'].some((k) => e[k]?.() === tex));
}
