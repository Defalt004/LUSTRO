import { useEffect, useRef } from 'react';
import { ACTS, actState } from '../lib/acts';

const DIRECTORY = '/frames/mobile-v2';
const WIDTH = 720;
const HEIGHT = 540;
const COLUMNS = 4;
const FRAMES_PER_SHEET = 8;
const LAST_FRAME = 79;
const FIRST_MOVEMENT = ACTS[1].from;
export const MOBILE_POSTER = `${DIRECTORY}/capa.webp`;

function frameAt(progress) {
  const position = (progress - FIRST_MOVEMENT) / (1 - FIRST_MOVEMENT);
  return Math.min(LAST_FRAME, Math.max(0, Math.round(position * LAST_FRAME)));
}

function loadImage(src, priority) {
  const image = new Image();
  image.fetchPriority = priority;
  image.src = src;
  return image.decode().then(() => image);
}

export default function MobileSequence({ progressRef, updateFrame }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) return undefined;

    const sheets = new Map();
    let preview = null;
    let animation = 0;
    let disposed = false;
    let displayed = '';
    let displayedAct = 1;

    function loadSheet(index, priority) {
      if (index < 0 || index * FRAMES_PER_SHEET > LAST_FRAME || sheets.has(index)) return;
      const record = { image: null };
      sheets.set(index, record);
      loadImage(`${DIRECTORY}/quadros-${index}.webp`, priority).then((image) => {
        record.image = image;
        schedule();
      }).catch(() => {});
    }

    function draw(image, cell, key, act) {
      if (displayed === key) return;
      const x = (cell % COLUMNS) * WIDTH;
      const y = Math.floor(cell / COLUMNS) * HEIGHT;
      context.drawImage(image, x, y, WIDTH, HEIGHT, 0, 0, WIDTH, HEIGHT);
      displayed = key;
      displayedAct = act;
      canvas.dataset.frame = key;
    }

    function render() {
      animation = 0;
      const progress = progressRef.current;
      const frame = frameAt(progress);
      const act = actState(progress).act;
      const index = Math.floor(frame / FRAMES_PER_SHEET);
      const cell = frame % FRAMES_PER_SHEET;

      for (const loaded of sheets.keys()) {
        if (Math.abs(loaded - index) > 1) sheets.delete(loaded);
      }
      loadSheet(index, 'auto');
      if (cell >= 3) loadSheet(index + 1, 'low');
      if (cell <= 4) loadSheet(index - 1, 'low');

      const image = sheets.get(index)?.image;
      if (image) draw(image, cell, String(frame), act);
      else if (preview && displayedAct !== act) draw(preview, act - 1, `previa-${act}`, act);
    }

    function schedule() {
      if (!disposed && !animation) animation = requestAnimationFrame(render);
    }

    loadImage(`${DIRECTORY}/previas.webp`, 'low').then((image) => {
      preview = image;
      schedule();
    }).catch(() => {});

    updateFrame.current = schedule;
    schedule();
    return () => {
      disposed = true;
      updateFrame.current = null;
      cancelAnimationFrame(animation);
    };
  }, [progressRef, updateFrame]);

  return <canvas ref={canvasRef} className="hero-sequence" width={WIDTH} height={HEIGHT} aria-hidden="true" />;
}
