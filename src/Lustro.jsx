import dynamic from 'next/dynamic';
import { useRef } from 'react';

const CarScene = dynamic(() => import('./car/CarScene'), { ssr: false });

export default function Lustro() {
  const progressRef = useRef(0);
  return (
    <main>
      <section style={{ position: 'relative', height: '100vh' }}>
        <CarScene progressRef={progressRef} tier="completo" />
      </section>
    </main>
  );
}
