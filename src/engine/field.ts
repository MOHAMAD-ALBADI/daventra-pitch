import { MARK, MARK_VIEWBOX } from '../brand/logo';

/**
 * The alert field: every square is one alert. Signal squares settle into the
 * DAVENTRA mark; noise squares fade away. Draws only while moving, then stops.
 */
interface Tile { sx: number; sy: number; tx: number; ty: number; delay: number; signal: boolean; fold: boolean; }

export interface FieldOptions {
  /** Where the mark lands, in canvas pixels. */
  box: { x: number; y: number; size: number };
  ink: string;
  accent: string;
  noise: string;
  cell?: number;
  noiseCount?: number;
}

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const DURATION = 1500;

export function createField(canvas: HTMLCanvasElement, o: FieldOptions) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { play: (_instant: boolean) => {}, stop: () => {} };
  const { width: W, height: H } = canvas;
  const cell = o.cell ?? 14;
  const scale = o.box.size / MARK_VIEWBOX.w;
  const rand = rng(20261214);

  const probe = document.createElement('canvas').getContext('2d')!;
  const paths = [
    { p: new Path2D(MARK.ribbon), fold: false },
    { p: new Path2D(MARK.chevron), fold: false },
    { p: new Path2D(MARK.fold), fold: true },
  ];
  const tiles: Tile[] = [];
  for (let y = 0; y < MARK_VIEWBOX.h * scale; y += cell) {
    for (let x = 0; x < o.box.size; x += cell) {
      const vx = (x + cell / 2) / scale + MARK_VIEWBOX.x;
      const vy = (y + cell / 2) / scale + MARK_VIEWBOX.y;
      const hit = paths.find((q) => probe.isPointInPath(q.p, vx, vy));
      if (!hit) continue;
      tiles.push({ sx: rand() * W, sy: rand() * H, tx: o.box.x + x, ty: o.box.y + y, delay: rand() * 700, signal: true, fold: hit.fold });
    }
  }
  for (let i = 0; i < (o.noiseCount ?? 260); i++) {
    const sx = rand() * W;
    const sy = rand() * H;
    tiles.push({ sx, sy, tx: sx + (rand() - 0.5) * 160, ty: sy + 60 + rand() * 120, delay: rand() * 900, signal: false, fold: false });
  }

  let raf = 0;
  const draw = (t: number) => {
    ctx.clearRect(0, 0, W, H);
    for (const tile of tiles) {
      const k = ease(Math.min(1, Math.max(0, (t - 250 - tile.delay) / DURATION)));
      const x = tile.sx + (tile.tx - tile.sx) * k;
      const y = tile.sy + (tile.ty - tile.sy) * k;
      if (tile.signal) {
        ctx.globalAlpha = 0.35 + 0.65 * k;
        ctx.fillStyle = k > 0.55 ? (tile.fold ? o.accent : o.ink) : o.noise;
      } else {
        ctx.globalAlpha = 0.55 * (1 - k);
        ctx.fillStyle = o.noise;
      }
      if (ctx.globalAlpha > 0.01) ctx.fillRect(x, y, cell - 3, cell - 3);
    }
    ctx.globalAlpha = 1;
  };
  const END = 250 + 900 + DURATION;

  return {
    play(instant: boolean) {
      cancelAnimationFrame(raf);
      if (instant) return draw(END);
      const start = performance.now();
      const loop = (now: number) => {
        const t = now - start;
        draw(t);
        if (t < END) raf = requestAnimationFrame(loop);
      };
      draw(0);
      raf = requestAnimationFrame(loop);
    },
    stop() {
      cancelAnimationFrame(raf);
    },
  };
}
