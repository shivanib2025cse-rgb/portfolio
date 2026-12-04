import { useEffect, useRef } from "react";

/*
  ASCII flowers growing up both sides of the page, drawn in text
  characters on the same grid as the butterflies. Stems sway gently,
  blossoms turn slowly, and flowers lean away from the cursor.
  They stay in the side margins so the content stays readable,
  and are left out on screens too narrow to have side margins.
*/

const CELL_W = 8;
const CELL_H = 12;
const FONT = '11px "JetBrains Mono", "Fira Code", ui-monospace, Menlo, monospace';
const CONTENT_WIDTH = 1152; // Tailwind max-w-6xl, used by the sections

const COLORS = {
  stem: [139, 92, 246], // violet-500 #8b5cf6
  leaf: [167, 139, 250], // violet-400 #a78bfa
  petal: [196, 181, 253], // violet-300 #c4b5fd
  edge: [167, 139, 250], // violet-400 #a78bfa
  centre: [221, 214, 254], // violet-200 #ddd6fe
};
const rgba = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`;

function makeFlowers(width, height) {
  const side = (width - CONTENT_WIDTH) / 2;
  // Phones and tablets have no side margins: no flowers there
  if (side < 36) return [];
  const perSide = side < 90 ? 1 : side < 130 ? 2 : 3;
  const small = side < 90;
  const flowers = [];

  for (const dir of [-1, 1]) {
    for (let i = 0; i < perSide; i++) {
      // Spread the flowers across the side margin
      const offset =
        perSide === 1 ? side / 2 : 30 + ((side - 40) * (i + 0.5)) / perSide;
      const baseX = dir < 0 ? offset : width - offset;
      const heights = perSide === 1 ? [0.5] : perSide === 2 ? [0.5, 0.3] : [0.62, 0.42, 0.28];
      const tall = heights[i] + Math.random() * 0.08;
      const radius = small
        ? Math.min(22, side / 2 - 6)
        : perSide === 2
          ? 26 + Math.random() * 6
          : 34 + Math.random() * 14;
      flowers.push({
        baseX,
        // lean towards the edge of the screen, away from the content
        lean: small ? 0 : dir * (4 + Math.random() * 12),
        h: tall * height,
        radius,
        petals: 5 + Math.floor(Math.random() * 3),
        spin: (Math.random() - 0.5) * 0.25,
        phase: Math.random() * Math.PI * 2,
        push: 0,
        alpha: 0.75,
      });
    }
  }
  return flowers;
}

export default function AsciiFlowers() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let flowers = [];
    let frame;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      flowers = makeFlowers(width, height);
    };

    // Each character is drawn once per cell, snapped to the grid
    const put = (drawn, x, y, ch, color, alpha) => {
      const col = Math.floor(x / CELL_W);
      const row = Math.floor(y / CELL_H);
      const key = col * 10000 + row;
      if (drawn.has(key)) return;
      drawn.add(key);
      ctx.fillStyle = rgba(color, alpha);
      ctx.fillText(ch, col * CELL_W + CELL_W / 2, row * CELL_H + CELL_H / 2);
    };

    const drawFlower = (f, t) => {
      const drawn = new Set();
      const sway = reduceMotion ? 0 : Math.sin(t * 0.7 + f.phase) * 0.6;

      const x0 = f.baseX;
      const y0 = height + CELL_H;
      let x2 = f.baseX + f.lean + sway * f.h * 0.05 + f.push;
      const y2 = height - f.h;

      // Lean away from the cursor
      const dx = x2 - mouse.x;
      const dy = y2 - mouse.y;
      const dist = Math.hypot(dx, dy);
      const target = dist < 160 ? Math.sign(dx || 1) * (1 - dist / 160) * 40 : 0;
      f.push += (target - f.push) * 0.06;
      x2 = f.baseX + f.lean + sway * f.h * 0.05 + f.push;

      const x1 = f.baseX + f.lean * 0.3 + sway * f.h * 0.02;
      const y1 = height - f.h * 0.5;
      const at = (s) => [
        (1 - s) ** 2 * x0 + 2 * (1 - s) * s * x1 + s * s * x2,
        (1 - s) ** 2 * y0 + 2 * (1 - s) * s * y1 + s * s * y2,
      ];

      // Blossom first, so the stem does not draw over it
      const r = f.radius;
      const turn = t * f.spin + f.phase;
      for (let gy = y2 - r; gy <= y2 + r; gy += CELL_H) {
        for (let gx = x2 - r; gx <= x2 + r; gx += CELL_W) {
          const px = gx - x2;
          const py = gy - y2;
          const d = Math.hypot(px, py);
          const a = Math.atan2(py, px) + turn;
          const petal = r * (0.5 + 0.5 * Math.abs(Math.cos((f.petals * a) / 2)));
          if (d > petal) continue;
          const k = d / petal;
          if (d < r * 0.22) put(drawn, gx, gy, "@", COLORS.centre, f.alpha + 0.2);
          else if (k < 0.55) put(drawn, gx, gy, "*", COLORS.petal, f.alpha);
          else if (k < 0.85) put(drawn, gx, gy, "+", COLORS.petal, f.alpha * 0.85);
          else put(drawn, gx, gy, ":", COLORS.edge, f.alpha * 0.8);
        }
      }

      // Stem, with a slash or a bar depending on its slope
      const steps = Math.ceil(f.h / (CELL_H * 0.5));
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const [x, y] = at(s);
        if (Math.hypot(x - x2, y - y2) < r * 0.6) continue;
        const [xa] = at(Math.max(0, s - 0.02));
        const [xb] = at(Math.min(1, s + 0.02));
        const slope = (xb - xa) / (0.04 * f.h);
        const ch = slope > 0.3 ? "/" : slope < -0.3 ? "\\" : "|";
        put(drawn, x, y, ch, COLORS.stem, f.alpha * 0.9);

        // Two leaves on alternating sides
        if (i === Math.round(steps * 0.35) || i === Math.round(steps * 0.6)) {
          const side = i === Math.round(steps * 0.35) ? 1 : -1;
          put(drawn, x + side * CELL_W, y, "~", COLORS.leaf, f.alpha * 0.85);
          put(drawn, x + side * CELL_W * 2, y - CELL_H * 0.6, side > 0 ? ">" : "<", COLORS.leaf, f.alpha * 0.85);
        }
      }
    };

    const tick = (now) => {
      const t = now / 1000;
      ctx.clearRect(0, 0, width, height);
      for (const f of flowers) drawFlower(f, t);
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    const redraw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flowers) drawFlower(f, 0);
    };

    resize();
    if (reduceMotion) {
      redraw();
      window.addEventListener("resize", () => {
        resize();
        redraw();
      });
    } else {
      window.addEventListener("resize", resize);
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseleave", onLeave);
      frame = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
