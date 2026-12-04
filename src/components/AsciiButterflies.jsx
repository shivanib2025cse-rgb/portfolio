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
    speed: 60 + Math.random() * 30,
    size,
    phase: Math.random() * Math.PI * 2,
    flapRate: 13 + Math.random() * 4,
    wobble: Math.random() * 1000,
    scare: 0,
    wanderDir: Math.random() * Math.PI * 2, // the way it currently wants to go
    nextWander: 0, // when it picks a new direction
    glide: 0, // seconds left in a glide
    nextGlide: 3 + Math.random() * 4, // seconds of flapping before the next glide
    bob: 0, // up-and-down from each wing beat
  };
}

// Shape of one butterfly in its own frame.
// u = along the body (head is +u), v = sideways. Both are divided by size.
// open = 0..1 how far the wings are spread (1 = flat open).
function sample(u, v, open) {
  const av = Math.abs(v);

  // Body and head
  if (av < 0.07 && u > -0.42 && u < 0.5) return { part: "body" };
  if ((u - 0.56) ** 2 + v * v < 0.012) return { part: "body" };

  // Wings get narrower as they close
  const squeeze = 0.2 + 0.8 * open;
  const w = av / squeeze;
  if (w < 0.1) return null;

  // Upper wings sweep up and out, lower wings are smaller and hang down
  const fu = u - 0.12 - 0.35 * (w - 0.5);
  const fore = (fu / 0.36) ** 2 + ((w - 0.58) / 0.5) ** 2;
  const hu = u + 0.3 + 0.2 * (w - 0.4);
  const hind = (hu / 0.26) ** 2 + ((w - 0.4) / 0.34) ** 2;
  const d = Math.min(fore, hind);
  if (d > 1) return null;

  // One eye-spot on each upper wing, a smaller one on each lower wing
  if ((fu / 0.09) ** 2 + ((w - 0.68) / 0.11) ** 2 < 1) return { part: "spot" };
  if ((hu / 0.07) ** 2 + ((w - 0.45) / 0.08) ** 2 < 1) return { part: "spot" };

  // A continuous outline, then the wing fill
  if (d > 0.5) return { part: "edge" };
  return { part: "wing" };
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

      const count = width < 1100 ? 2 : 3;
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

    const turnToward = (b, angle, rate, dt) => {
      let diff = angle - b.heading;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      b.heading += Math.max(-rate * dt, Math.min(rate * dt, diff));
    };

    // Lively, garden-butterfly flight: quick flapping, a jittery zig-zag
    // path with a new little swerve every fraction of a second, a bob on
    // each wing beat, the odd sudden dart and a rare brief glide
    const update = (b, dt, t, i) => {
      // Zig-zag: a small swerve left or right every 0.2-0.5 s,
      // and now and then a sharper dart
      if (t > b.nextWander) {
        const dart = Math.random() < 0.12;
        const side = b.lastSwerve > 0 ? -1 : 1; // alternate for a zig-zag
        b.lastSwerve = side;
        b.wanderDir = b.heading + side * (dart ? 1.4 : 0.35 + Math.random() * 0.4);
        b.nextWander = t + 0.2 + Math.random() * 0.3;
        if (dart) b.dart = 0.35;
      }
      b.dart = Math.max(0, (b.dart || 0) - dt);
      let wantX = Math.cos(b.wanderDir);
      let wantY = Math.sin(b.wanderDir);

      // Stay spread out: each butterfly has its own patch of sky, evenly
      // spaced and slowly drifting, and keeps clear of the others
      const n = flock.length;
      const homeX = (((i + 0.5) / n + t * 0.01) % 1) * width;
      const homeY = height * (0.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.05 + i * 2.1)));
      wantX += ((homeX - b.x) / width) * 1.5;
      wantY += ((homeY - b.y) / height) * 1.5;
      const keepAway = Math.min(width, height) * 0.3;
      for (const o of flock) {
        if (o === b) continue;
        const ox = b.x - o.x;
        const oy = b.y - o.y;
        const d = Math.hypot(ox, oy);
        if (d > 0 && d < keepAway) {
          const w = 1 - d / keepAway;
          wantX += (ox / d) * w;
          wantY += (oy / d) * w;
        }
      }
      // Turn back gently near the edges instead of flying off
      const edge = b.size * 1.2;
      if (b.x < edge) wantX += 1.5;
      if (b.x > width - edge) wantX -= 1.5;
      if (b.y < edge) wantY += 1.5;
      if (b.y > height - edge) wantY -= 1.5;

      // Flee from the cursor
      const dx = b.x - mouse.x;
      const dy = b.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 150) b.scare = Math.max(b.scare, 1 - dist / 150);
      b.scare = Math.max(0, b.scare - dt * 0.7);
      if (b.scare > 0.05) {
        wantX += (dx / (dist || 1)) * 4 * b.scare;
        wantY += (dy / (dist || 1)) * 4 * b.scare;
        b.glide = 0; // no gliding while escaping
      }

      // Quick, fluttery turns
      turnToward(b, Math.atan2(wantY, wantX), 3.2 + 4 * b.scare, dt);

      // Flap for a while, then glide for a moment
      if (b.glide > 0) {
        b.glide -= dt;
        b.phase += b.flapRate * 0.12 * dt; // wings nearly still
      } else {
        b.phase += b.flapRate * (1 + 1.5 * b.scare) * dt;
        b.nextGlide -= dt;
        if (b.nextGlide <= 0) {
          b.glide = 0.25 + Math.random() * 0.3;
          b.nextGlide = 3 + Math.random() * 4;
        }
      }

      // Mostly sideways flight; gliding is slower and sinks a little
      const gliding = b.glide > 0;
      const speed =
        b.speed * (gliding ? 0.7 : 1) * (b.dart > 0 ? 1.8 : 1) * (1 + 1.5 * b.scare);
      b.x += Math.cos(b.heading) * speed * dt;
      b.y += (Math.sin(b.heading) * 0.65 * speed + (gliding ? 10 : 0)) * dt;

      // Each wing beat lifts it a little: a gentle bob
      const targetBob = gliding ? 0 : Math.sin(b.phase) * 9;
      b.bob += (targetBob - b.bob) * Math.min(1, 16 * dt);

      // If it does leave the screen (for example while fleeing), bring it back
      const m = b.size * 1.6;
      if (b.x < -m) b.x = width + m;
      if (b.x > width + m) b.x = -m;
      if (b.y < -m) b.y = height + m;
      if (b.y > height + m) b.y = -m;
    };

    // Drawn upright and mirror-symmetric, with one glyph per part, so every
    // butterfly has the same tidy shape: * outline, : wing fill, o spots,
    // | body, @ head and \ / antennae. Only the flap and position change.
    const GLYPH = { edge: "*", wing: "+", spot: "@" };
    const drawButterfly = (b) => {
      const open = 0.5 + 0.5 * Math.cos(b.phase); // 1 open, 0 closed
      const light = 0.55 + 0.45 * open; // wings catch more light when open
      const col0 = Math.round(b.x / CELL_W);
      const row0 = Math.round((b.y + b.bob) / CELL_H);
      const halfCols = Math.ceil((b.size * 1.05) / CELL_W);
      const halfRows = Math.ceil((b.size * 0.85) / CELL_H);
      const at = (col, row, ch, color, alpha) => {
        ctx.fillStyle = rgba(color, alpha);
        ctx.fillText(ch, col * CELL_W + CELL_W / 2, row * CELL_H + CELL_H / 2);
      };

      for (let dr = -halfRows; dr <= halfRows; dr++) {
        // u runs along the body (head is up), v across it
        const u = (-dr * CELL_H) / b.size;
        for (let dc = 0; dc <= halfCols; dc++) {
          const v = (dc * CELL_W) / b.size;
          const hit = sample(u, v, open);
          if (!hit) continue;
          if (hit.part === "body") {
            if (dc === 0) at(col0, row0 + dr, u > 0.5 ? "@" : "|", COLORS.body, 0.7);
            continue;
          }
          if (dc === 0) continue; // the body column belongs to the body
          const alpha =
            hit.part === "spot" ? 0.8 : hit.part === "edge" ? 0.75 : 0.3 + 0.25 * light;
          // the same glyph on both sides keeps the wings symmetric
          at(col0 + dc, row0 + dr, GLYPH[hit.part], COLORS[hit.part], alpha);
          at(col0 - dc, row0 + dr, GLYPH[hit.part], COLORS[hit.part], alpha);
        }
      }

      // Antennae, mirrored above the head
      const headRow = row0 - Math.round((b.size * 0.6) / CELL_H);
      at(col0 - 1, headRow - 1, "\\", COLORS.body, 0.55);
      at(col0 + 1, headRow - 1, "/", COLORS.body, 0.55);
      at(col0 - 2, headRow - 2, "o", COLORS.body, 0.55);
      at(col0 + 2, headRow - 2, "o", COLORS.body, 0.55);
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
