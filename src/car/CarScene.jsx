import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Environment, MeshReflectorMaterial, useGLTF } from '@react-three/drei';
import { actState } from '../lib/acts';
import { cameraFor } from './camera';
import { createDirt } from './dirtMaterial';
import { createRig } from './rig';
import Skeleton from './Skeleton';
import Sweep from './Sweep';

export const MODEL_URL = '/models/car.glb';
export const HDR_URL = '/hdr/studio.hdr';

function preparePaint(scene) {
  const paint = new Set();
  scene.traverse((object) => {
    if (!object.isMesh) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      if (material.name === 'Material_692') paint.add(material);
    }
  });
  for (const material of paint) {
    material.color.set('#b62932');
    material.metalness = 0.64;
    material.roughness = 0.21;
    material.clearcoat = 0.88;
    material.clearcoatRoughness = 0.14;
    material.clearcoatRoughnessMap = null;
  }
}

function Car({ progressRef, onModel }) {
  // Draco desligado: o GLB usa Meshopt (já ligado por padrão no drei).
  const { scene } = useGLTF(MODEL_URL, false);
  // A sujeira guarda posições de repouso: precisa nascer antes de o rig mover qualquer peça.
  const dirt = useMemo(() => {
    preparePaint(scene);
    return createDirt(scene);
  }, [scene]);
  const rig = useMemo(() => createRig(scene), [scene]);
  const last = useRef(-1);
  useEffect(() => {
    onModel?.(scene);
  }, [scene, onModel]);
  useFrame(() => {
    const progress = progressRef?.current ?? 0;
    if (progress === last.current) return;
    last.current = progress;
    const state = actState(progress);
    rig.apply(state);
    dirt.setSweep(state.sweep);
  });
  return (
    <>
      <primitive object={scene} />
      <Skeleton scene={scene} progressRef={progressRef} />
    </>
  );
}

function CameraRig({ progressRef }) {
  useFrame(({ camera, size, scene }) => {
    const { position, target } = cameraFor(actState(progressRef?.current ?? 0), size.width / size.height);
    camera.position.set(...position);
    camera.lookAt(...target);
    // A névoa acompanha a distância da câmera: sem isso o carro some quando ela recua.
    if (scene.fog) {
      const distance = Math.hypot(...position);
      scene.fog.near = distance + 3;
      scene.fog.far = distance + 18;
    }
  });
  return null;
}

function Lights({ progressRef }) {
  const spot = useRef(null);
  const red = useMemo(() => new THREE.Color('#e10600'), []);
  const white = useMemo(() => new THREE.Color('#ffffff'), []);
  useFrame(() => {
    if (spot.current) spot.current.color.lerpColors(red, white, actState(progressRef?.current ?? 0).assemble);
  });
  return (
    <>
      <ambientLight intensity={0.22} />
      <spotLight ref={spot} position={[-6, 2.2, 3]} angle={0.6} penumbra={1} intensity={80} color="#e10600" />
      <directionalLight position={[4, 6, 3]} intensity={1.2} color="#fff2e9" />
      <directionalLight position={[-3, 4, -5]} intensity={0.7} color="#c8ddff" />
    </>
  );
}

function Floor({ tier }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
      <planeGeometry args={[160, 160]} />
      {tier === 'completo' ? (
        <MeshReflectorMaterial
          color="#050505"
          resolution={512}
          blur={[300, 80]}
          mixBlur={1}
          mixStrength={12}
          roughness={1}
          metalness={0.3}
          mirror={0.35}
        />
      ) : (
        <meshStandardMaterial color="#121419" roughness={0.86} metalness={0.12} envMapIntensity={0.26} />
      )}
    </mesh>
  );
}

// Mede os fps dos 2 primeiros segundos e avisa o nível uma vez; avisa que há um quadro pronto.
function Probe({ onReady, onFps, updateFrame, visible }) {
  const state = useRef({ frames: 0, start: 0, ready: false, reported: false });
  const invalidate = useThree((canvas) => canvas.invalidate);
  useEffect(() => {
    if (!visible || !updateFrame) return undefined;
    updateFrame.current = invalidate;
    invalidate();
    return () => {
      if (updateFrame.current === invalidate) updateFrame.current = null;
    };
  }, [invalidate, updateFrame, visible]);

  useFrame(({ clock }) => {
    const s = state.current;
    if (!s.ready) {
      s.ready = true;
      s.start = clock.elapsedTime;
      onReady?.();
    }
    if (!onFps || !visible || s.reported) return;
    s.frames += 1;
    const elapsed = clock.elapsedTime - s.start;
    if (!s.reported && elapsed >= 2) {
      s.reported = true;
      onFps?.(s.frames / elapsed);
    } else {
      invalidate();
    }
  });
  return null;
}

export default function CarScene({ progressRef, updateFrame, tier = 'completo', onReady, onFps, onModel, onLost }) {
  const wrapper = useRef(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = wrapper.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '200px',
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const dpr = tier === 'completo' ? [1, 1.5] : 1;

  return (
    <div ref={wrapper} style={{ position: 'absolute', inset: 0 }} data-car-scene>
      <Canvas
        frameloop={visible ? 'demand' : 'never'}
        dpr={dpr}
        camera={{ position: [5.5, 1.7, 6.8], fov: 35, near: 0.1, far: 80 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            onLost?.();
          });
        }}
      >
        <color attach="background" args={['#0a0a0a']} />
        <fog attach="fog" args={['#0a0a0a', 9, 24]} />
        <Lights progressRef={progressRef} />
        <Suspense fallback={null}>
          <Environment files={HDR_URL} environmentIntensity={0.78} />
          <Car progressRef={progressRef} onModel={onModel} />
          <CameraRig progressRef={progressRef} />
          <Probe onReady={onReady} onFps={onFps} updateFrame={updateFrame} visible={visible} />
        </Suspense>
        <Sweep progressRef={progressRef} tier={tier} />
        <Floor tier={tier} />
      </Canvas>
    </div>
  );
}
