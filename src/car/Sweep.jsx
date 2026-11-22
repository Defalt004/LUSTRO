import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { actState } from '../lib/acts';
import { sweepLine } from './dirtMaterial';

const COUNT = 260;

// Faixa de luz amarela que atravessa o carro e, no nível completo, gotas e espuma caindo atrás dela.
export default function Sweep({ progressRef, tier = 'completo' }) {
  const plane = useRef(null);
  const points = useRef(null);
  const seeds = useMemo(
    () => Array.from({ length: COUNT }, () => [Math.random() * 6 - 3, Math.random() * 2.6, Math.random() * 1.4, Math.random()]),
    [],
  );
  const positions = useMemo(() => new Float32Array(COUNT * 3), []);

  useFrame(({ clock }) => {
    const { sweep } = actState(progressRef?.current ?? 0);
    const active = sweep > 0 && sweep < 1;
    const z = sweepLine(sweep);
    if (plane.current) {
      plane.current.visible = active;
      plane.current.position.z = z;
    }
    if (points.current) {
      points.current.visible = active && tier === 'completo';
      if (points.current.visible) {
        const t = clock.elapsedTime;
        for (let i = 0; i < COUNT; i += 1) {
          const [x, y, behind, phase] = seeds[i];
          positions[i * 3] = x;
          positions[i * 3 + 1] = (y - ((t * (0.5 + phase)) % 2.6) + 2.6) % 2.6;
          positions[i * 3 + 2] = z + 0.1 + behind;
        }
        points.current.geometry.attributes.position.needsUpdate = true;
      }
    }
  });

  return (
    <>
      <mesh ref={plane} visible={false} position={[0, 1.2, 0]}>
        <planeGeometry args={[7, 3]} />
        <meshBasicMaterial color="#ffcc00" transparent opacity={0.16} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <points ref={points} visible={false} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#fff3b0" size={0.045} transparent opacity={0.85} depthWrite={false} />
      </points>
    </>
  );
}
