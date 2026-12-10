import { useEffect, useRef } from "react";
import { addSkyTarget, glowLevel } from "./skyClicks";

/*
  Hydrangeas — see-through, iridescent mophead hydrangeas along the edges
  of the page that bloom open when the page loads and glow when touched.

  1. Clusters
     Each cluster is a dome of small four-petal florets, laid out on a
     sunflower spiral so they cover the dome evenly. A few leaves sit
     behind it.

  2. Iridescence
     Every petal's colour slides slowly around the blue → violet → pink
     range, with each petal of a floret a little further along, like
     light on a soap bubble. Petals are half see-through, so the stars
     and nebulae show through them.

  3. Blooming
     Florets open from the middle of each cluster outwards. Once open,
     the clusters sway gently and a few loose petals drift down.

  4. Touch
     Florets under the cursor (or a finger) light up. Clicking or tapping
     a cluster makes the whole cluster glow, the same way the planets do.
*/

// Where the clusters sit, as fractions of the screen, with a size factor.
// They hug the left and right edges so the content column stays clear.
const SPOTS = [
  { x: 0.03, y: 0.97, r: 1.25 },
  { x: 0.16, y: 1.02, r: 0.9 },
  { x: 0.97, y: 0.95, r: 1.2 },
  { x: 0.85, y: 1.03, r: 0.85 },
  { x: -0.01, y: 0.52, r: 0.9 },
  { x: 1.01, y: 0.42, r: 0.95 },
  { x: 0.02, y: 0.12, r: 0.75 },
  { x: 0.98, y: 0.08, r: 0.7 },
];

// Starting hue of each cluster (blue 210, violet 270, pink 320).
const BASE_HUES = [215, 270, 300, 240];

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const PETAL_ALPHA = 0.42; // how see-through the petals are at rest

function makeCluster(spot, index) {
  const count = 70 + Math.floor(Math.random() * 25);
  const florets = [];
  for (let i = 0; i < count; i++) {
    const d = Math.sqrt((i + 0.5) / count); // 0 centre → 1 edge
    const a = i * GOLDEN;
    const jitter = 0.06;
    florets.push({
      x: Math.cos(a) * d * 0.92 + (Math.random() - 0.5) * jitter,
      y: Math.sin(a) * d * 0.85 + (Math.random() - 0.5) * jitter,
      d,
      size: 0.17 - d * 0.04 + Math.random() * 0.03,
      rot: Math.random() * Math.PI,
      hue: d * 40 + Math.random() * 25,
      light: 78 - d * 14, // lighter in the middle → dome
      delay: d * 2.2 + Math.random() * 0.5,
      glow: 0, // eased towards how close the pointer is
    });
  }
  // Outer florets first, inner ones on top.
  florets.sort((p, q) => q.d - p.d);

  const leaves = [];
  const leafCount = 3 + Math.floor(Math.random() * 2);
  for (let i = 0; i < leafCount; i++) {
    leaves.push({
      angle: Math.PI * 0.5 + (i / (leafCount - 1) - 0.5) * 2.4 + (Math.random() - 0.5) * 0.3,
      len: 1.05 + Math.random() * 0.3,
      width: 0.42 + Math.random() * 0.1,
    });
  }

  return {
    spot,
    florets,
    leaves,
    hue: BASE_HUES[index % BASE_HUES.length],
    start: 0.3 + index * 0.35 + Math.random() * 0.3,
    seed: Math.random() * 100,
    clickedAt: null,
  };
}

// Ease with a small overshoot, so petals "pop" open.
function easeOutBack(t) {
  const c = 1.6;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
}

function petalPath(ctx, len) {
  // Broad, rounded diamond petal pointing along +x.
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.35, -len * 0.55, len, 0);
  ctx.quadraticCurveTo(len * 0.35, len * 0.55, 0, 0);
}

// Hue that drifts with time and position: the iridescent shimmer.
// It always stays between blue (~197) and pink (~327), never orange or green.
function shimmer(base, offset, t, seed) {
  return 262 + 65 * Math.sin(t * 0.35 + offset * 0.04 + base * 0.02 + seed);
}

function drawLeaf(ctx, leaf, R, grow, t, seed) {
  const len = leaf.len * R * grow;
  const wid = leaf.width * len;
  const hue = 150 + 25 * Math.sin(t * 0.3 + leaf.angle + seed); // green ↔ teal
  ctx.save();
  ctx.rotate(leaf.angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
  ctx.fillStyle = `hsla(${hue}, 55%, 28%, 0.45)`;
  ctx.fill();
  ctx.strokeStyle = `hsla(${hue + 30}, 70%, 60%, 0.25)`;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(len * 0.95, 0);
  ctx.stroke();
  ctx.restore();
}

// Ease each floret's glow towards how close the pointer is. Cheap, so it
// runs every frame; returns true while anything in the cluster is lit.
function updateGlow(c, w, h, unit, pointer, dt) {
  const R = unit * c.spot.r;
  const cx = c.spot.x * w;
  const cy = c.spot.y * h;
  const reach = Math.max(60, R * 0.55); // how far the pointer's glow spreads
  let lit = false;
  for (const f of c.florets) {
    let target = 0;
    if (pointer) {
      const dist = Math.hypot(cx + f.x * R - pointer.x, cy + f.y * R - pointer.y);
      target = Math.max(0, 1 - dist / reach);
    }
    f.glow += (target - f.glow) * Math.min(1, dt * (target > f.glow ? 10 : 2.5));
    if (f.glow < 0.005) f.glow = 0;
    else lit = true;
  }
  return lit;
}

// Paint a cluster (leaves and florets, no sway) into its own small canvas,
// centred on the cluster. The main loop reuses this picture every frame and
// only repaints it now and then, which keeps the page fast.
function paintCluster(c, t, R, dpr, clickGlow) {
  const local = t - c.start;
  const half = Math.ceil(R * 1.7);
  const size = Math.ceil(half * 2 * dpr);
  if (!c.cache || c.cache.width !== size) {
    c.cache = document.createElement("canvas");
    c.cache.width = c.cache.height = size;
  }
  c.half = half;
  const ctx = c.cache.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, size, size);
  ctx.setTransform(dpr, 0, 0, dpr, half * dpr, half * dpr);

  const leafGrow = Math.min(1, local / 1.2);
  for (const leaf of c.leaves) drawLeaf(ctx, leaf, R, easeOutBack(leafGrow), t, c.seed);

  for (const f of c.florets) {
    const p = Math.min(1, Math.max(0, (local - 0.4 - f.delay) / 1.1));
    if (p <= 0) continue;
    const glow = Math.max(f.glow, clickGlow);
    const open = easeOutBack(p);
    const len = f.size * R * open * (1 + glow * 0.12);

    ctx.save();
    ctx.translate(f.x * R, f.y * R);
    ctx.rotate(f.rot + (1 - p) * 0.9); // unfolds as it opens
    const fade = Math.min(1, p * 1.5);
    const alpha = PETAL_ALPHA + glow * 0.3;
    const light = f.light + glow * 8;
    if (glow > 0.05) {
      ctx.shadowBlur = 12 * glow;
      ctx.shadowColor = `hsla(${shimmer(c.hue, f.hue, t, c.seed)}, 100%, 75%, ${glow})`;
    }
    for (let k = 0; k < 4; k++) {
      // each petal a little further round the colour wheel
      const hue = shimmer(c.hue, f.hue + k * 18, t, c.seed);
      petalPath(ctx, len);
      ctx.globalAlpha = fade * alpha;
      ctx.fillStyle = `hsl(${hue}, 85%, ${light}%)`;
      ctx.fill();
      // pearly rim
      ctx.globalAlpha = fade * (0.35 + glow * 0.5);
      ctx.strokeStyle = `hsl(${hue + 60}, 100%, 88%)`;
      ctx.lineWidth = 0.6;
      ctx.stroke();
      ctx.rotate(Math.PI / 2);
    }
    // Pale eye in the middle of each floret.
    ctx.shadowBlur = 0;
    ctx.globalAlpha = fade * (0.6 + glow * 0.4);
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0.6, len * 0.14), 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.restore();
  }
}

function drawCluster(ctx, c, t, now, w, h, unit, dpr, pointer, dt, tick, index) {
  const R = unit * c.spot.r;
  const cx = c.spot.x * w;
  const cy = c.spot.y * h;
  const local = t - c.start;
  if (local <= 0) return;

  const clickGlow = glowLevel(c.clickedAt, now);
  const lit = updateGlow(c, w, h, unit, pointer, dt);

  // Repaint only while blooming or glowing, or every 24th frame for the
  // slow colour shimmer (clusters take turns so they don't all repaint at once).
  const blooming = local < 4.5;
  const due = (tick + index * 3) % 24 === 0;
  if (!c.cache || c.cacheR !== R || blooming || lit || clickGlow > 0 || c.wasLit || due) {
    paintCluster(c, t, R, dpr, clickGlow);
    c.cacheR = R;
  }
  c.wasLit = lit || clickGlow > 0; // one more repaint after the glow ends

  // Soft light behind a tapped cluster.
  if (clickGlow > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6);
    g.addColorStop(0, `hsla(${c.hue + 20}, 90%, 70%, ${0.22 * clickGlow})`);
    g.addColorStop(1, `hsla(${c.hue}, 90%, 60%, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Sway the whole picture around a point below it, like a stem bending.
  const sway = Math.sin(t * 0.6 + c.seed) * 0.035;
  ctx.save();
  ctx.translate(cx, cy + R * 1.2);
  ctx.rotate(sway);
  ctx.translate(0, -R * 1.2);
  ctx.drawImage(c.cache, -c.half, -c.half, c.half * 2, c.half * 2);
  ctx.restore();
}

function makeFallingPetal(clusters, w, h, unit) {
  const c = clusters[Math.floor(Math.random() * clusters.length)];
  const R = unit * c.spot.r;
  const f = c.florets[Math.floor(Math.random() * c.florets.length)];
  return {
    x: c.spot.x * w + f.x * R,
    y: c.spot.y * h + f.y * R - R * 0.2,
    vx: (Math.random() - 0.5) * 14,
    vy: 10 + Math.random() * 14,
    rot: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 2,
    size: 4 + Math.random() * 4,
    hue: c.hue + f.hue,
    seed: c.seed,
    life: 0,
  };
}

// ---------- React wrapper ----------

export default function Hydrangeas({ className = "absolute inset-0 h-full w-full" }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, unit = 0, raf = 0, dpr = 1, tick = 0;
    let pointer = null;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Cluster radius scales with the screen, smaller on phones.
      unit = Math.max(48, Math.min(130, Math.min(w, h) * 0.13));
    };
    resize();

    const clusters = SPOTS.map(makeCluster);
    const petals = [];
    const t0 = performance.now();
    let last = t0;

    const frame = (now) => {
      const t = still ? 999 : (now - t0) / 1000;
      const dt = still ? 1 : Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);

      tick++;
      clusters.forEach((c, i) => drawCluster(ctx, c, t, now, w, h, unit, dpr, pointer, dt, tick, i));

      // A few loose petals drift down once everything has bloomed.
      if (!still && t > 6) {
        if (petals.length < 10 && Math.random() < dt * 0.8) {
          petals.push(makeFallingPetal(clusters, w, h, unit));
        }
        for (let i = petals.length - 1; i >= 0; i--) {
          const p = petals[i];
          p.life += dt;
          p.x += (p.vx + Math.sin(p.life * 1.5 + p.rot) * 12) * dt;
          p.y += p.vy * dt;
          p.rot += p.spin * dt;
          if (p.y > h + 20 || p.life > 14) {
            petals.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = Math.min(1, p.life) * 0.55;
          ctx.fillStyle = `hsl(${shimmer(p.hue, 0, t, p.seed + p.rot)}, 85%, 75%)`;
          petalPath(ctx, p.size);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      if (!still) raf = requestAnimationFrame(frame);
    };
    const redraw = () => requestAnimationFrame(frame);

    // Pointer glow: follows the mouse; on touch screens, the finger while
    // it is down.
    const onMove = (e) => {
      pointer = { x: e.clientX, y: e.clientY };
      if (still) redraw();
    };
    const onLeave = (e) => {
      if (e.type === "pointerup" && e.pointerType === "mouse") return;
      pointer = null;
      if (still) redraw();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    window.addEventListener("pointerup", onLeave);
    window.addEventListener("pointercancel", onLeave);
    document.addEventListener("pointerleave", onLeave);

    // Click or tap a cluster: the whole cluster glows. Planets win when
    // both are under the click (they have a lower priority number).
    const removers = clusters.map((c) =>
      addSkyTarget({
        priority: 3,
        hit: (x, y) => {
          const R = unit * c.spot.r;
          const d = Math.hypot(x - c.spot.x * w, y - c.spot.y * h);
          return d < R ? d / R : null;
        },
        glow: (at) => {
          // (with no animation loop, start it already at full glow)
          c.clickedAt = still ? at - 500 : at;
          if (still) {
            // no animation loop: light it up, then let it go out
            redraw();
            setTimeout(() => { c.clickedAt = null; redraw(); }, 2000);
          }
        },
      })
    );

    const onResize = () => {
      resize();
      if (still) redraw();
    };
    window.addEventListener("resize", onResize);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("pointerup", onLeave);
      window.removeEventListener("pointercancel", onLeave);
      document.removeEventListener("pointerleave", onLeave);
      removers.forEach((remove) => remove());
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
