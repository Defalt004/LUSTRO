import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { actState } from '../lib/acts';
import { chassisSegments, interiorSegments } from './skeletonShape';

const smooth = (t) => t * t * (3 - 2 * t);
const SHELL = new Set(['Body', 'Hood', 'Trunk', 'Driver_Door', 'Passenger_Door', 'Bumper_Front', 'Bumper_Rear', 'skirt', 'rooffin']);

const lineMaterial = (xray = false) =>
  new THREE.LineBasicMaterial({
    color: '#ff3326',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: !xray,
  });

function segmentsToGeometry(segments) {
  const points = segments.flat();
  return new THREE.BufferGeometry().setFromPoints(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
}

// Contorno das peças reais (acompanha cada peça quando ela se afasta), chassi e interior em linhas vermelhas.
export default function Skeleton({ scene, progressRef }) {
  const shellMaterial = useMemo(lineMaterial, []);
  const chassisMaterial = useMemo(() => lineMaterial(true), []);
  const interiorMaterial = useMemo(() => lineMaterial(true), []);
  const chassis = useMemo(() => new THREE.LineSegments(segmentsToGeometry(chassisSegments()), chassisMaterial), [chassisMaterial]);
  const interior = useMemo(() => new THREE.LineSegments(segmentsToGeometry(interiorSegments()), interiorMaterial), [interiorMaterial]);

  useEffect(() => {
    const added = [];
    scene.traverse((object) => {
      if (!SHELL.has(object.name)) return;
      object.traverse((child) => {
        if (!child.isMesh || child.material?.transparent) return;
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(child.geometry, 35), shellMaterial);
        edges.raycast = () => {};
        child.add(edges);
        added.push([child, edges]);
      });
    });
    return () => {
      for (const [parent, edges] of added) {
        parent.remove(edges);
        edges.geometry.dispose();
      }
    };
  }, [scene, shellMaterial]);

  useFrame(() => {
    const state = actState(progressRef?.current ?? 0);
    shellMaterial.opacity = smooth(state.explode) * 0.8;
    chassisMaterial.opacity = smooth(state.explode);
    interiorMaterial.opacity = smooth(state.open) * smooth(1 - state.assemble) * 0.9;
  });

  return (
    <>
      <primitive object={chassis} renderOrder={10} />
      <primitive object={interior} renderOrder={10} />
    </>
  );
}
