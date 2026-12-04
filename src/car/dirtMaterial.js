import * as THREE from 'three';

// A faixa de limpeza é um plano em z (mundo): atrás dela (z maior) está limpo, à frente (z menor) sujo.
// Anda da frente (+Z) para a traseira (-Z). A cena inclui peças explodidas, por isso o intervalo é largo.
export const SWEEP_START = 5.6;
export const SWEEP_END = -5.6;

export function sweepLine(sweep) {
  const s = Math.min(1, Math.max(0, sweep));
  return SWEEP_START + (SWEEP_END - SWEEP_START) * s;
}

// Materiais de pintura e rodas que ganham sujeira (nomes do GLB).
export const DIRTY_MATERIALS = [
  'Material_692',
  'Material_694',
  'Material_697',
  'Material_698',
  'Material_753',
  'Material_362',
  'Material_751',
  'Material_752',
];

const uniforms = { uSweepZ: { value: SWEEP_START } };

const NOISE = /* glsl */ `
float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ return 0.5 * vnoise(p) + 0.3 * vnoise(p * 2.3) + 0.2 * vnoise(p * 5.1); }
`;

function patch(material) {
  const paint = material.name === 'Material_692';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSweepZ = uniforms.uSweepZ;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 restPos;\nvarying vec3 vRest;\nvarying vec3 vWorldPos;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvRest = restPos;\nvWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vRest;\nvarying vec3 vWorldPos;\nuniform float uSweepZ;\n${NOISE}`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float lowness = clamp(1.0 - vRest.y / 1.3, 0.0, 1.0);
        float grime = ${paint
          ? 'smoothstep(0.28, 0.69, fbm(vRest * 4.8) * 0.76 + lowness * 0.35)'
          : 'smoothstep(0.15, 0.55, fbm(vRest * 6.0) * 0.8 + 0.55 * lowness + 0.2)'};
        float dirtySide = 1.0 - smoothstep(uSweepZ - 0.12, uSweepZ + 0.12, vWorldPos.z);
        float dirty = clamp(grime * dirtySide, 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.038, 0.027, 0.021), dirty * ${paint ? '0.68' : '0.92'});`,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.95, dirty);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= (1.0 - dirty);')
      .replace(
        '#include <lights_physical_fragment>',
        '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= (1.0 - dirty);\n#endif',
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float band = exp(-pow((vWorldPos.z - uSweepZ) / 0.07, 2.0));
        totalEmissiveRadiance += vec3(1.0, 0.8, 0.0) * band * 1.6 * step(-5.0, uSweepZ) * step(uSweepZ, 5.0);`,
      );
  };
  // O mapa de rugosidade do verniz (reduzido na otimização) deixava manchas brancas: carro limpo = verniz liso.
  if (material.clearcoatRoughnessMap) {
    material.clearcoatRoughnessMap = null;
    material.clearcoatRoughness = 0.03;
  }
  material.customProgramCacheKey = () => `lustro-dirt-${paint ? 'paint' : 'trim'}`;
  material.needsUpdate = true;
}

// Guarda a posição de repouso (mundo) de cada vértice: o ruído e a "altura" ficam colados na peça
// mesmo quando ela se afasta na explosão. Chamar ANTES de mover qualquer peça.
function addRestPositions(root, names) {
  const v = new THREE.Vector3();
  root.updateMatrixWorld(true);
  root.traverse((object) => {
    if (!object.isMesh) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    if (!materials.some((m) => names.has(m.name))) return;
    const geometry = object.geometry;
    if (geometry.getAttribute('restPos')) return;
    const position = geometry.getAttribute('position');
    const rest = new Float32Array(position.count * 3);
    for (let i = 0; i < position.count; i += 1) {
      v.fromBufferAttribute(position, i).applyMatrix4(object.matrixWorld);
      rest.set([v.x, v.y, v.z], i * 3);
    }
    geometry.setAttribute('restPos', new THREE.BufferAttribute(rest, 3));
  });
}

export function createDirt(root, names = DIRTY_MATERIALS) {
  const set = new Set(names);
  addRestPositions(root, set);
  const patched = new Set();
  root.traverse((object) => {
    if (!object.isMesh) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      if (set.has(material.name) && !patched.has(material)) {
        patch(material);
        patched.add(material);
      }
    }
  });
  return {
    patched: patched.size,
    setSweep(sweep) {
      uniforms.uSweepZ.value = sweepLine(sweep);
    },
  };
}
