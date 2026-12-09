import { useEffect, useRef } from "react";

/*
  Hydrangeas — mophead hydrangea clusters along the edges of the page
  that bloom open when the page loads.

  1. Clusters
     Each cluster is a dome of small four-petal florets, laid out on a
     sunflower spiral so they cover the dome evenly. Outer florets are
     drawn first and a little darker, so the cluster reads as round.
     A few dark leaves sit behind it.

  2. Blooming
     Florets open from the middle of each cluster outwards: each petal
     grows and unfolds into place. Once open, the clusters sway gently
     and a few loose petals drift down.
*/

// Colour pairs per cluster (inner tint → outer tint).
const PALETTES = [
  ["#bfdbfe", "#818cf8"], // sky blue → indigo
  ["#ddd6fe", "#a855f7"], // lavender → violet
  ["#fbcfe8", "#c084fc"], // pink → purple
  ["#c7d2fe", "#60a5fa"], // periwinkle → blue
];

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

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
}

function makeCluster(spot, index) {
  const [inner, outer] = PALETTES[index % PALETTES.length];
  const count = 70 + Math.floor(Math.random() * 25);
  const florets = [];
  for (let i = 0; i < count; i++) {
    const d = Math.sqrt((i + 0.5) / count); // 0 centre → 1 edge
    const a = i * GOLDEN;
    const jitter = 0.06;
    const rgb = mix(inner, outer, Math.min(1, d * 0.9 + Math.random() * 0.25));
    const shade = 1 - d * 0.35; // darker towards the rim → dome
    florets.push({
      x: Math.cos(a) * d * 0.92 + (Math.random() - 0.5) * jitter,
      y: Math.sin(a) * d * 0.85 + (Math.random() - 0.5) * jitter,
      d,
      size: 0.17 - d * 0.04 + Math.random() * 0.03,
      rot: Math.random() * Math.PI,
      color: rgb.map((v) => Math.round(v * shade)),
      delay: d * 2.2 + Math.random() * 0.5, // seconds after the cluster starts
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
    start: 0.3 + index * 0.35 + Math.random() * 0.3,
    seed: Math.random() * 100,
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

function drawLeaf(ctx, leaf, R, grow) {
  const len = leaf.len * R * grow;
  const wid = leaf.width * len;
  ctx.save();
  ctx.rotate(leaf.angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
  ctx.fillStyle = "rgba(22, 78, 52, 0.85)";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(len * 0.95, 0);
  ctx.strokeStyle = "rgba(74, 160, 110, 0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawCluster(ctx, c, t, w, h, unit) {
  const R = unit * c.spot.r;
  const cx = c.spot.x * w;
  const cy = c.spot.y * h;
  const local = t - c.start;
  if (local <= 0) return;

  const sway = Math.sin(t * 0.6 + c.seed) * 0.035;
  ctx.save();
  // Sway around a point below the cluster, like a stem bending.
  ctx.translate(cx, cy + R * 1.2);
  ctx.rotate(sway);
  ctx.translate(0, -R * 1.2);

  const leafGrow = Math.min(1, local / 1.2);
  for (const leaf of c.leaves) drawLeaf(ctx, leaf, R, easeOutBack(leafGrow));

  for (const f of c.florets) {
    const p = Math.min(1, Math.max(0, (local - 0.4 - f.delay) / 1.1));
    if (p <= 0) continue;
    const open = easeOutBack(p);
    const wobble = Math.sin(t * 1.3 + f.rot * 5 + c.seed) * 0.05;
    const len = f.size * R * open;
    const [r, g, b] = f.color;

    ctx.save();
    ctx.translate(f.x * R, f.y * R);
    ctx.rotate(f.rot + wobble + (1 - p) * 0.9); // unfolds as it opens
    ctx.globalAlpha = Math.min(1, p * 1.5) * 0.92;
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    for (let k = 0; k < 4; k++) {
      petalPath(ctx, len);
      ctx.fill();
      ctx.rotate(Math.PI / 2);
    }
    // Pale eye in the middle of each floret.
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0.6, len * 0.14), 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.fill();
    ctx.restore();
  }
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
    color: f.color,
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
    let w = 0, h = 0, unit = 0, raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Cluster radius scales with the screen, smaller on phones.
      unit = Math.max(48, Math.min(130, Math.min(w, h) * 0.13));
    };
    resize();
    window.addEventListener("resize", resize);

    const clusters = SPOTS.map(makeCluster);
    const petals = [];
    const t0 = performance.now();
    let last = t0;

    const frame = (now) => {
      const t = still ? 999 : (now - t0) / 1000;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);

      for (const c of clusters) drawCluster(ctx, c, t, w, h, unit);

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
          const [r, g, b] = p.color;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = Math.min(1, p.life) * 0.8;
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
          petalPath(ctx, p.size);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      if (!still) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
