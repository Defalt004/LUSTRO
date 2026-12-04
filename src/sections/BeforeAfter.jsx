import { useCallback, useRef, useState } from 'react';

const clamp = (n) => Math.min(100, Math.max(0, n));

export default function BeforeAfter({ before, after, alt = 'Carro antes e depois da lavagem' }) {
  const box = useRef(null);
  const dragging = useRef(false);
  const touchStart = useRef(null);
  const [pos, setPos] = useState(50);
  const [failed, setFailed] = useState({ before: false, after: false });

  const fromPointer = useCallback((e) => {
    const rect = box.current.getBoundingClientRect();
    if (!rect.width) return;
    setPos(clamp(((e.clientX - rect.left) / rect.width) * 100));
  }, []);

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.pointerType === 'touch') touchStart.current = { x: e.clientX, y: e.clientY };
    dragging.current = true;
    try {
      box.current.setPointerCapture(e.pointerId);
    } catch {
      /* captura indisponível: o arraste continua enquanto o ponteiro estiver sobre o contêiner */
    }
    if (!touchStart.current) fromPointer(e);
  };
  const onPointerMove = (e) => {
    if (!dragging.current) return;
    if (touchStart.current) {
      const dx = Math.abs(e.clientX - touchStart.current.x);
      const dy = Math.abs(e.clientY - touchStart.current.y);
      if (dx < 8 || dx <= dy) return;
      touchStart.current = null;
    }
    fromPointer(e);
  };
  const endDrag = (e) => {
    dragging.current = false;
    touchStart.current = null;
    try {
      box.current.releasePointerCapture(e.pointerId);
    } catch {
      /* já liberado */
    }
  };

  const onKeyDown = (e) => {
    let next = null;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = pos - 5;
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = pos + 5;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = 100;
    if (next === null) return;
    e.preventDefault();
    setPos(clamp(next));
  };

  const fail = (which) => () => setFailed((f) => ({ ...f, [which]: true }));

  return (
    <div
      className="ba"
      ref={box}
      style={{ '--pos': `${pos}%` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      data-dragging={undefined}
    >
      <div className="ba__layer ba__layer--after">
        {failed.after || !after ? (
          <div className="ba__fallback ba__fallback--after" role="img" aria-label={alt} />
        ) : (
          <img src={after} alt={alt} loading="lazy" draggable="false" onError={fail('after')} />
        )}
        <span className="ba__tag ba__tag--after">Depois</span>
      </div>

      <div className="ba__layer ba__layer--before" aria-hidden="true">
        {failed.before || !before ? (
          <div className="ba__fallback ba__fallback--before" />
        ) : (
          <img src={before} alt="" loading="lazy" draggable="false" onError={fail('before')} />
        )}
        <span className="ba__tag ba__tag--before">Antes</span>
      </div>

      <div className="ba__line" aria-hidden="true" />
      <div
        className="ba__handle"
        role="slider"
        tabIndex={0}
        aria-label="Comparar antes e depois: arraste ou use as setas"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`${Math.round(pos)}% do antes visível`}
        onKeyDown={onKeyDown}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
