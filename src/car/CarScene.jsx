import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, MeshReflectorMaterial, useGLTF } from '@react-three/drei';

export const MODEL_URL = '/models/car.glb';
export const HDR_URL = '/hdr/studio.hdr';

function Car({ onModel }) {
  // Draco desligado: o GLB usa Meshopt (já ligado por padrão no drei).
  const { scene } = useGLTF(MODEL_URL, false);
  useEffect(() => {
    onModel?.(scene);
  }, [scene, onModel]);
  return <primitive object={scene} />;
}

function Floor({ tier }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
      <planeGeometry args={[40, 40]} />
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
        <meshStandardMaterial color="#0a0a0a" roughness={0.6} metalness={0.4} />
      )}
    </mesh>
  );
}

// Mede os fps dos 2 primeiros segundos e avisa o nível uma vez; avisa que há um quadro pronto.
function Probe({ onReady, onFps }) {
  const state = useRef({ frames: 0, start: 0, ready: false, reported: false });
  useFrame(({ clock }) => {
    const s = state.current;
    if (!s.ready) {
      s.ready = true;
      s.start = clock.elapsedTime;
      onReady?.();
    }
    s.frames += 1;
    const elapsed = clock.elapsedTime - s.start;
    if (!s.reported && elapsed >= 2) {
      s.reported = true;
      onFps?.(s.frames / elapsed);
    }
  });
  return null;
}

export default function CarScene({ progressRef, tier = 'completo', onReady, onFps, onModel }) {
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
        frameloop={visible ? 'always' : 'never'}
        dpr={dpr}
        camera={{ position: [5.5, 1.7, 6.8], fov: 35, near: 0.1, far: 80 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ camera }) => camera.lookAt(0, 0.75, 0)}
      >
        <color attach="background" args={['#0a0a0a']} />
        <fog attach="fog" args={['#0a0a0a', 9, 24]} />
        <ambientLight intensity={0.15} />
        <spotLight position={[-6, 2.2, 3]} angle={0.6} penumbra={1} intensity={80} color="#e10600" />
        <directionalLight position={[4, 6, 3]} intensity={0.6} color="#ffffff" />
        <Suspense fallback={null}>
          <Environment files={HDR_URL} environmentIntensity={0.5} />
          <Car onModel={onModel} />
          <Probe onReady={onReady} onFps={onFps} />
        </Suspense>
        <Floor tier={tier} />
      </Canvas>
    </div>
  );
}
