import { useEffect, useRef } from "react";

/*
  ASCII butterflies drawn in text characters on a canvas.
  Every butterfly is sampled onto a fixed character grid, so the glyphs
  snap to cells as they fly. They wander, flap, scatter from the cursor
  and drift back. Colours use the site's violet palette.
*/

const CELL_W = 8; // px per character column
const CELL_H = 12; // px per character row
const FONT = '11px "JetBrains Mono", "Fira Code", ui-monospace, Menlo, monospace';

// Sparse glyphs for lit wing, dense glyphs for shadowed wing.
const RAMP = ".:-=+*#%@";

// Same purple family as the rest of the site (Tailwind violet).
const COLORS = {
  wing: [167, 139, 250], // violet-400  #a78bfa
  edge: [139, 92, 246], // violet-500  #8b5cf6
  spot: [221, 214, 254], // violet-200  #ddd6fe
  body: [196, 181, 253], // violet-300  #c4b5fd
};

const rgba = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`;

function makeButterfly(width, height) {
  const size = 64 + Math.random() * 30; // half wingspan in px
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    heading: Math.random() * Math.PI * 2,
    speed: 26 + Math.random() * 22,
    size,
    phase: Math.random() * Math.PI * 2,
    flapRate: 7 + Math.random() * 3,
    wobble: Math.random() * 1000,
    scare: 0,
  };
}

// Shape of one butterfly in its own frame.
// u = along the body (head is +u), v = sideways. Both are divided by size.
// open = 0..1 how far the wings are spread (1 = flat open).
function sample(u, v, open) {
  const av = Math.abs(v);

  // Body
  if (av < 0.07 && u > -0.62 && u < 0.5) return { part: "body", shade: 0.4 };
  // Head
  if ((u - 0.56) ** 2 + v * v < 0.012) return { part: "body", shade: 0.6 };

  // Wings get narrower as they close.
  const squeeze = 0.18 + 0.82 * open;
  const w = av / squeeze;

  // Forewing (front, larger) and hindwing (back, rounder)
  const fore = ((u - 0.18) / 0.42) ** 2 + ((w - 0.58) / 0.5) ** 2;
  const hind = ((u + 0.36) / 0.34) ** 2 + ((w - 0.42) / 0.38) ** 2;
  const d = Math.min(fore, hind);
  if (d > 1 || w < 0.06) return null;

  // Wing spots
  const spot1 = ((u - 0.26) / 0.1) ** 2 + ((w - 0.66) / 0.12) ** 2;
  const spot2 = ((u + 0.38) / 0.08) ** 2 + ((w - 0.44) / 0.09) ** 2;
  if (spot1 < 1 || spot2 < 1) return { part: "spot", shade: 0.15 };

  if (d > 0.72) return { part: "edge", shade: 0.85 + (d - 0.72) * 0.5 };

  // Veins: darker near the body, lighter towards the tips
  const shade = 0.25 + 0.4 * (1 - w) + 0.15 * (1 - open);
  return { part: "wing", shade: Math.min(0.75, shade) };
}

export default function AsciiButterflies() {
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
    let flock = [];
    let frame;
    let last = performance.now();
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

      const count = width < 640 ? 3 : width < 1100 ? 4 : 6;
      while (flock.length < count) flock.push(makeButterfly(width, height));
      flock.length = count;
    };

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    // A click startles every butterfly near it.
    const onClick = (e) => {
      for (const b of flock) {
        if (Math.hypot(b.x - e.clientX, b.y - e.clientY) < 260) b.scare = 1;
      }
    };

    const update = (b, dt, t, i) => {
      // Gentle wandering
      b.heading += Math.sin(t * 0.6 + b.wobble) * 0.9 * dt;

      // Stay spread out: each butterfly has its own patch of sky, evenly
      // spaced across the screen and slowly drifting, and keeps clear of
      // the others, so they never all gather on one side
      const n = flock.length;
      const homeX = (((i + 0.5) / n + t * 0.01) % 1) * width;
      const homeY = height * (0.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.05 + i * 2.1)));
      let steerX = ((homeX - b.x) / width) * 1.5;
      let steerY = ((homeY - b.y) / height) * 1.5;
      const keepAway = Math.min(width, height) * 0.3;
      for (const o of flock) {
        if (o === b) continue;
        const ox = b.x - o.x;
        const oy = b.y - o.y;
        const d = Math.hypot(ox, oy);
        if (d > 0 && d < keepAway) {
          const w = 1 - d / keepAway;
          steerX += (ox / d) * w;
          steerY += (oy / d) * w;
        }
      }
      const pull = Math.min(1, Math.hypot(steerX, steerY));
      if (pull > 0.05) {
        let turn = Math.atan2(steerY, steerX) - b.heading;
        turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        b.heading += turn * 0.9 * pull * dt;
      }

      // Flee from the cursor
      const dx = b.x - mouse.x;
      const dy = b.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 150) b.scare = Math.max(b.scare, 1 - dist / 150);
      if (b.scare > 0.05) {
        const away = Math.atan2(dy, dx);
        let diff = away - b.heading;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        b.heading += diff * Math.min(1, 6 * dt) * b.scare;
      }
      b.scare = Math.max(0, b.scare - dt * 0.7);

      const speed = b.speed * (1 + 2.2 * b.scare);
      b.x += Math.cos(b.heading) * speed * dt;
      b.y += Math.sin(b.heading) * speed * dt;

      // Butterflies bob up and down a little as they flap
      b.phase += b.flapRate * (1 + 1.5 * b.scare) * dt;

      // Wrap around the screen edges
      const m = b.size * 1.6;
      if (b.x < -m) b.x = width + m;
      if (b.x > width + m) b.x = -m;
      if (b.y < -m) b.y = height + m;
      if (b.y > height + m) b.y = -m;
    };

    const drawButterfly = (b) => {
      const open = 0.5 + 0.5 * Math.cos(b.phase); // 1 open, 0 closed
      const cos = Math.cos(b.heading);
      const sin = Math.sin(b.heading);
      const r = b.size * 1.05;

      const c0 = Math.floor((b.x - r) / CELL_W);
      const c1 = Math.ceil((b.x + r) / CELL_W);
      const r0 = Math.floor((b.y - r) / CELL_H);
      const r1 = Math.ceil((b.y + r) / CELL_H);

      // Wings catch more light when they are open
      const light = 0.55 + 0.45 * open;

      for (let row = r0; row <= r1; row++) {
        for (let col = c0; col <= c1; col++) {
          const cx = col * CELL_W + CELL_W / 2;
          const cy = row * CELL_H + CELL_H / 2;
          const px = cx - b.x;
          const py = cy - b.y;
          // Into the butterfly's frame
          const u = (px * cos + py * sin) / b.size;
          const v = (-px * sin + py * cos) / b.size;
          const hit = sample(u, v, open);
          if (!hit) continue;

          let ch;
          let color;
          let alpha;
          if (hit.part === "body") {
            ch = Math.abs(sin) > 0.7 ? "|" : Math.abs(cos) > 0.7 ? "=" : "%";
            color = COLORS.body;
            alpha = 0.6;
          } else {
            const dark = Math.min(1, hit.shade + (1 - light) * 0.35);
            ch = RAMP[Math.min(RAMP.length - 1, Math.floor(dark * RAMP.length))];
            color = COLORS[hit.part];
            alpha =
              hit.part === "spot" ? 0.55 : hit.part === "edge" ? 0.45 : 0.22 + 0.22 * light;
          }
          ctx.fillStyle = rgba(color, alpha);
          ctx.fillText(ch, cx, cy);
        }
      }

      // Antennae: two short strokes from the head
      const hx = b.x + cos * b.size * 0.62;
      const hy = b.y + sin * b.size * 0.62;
      ctx.fillStyle = rgba(COLORS.body, 0.5);
      for (const side of [-1, 1]) {
        const a = b.heading + side * 0.45;
        for (let k = 1; k <= 2; k++) {
          const ax = hx + Math.cos(a) * k * CELL_W * 1.3;
          const ay = hy + Math.sin(a) * k * CELL_H * 0.9;
          const col = Math.floor(ax / CELL_W);
          const row = Math.floor(ay / CELL_H);
          const slope = Math.cos(a) * Math.sin(a);
          ctx.fillText(
            k === 2 ? "o" : slope > 0 ? "\\" : "/",
            col * CELL_W + CELL_W / 2,
            row * CELL_H + CELL_H / 2
          );
        }
      }
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, width, height);
      flock.forEach((b, i) => {
        update(b, dt, t, i);
        drawButterfly(b);
      });
      frame = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);

    if (reduceMotion) {
      // Still picture, no motion
      for (const b of flock) drawButterfly(b);
    } else {
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseleave", onLeave);
      window.addEventListener("click", onClick);
      frame = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("click", onClick);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
