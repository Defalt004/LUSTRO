import { useEffect, useRef, useState } from 'react';

const MODES = {
  // px e segundos. protected: pequenas, redondas, rápidas, sem rastro.
  on: { rMin: 2.2, rMax: 4.2, vMin: 260, vMax: 460, squash: 1, trail: 0, max: 34, spawn: 14 },
  // unprotected: grandes, achatadas, lentas, com rastro.
  off: { rMin: 6, rMax: 11, vMin: 22, vMax: 58, squash: 0.72, trail: 1, max: 20, spawn: 4 },
};

const rand = (a, b) => a + Math.random() * (b - a);

export default function Vitrification() {
  const wrap = useRef(null);
  const canvasRef = useRef(null);
  const [protectedOn, setProtectedOn] = useState(true);
  const modeRef = useRef(true);
  const apiRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = wrap.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    const streak = document.createElement('canvas');
    const sctx = streak.getContext('2d');
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');

    let w = 0;
    let h = 0;
    let dpr = 1;
    let drops = [];
    let raf = 0;
    let last = 0;
    let visible = false;
    let acc = 0;

    const cfg = () => (modeRef.current ? MODES.on : MODES.off);

    const makeDrop = (y) => {
      const c = cfg();
      const r = rand(c.rMin, c.rMax);
      return {
        x: rand(r, Math.max(r + 1, w - r)),
        y: y ?? -r * 2,
        r,
        v: rand(c.vMin, c.vMax),
        stick: 0,
        wob: rand(0, 6.28),
      };
    };

    const seed = () => {
      const c = cfg();
      drops = [];
      const n = Math.round(c.max * 0.6);
      for (let i = 0; i < n; i += 1) drops.push(makeDrop(rand(0, h)));
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.clearRect(0, 0, streak.width, streak.height);
    };

    const drawPanel = () => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#16161a');
      g.addColorStop(0.5, '#050506');
      g.addColorStop(1, '#101014');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // reflexo suave de estúdio
      const s = ctx.createLinearGradient(0, 0, w, 0);
      s.addColorStop(0, 'rgba(255,255,255,0)');
      s.addColorStop(0.35, 'rgba(255,255,255,0.07)');
      s.addColorStop(0.5, 'rgba(255,255,255,0.02)');
      s.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = s;
      ctx.fillRect(0, 0, w, h * 0.55);
    };

    const drawDrop = (d) => {
      const c = cfg();
      const rx = d.r * (c.squash < 1 ? 1.28 : 1);
      const ry = d.r * (c.squash < 1 ? c.squash : 1.15);
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(150,185,215,0.16)';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(210,230,250,0.42)';
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(d.x - rx * 0.3, d.y - ry * 0.35, rx * 0.28, ry * 0.2, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fill();
    };

    const render = () => {
      drawPanel();
      if (cfg().trail) ctx.drawImage(streak, 0, 0, w, h);
      drops.forEach(drawDrop);
    };

    const step = (dt) => {
      const c = cfg();
      acc += dt * c.spawn;
      while (acc >= 1) {
        acc -= 1;
        if (drops.length < c.max) drops.push(makeDrop());
      }
      if (c.trail) {
        // o rastro some bem devagar
        sctx.setTransform(1, 0, 0, 1, 0, 0);
        sctx.globalCompositeOperation = 'destination-out';
        sctx.fillStyle = 'rgba(0,0,0,0.006)';
        sctx.fillRect(0, 0, streak.width, streak.height);
        sctx.globalCompositeOperation = 'source-over';
        sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      drops = drops.filter((d) => {
        let v = d.v;
        if (c.trail) {
          // para e anda: a gota grande agarra no painel
          d.stick -= dt;
          if (d.stick <= 0 && Math.random() < dt * 0.9) d.stick = rand(0.3, 0.9);
          if (d.stick > 0) v *= 0.1;
        } else {
          d.x += Math.sin(d.wob + d.y * 0.05) * 6 * dt;
        }
        const ny = d.y + v * dt;
        if (c.trail) {
          sctx.strokeStyle = 'rgba(170,200,225,0.3)';
          sctx.lineWidth = d.r * 1.1;
          sctx.lineCap = 'round';
          sctx.beginPath();
          sctx.moveTo(d.x, d.y);
          sctx.lineTo(d.x, ny);
          sctx.stroke();
        }
        d.y = ny;
        return d.y - d.r < h + 4;
      });
    };

    const frame = (t) => {
      raf = 0;
      if (!visible || document.hidden || mq.matches) return;
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      step(dt);
      render();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf || !visible || document.hidden || mq.matches) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      streak.width = canvas.width;
      streak.height = canvas.height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      render();
    };

    apiRef.current = () => {
      seed();
      render();
      start();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0.1 },
    );
    io.observe(host);

    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    const onMotion = () => {
      if (mq.matches) {
        stop();
        render();
      } else start();
    };
    mq.addEventListener('change', onMotion);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      mq.removeEventListener('change', onMotion);
      apiRef.current = null;
    };
  }, []);

  const toggle = () => {
    const next = !protectedOn;
    modeRef.current = next;
    setProtectedOn(next);
    if (apiRef.current) apiRef.current();
  };

  return (
    <div className="vit">
      <div className="vit__stage" ref={wrap}>
        <canvas
          ref={canvasRef}
          className="vit__canvas"
          role="img"
          aria-label={
            protectedOn
              ? 'Painel preto com proteção: gotas pequenas e redondas escorrem rápido e o painel fica limpo.'
              : 'Painel preto sem proteção: gotas grandes e achatadas escorrem devagar e deixam rastro.'
          }
        />
      </div>
      <div className="vit__bar">
        <button type="button" className="vit__toggle" aria-pressed={protectedOn} onClick={toggle}>
          <span className="vit__switch" aria-hidden="true" />
          <span className="vit__label">{protectedOn ? 'Com proteção' : 'Sem proteção'}</span>
        </button>
        <p className="vit__note" aria-live="polite">
          {protectedOn ? 'A água forma gotas e sai sozinha.' : 'A água agarra, escorre devagar e marca.'}
        </p>
      </div>
    </div>
  );
}
